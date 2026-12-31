/**
 * Server-side OCR for bay photos.
 *
 * Runs Tesseract in Node (no browser download, no CDN): the model file ships
 * with @tesseract.js-data/eng, so the first scan of a cold function costs
 * roughly a second, and later scans on the same instance reuse the worker.
 *
 * Every failure path is soft — the caller keeps the photo and falls back to
 * manual entry, because losing the spot is far worse than losing the OCR.
 */

import path from "node:path";

type Worker = Awaited<ReturnType<typeof import("tesseract.js").createWorker>>;

const MODEL_DIR = path.join(
  process.cwd(),
  "node_modules",
  "@tesseract.js-data",
  "eng",
  "4.0.0",
);

/** Node workers live across requests in a warm lambda — keep one around. */
let workerPromise: Promise<Worker> | null = null;

async function startWorker(): Promise<Worker> {
  const { createWorker } = await import("tesseract.js");
  return createWorker("eng", 1, {
    langPath: MODEL_DIR,
    cachePath: "/tmp/parky-tessdata",
    gzip: true,
    logger: () => {},
  });
}

async function getWorker(): Promise<Worker> {
  if (!workerPromise) {
    workerPromise = startWorker().catch((error) => {
      workerPromise = null;
      throw error;
    });
  }
  return workerPromise;
}

async function dropWorker() {
  const pending = workerPromise;
  workerPromise = null;
  if (!pending) return;
  try {
    const worker = await pending;
    await worker.terminate();
  } catch {
    // Nothing to clean up.
  }
}

export type BayScanResult =
  | { ok: true; text: string; confidence: number }
  | { ok: false; reason: "timeout" | "unavailable" };

/**
 * Reads all text it can find in the image. Resolves in about 1–2 s for a
 * 1400px JPEG; gives up after `timeoutMs` so a request never hangs.
 */
export async function readBayText(
  image: Buffer,
  timeoutMs = 20_000,
): Promise<BayScanResult> {
  let timer: ReturnType<typeof setTimeout> | undefined;

  try {
    const worker = await getWorker();

    const recognise = worker.recognize(image).then(({ data }) => ({
      text: data.text ?? "",
      confidence: data.confidence ?? 0,
    }));

    const timeout = new Promise<null>((resolve) => {
      timer = setTimeout(() => resolve(null), timeoutMs);
    });

    const result = await Promise.race([recognise, timeout]);

    if (!result) {
      // A wedged worker would poison every later request — start fresh.
      await dropWorker();
      return { ok: false, reason: "timeout" };
    }

    return { ok: true, ...result };
  } catch {
    await dropWorker();
    return { ok: false, reason: "unavailable" };
  } finally {
    if (timer) clearTimeout(timer);
  }
}
