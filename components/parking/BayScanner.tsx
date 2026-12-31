"use client";

import { Icon } from "@/components/icons/Icon";
import { useLanguage } from "@/components/i18n/LanguageProvider";
import type { BayScan } from "@/lib/actions/vision";

/**
 * The photo-first half of Save My Parking: take a picture of the bay, PARKY
 * reads it, and the driver only types what the camera could not see. The
 * picture is always kept — and can always be pushed to the phone's gallery —
 * even when reading fails.
 */
export function BayScanner({
  preview,
  scanning,
  scan,
  onCapture,
  onUpload,
  onRetake,
  onRescan,
  onSaveToPhone,
  onClear,
  canSaveToPhone,
}: {
  preview: string | null;
  scanning: boolean;
  scan: BayScan | null;
  onCapture: () => void;
  onUpload: () => void;
  onRetake: () => void;
  onRescan: () => void;
  onSaveToPhone: () => void;
  onClear: () => void;
  canSaveToPhone: boolean;
}) {
  const { t } = useLanguage();
  const found = scan?.status === "found";
  const missed =
    !scanning && (scan?.status === "empty" || scan?.status === "failed");
  const readParts = found
    ? [
        scan?.floor ? t("scan.floorPart", { value: scan.floor }) : null,
        scan?.zone ? t("scan.zonePart", { value: toTitle(scan.zone) }) : null,
        scan?.bay ? t("scan.bayPart", { value: scan.bay }) : null,
      ].filter(Boolean)
    : [];

  return (
    <div className="flex flex-col gap-gutter-sm">
      {!preview ? (
        // ------------------------------ Empty state ------------------------------
        <div className="flex flex-col items-center gap-gutter-sm rounded-xl border border-dashed border-pink-soft bg-canvas px-gutter-md py-gutter-lg text-center">
          <span className="flex h-14 w-14 items-center justify-center rounded-full bg-pale text-berry">
            <Icon name="camera" className="h-7 w-7" />
          </span>
          <div className="flex flex-col gap-0.5">
            <p className="font-sans text-title-md text-ink">
              {t("scan.headline")}
            </p>
            <p className="mx-auto max-w-[34ch] font-sans text-body-md text-ink-variant">
              {t("scan.helper")}
            </p>
          </div>

          <div className="mt-1 grid w-full gap-gutter-sm sm:grid-cols-2">
            <button
              type="button"
              onClick={onCapture}
              className="press inline-flex min-h-12 items-center justify-center gap-1.5 rounded-lg bg-berry px-4 font-sans text-label-lg text-white shadow-card hover:opacity-95"
            >
              <Icon name="camera" className="h-[18px] w-[18px]" />
              <span>{t("scan.take")}</span>
            </button>
            <button
              type="button"
              onClick={onUpload}
              className="inline-flex min-h-12 items-center justify-center gap-1.5 rounded-lg bg-surface px-4 font-sans text-label-lg text-ink shadow-card transition-colors duration-[120ms] hover:bg-pale"
            >
              <Icon name="upload" className="h-[18px] w-[18px]" />
              <span>{t("scan.gallery")}</span>
            </button>
          </div>

          <p className="font-sans text-label-sm text-ink-secondary">
            {t("scan.manualHint")}
          </p>
        </div>
      ) : (
        // ------------------------------- Has a photo -------------------------------
        <div className="overflow-hidden rounded-xl border border-line bg-surface">
          <div className="relative h-44 bg-canvas sm:h-52">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={preview}
              alt={t("scan.photoAlt")}
              className="h-full w-full object-cover"
            />

            {scanning ? (
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-ink/55 text-white backdrop-blur-[1px]">
                <ScanSpinner />
                <span className="font-sans text-label-lg">
                  {t("scan.reading")}
                </span>
              </div>
            ) : null}

            {found ? (
              <span className="absolute left-3 top-3 inline-flex items-center gap-1 rounded-full bg-surface/95 px-2.5 py-1 font-sans text-label-sm text-success-strong shadow-card">
                <Icon name="check-circle" className="h-3.5 w-3.5" />
                {t("scan.fromPhoto")}
              </span>
            ) : null}

            <button
              type="button"
              onClick={onClear}
              aria-label={t("scan.removePhoto")}
              className="absolute right-3 top-3 inline-flex h-9 w-9 items-center justify-center rounded-full bg-surface/95 text-error shadow-card"
            >
              <Icon name="close" className="h-4 w-4" />
            </button>
          </div>

          <div className="flex flex-col gap-gutter-sm px-gutter-md py-gutter-md">
            {found ? (
              <p className="flex flex-wrap items-center gap-x-2 gap-y-1 font-sans text-body-md text-ink">
                <span className="text-success-strong">{t("scan.found")}</span>
                {readParts.map((part) => (
                  <span
                    key={part}
                    className="rounded-md bg-pale px-2 py-0.5 font-mono text-mono-md uppercase tabular-nums text-berry"
                  >
                    {part}
                  </span>
                ))}
              </p>
            ) : null}

            {scanning ? (
              <p className="font-sans text-body-md text-ink-variant">
                {t("scan.readingHint")}
              </p>
            ) : null}

            {missed ? (
              <div className="flex flex-col gap-1">
                <p className="font-sans text-body-md text-ink">
                  {t(
                    scan?.status === "failed"
                      ? "scan.failedTitle"
                      : "scan.emptyTitle",
                  )}
                </p>
                <p className="font-sans text-label-sm text-ink-variant">
                  {t("scan.keepNote")}
                </p>
              </div>
            ) : null}

            <div className="flex flex-wrap gap-gutter-sm">
              <button
                type="button"
                onClick={onRetake}
                className="inline-flex min-h-11 flex-1 items-center justify-center gap-1.5 rounded-lg bg-pale px-3 font-sans text-label-lg text-berry transition-colors duration-[120ms] hover:bg-pale-high"
              >
                <Icon name="camera" className="h-[18px] w-[18px]" />
                <span>{t("scan.retake")}</span>
              </button>

              {canSaveToPhone ? (
                <button
                  type="button"
                  onClick={onSaveToPhone}
                  className="inline-flex min-h-11 flex-1 items-center justify-center gap-1.5 rounded-lg bg-canvas px-3 font-sans text-label-lg text-ink transition-colors duration-[120ms] hover:bg-pale"
                >
                  <Icon name="smartphone" className="h-[18px] w-[18px]" />
                  <span>{t("save.saveToPhone")}</span>
                </button>
              ) : null}

              {missed ? (
                <button
                  type="button"
                  onClick={onRescan}
                  className="inline-flex min-h-11 flex-1 items-center justify-center gap-1.5 rounded-lg border border-line px-3 font-sans text-label-lg text-ink transition-colors duration-[120ms] hover:bg-pale"
                >
                  <Icon name="sparkle" className="h-[18px] w-[18px]" />
                  <span>{t("scan.tryAgain")}</span>
                </button>
              ) : null}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function ScanSpinner() {
  return (
    <span
      aria-hidden="true"
      className="h-6 w-6 animate-spin rounded-full border-2 border-white/40 border-t-white"
    />
  );
}

function toTitle(value: string) {
  const lower = value.toLowerCase();
  return lower.charAt(0).toUpperCase() + lower.slice(1);
}
