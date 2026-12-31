"use client";

import { useLanguage } from "@/components/i18n/LanguageProvider";
import { LANGUAGES } from "@/lib/i18n/strings";

/** Three chips, one tap — the whole language setting. */
export function LanguageSwitcher() {
  const { language, setLanguage, t } = useLanguage();

  return (
    <div className="flex flex-col gap-gutter-sm">
      <div
        role="group"
        aria-label={t("lang.title")}
        className="flex flex-wrap gap-gutter-sm"
      >
        {LANGUAGES.map((entry) => {
          const active = entry.code === language;
          return (
            <button
              key={entry.code}
              type="button"
              onClick={() => setLanguage(entry.code)}
              aria-pressed={active}
              className={`inline-flex min-h-11 items-center gap-2 rounded-full px-4 font-sans text-label-lg transition-colors duration-[120ms] ${
                active
                  ? "bg-berry text-white shadow-card"
                  : "bg-canvas text-ink hover:bg-pale"
              }`}
            >
              <span
                className={`font-mono text-[11px] ${active ? "text-white/80" : "text-ink-secondary"}`}
              >
                {entry.short}
              </span>
              <span>{entry.label}</span>
            </button>
          );
        })}
      </div>
      <p className="font-sans text-label-sm text-ink-variant">
        {t("lang.description")}
      </p>
    </div>
  );
}
