"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Avatar } from "@/components/layout/Avatar";
import { Icon } from "@/components/icons/Icon";
import { removeAvatar, uploadAvatar } from "@/lib/actions/avatar";

const MAX_BYTES = 5 * 1024 * 1024;
const ACCEPT = "image/png,image/jpeg,image/webp,image/gif";

/**
 * Circular avatar with a camera badge. Picking a file shows it immediately,
 * then uploads in the background; the shell avatar updates on refresh.
 */
export function AvatarUploader({
  src,
  name,
  email,
  className = "h-20 w-20",
  textClassName = "text-xl",
  idPrefix = "avatar",
  compact = false,
}: {
  src: string | null;
  name: string;
  email: string;
  className?: string;
  textClassName?: string;
  idPrefix?: string;
  /** Badge only — for tight rows where the text buttons would crowd. */
  compact?: boolean;
}) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const previewRef = useRef<string | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const [removing, startRemove] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  // Once the server sends a fresh URL, the local preview has done its job.
  useEffect(() => {
    if (previewRef.current) {
      URL.revokeObjectURL(previewRef.current);
      previewRef.current = null;
    }
    setPreview(null);
  }, [src]);

  const clearPreview = () => {
    if (previewRef.current) {
      URL.revokeObjectURL(previewRef.current);
      previewRef.current = null;
    }
    setPreview(null);
  };

  const onFile = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    setError(null);
    setSaved(false);

    if (!file.type.startsWith("image/")) {
      setError("That file isn't an image. Try a PNG, JPG, WebP or GIF.");
      return;
    }
    if (file.size > MAX_BYTES) {
      setError("That photo is over 5 MB. Try a smaller one.");
      return;
    }

    clearPreview();
    const objectUrl = URL.createObjectURL(file);
    previewRef.current = objectUrl;
    setPreview(objectUrl);

    const formData = new FormData();
    formData.append("avatar", file);

    startTransition(async () => {
      const result = await uploadAvatar(formData);
      if (!result.ok) {
        setError(result.error ?? "The upload didn't go through.");
        clearPreview();
        return;
      }
      setSaved(true);
      router.refresh();
    });
  };

  const onRemove = () => {
    setError(null);
    setSaved(false);
    startRemove(async () => {
      const result = await removeAvatar();
      if (!result.ok) {
        setError(result.error ?? "We couldn't remove the photo.");
        return;
      }
      clearPreview();
      router.refresh();
    });
  };

  const busy = pending || removing;
  const hasPhoto = Boolean(preview ?? src);

  return (
    <div className="flex flex-col items-center gap-1.5">
      <div className="relative">
        <Avatar
          src={preview ?? src}
          name={name}
          email={email}
          className={className}
          textClassName={textClassName}
        />

        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={busy}
          aria-label={hasPhoto ? "Change profile photo" : "Add profile photo"}
          className="absolute -bottom-0.5 -right-0.5 flex h-9 w-9 items-center justify-center rounded-full bg-berry text-white shadow-ambient ring-2 ring-surface transition-colors duration-[120ms] hover:bg-berry-600 disabled:opacity-70"
        >
          <Icon
            name={pending ? "clock" : "camera"}
            className="h-4 w-4"
            strokeWidth={2}
          />
        </button>

        <input
          ref={inputRef}
          id={`${idPrefix}-input`}
          type="file"
          accept={ACCEPT}
          onChange={onFile}
          className="sr-only"
          aria-label="Profile photo file"
        />
      </div>

      {compact ? null : (
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            disabled={busy}
            className="rounded-full px-2 py-0.5 font-sans text-label-sm text-berry transition-colors duration-[120ms] hover:bg-pale disabled:opacity-60"
          >
            {pending ? "Uploading…" : hasPhoto ? "Change photo" : "Add photo"}
          </button>

          {src && !pending ? (
            <button
              type="button"
              onClick={onRemove}
              disabled={busy}
              className="rounded-full px-2 py-0.5 font-sans text-label-sm text-ink-secondary transition-colors duration-[120ms] hover:bg-canvas hover:text-error disabled:opacity-60"
            >
              {removing ? "Removing…" : "Remove"}
            </button>
          ) : null}
        </div>
      )}

      {error ? (
        <p
          role="alert"
          className="max-w-[15rem] text-center font-sans text-label-sm text-error"
        >
          {error}
        </p>
      ) : saved && !busy ? (
        <p
          role="status"
          className="font-sans text-label-sm text-success-strong"
        >
          Photo updated
        </p>
      ) : !compact ? (
        <p className="font-sans text-label-sm text-ink-secondary">
          PNG, JPG or WebP · up to 5 MB
        </p>
      ) : null}
    </div>
  );
}
