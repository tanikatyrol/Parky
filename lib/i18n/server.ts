import { cookies } from "next/headers";
import { createClient } from "@/lib/supabase/server";
import {
  DEFAULT_LANGUAGE,
  LANGUAGE_COOKIE,
  isLanguage,
  translate,
  type Language,
  type TranslationKey,
} from "./strings";

/**
 * The language this request should render in. The cookie wins — it is written
 * the moment the driver picks a language, so the very next request already
 * renders in it. Failing that (brand new device, cleared storage) we fall back
 * to the choice saved on their account, then to English.
 */
export async function getLanguage(): Promise<Language> {
  const store = await cookies();
  const value = store.get(LANGUAGE_COOKIE)?.value;
  if (isLanguage(value)) return value;

  if (!process.env.NEXT_PUBLIC_SUPABASE_URL) return DEFAULT_LANGUAGE;

  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return DEFAULT_LANGUAGE;

    const { data } = await supabase
      .from("profiles")
      .select("language")
      .eq("id", user.id)
      .maybeSingle();

    const saved = (data as { language?: string | null } | null)?.language;
    return isLanguage(saved) ? saved : DEFAULT_LANGUAGE;
  } catch {
    return DEFAULT_LANGUAGE;
  }
}

/** For server components that need to render translated copy themselves. */
export async function getTranslator() {
  const language = await getLanguage();
  return {
    language,
    t: (key: TranslationKey, vars?: Record<string, string | number>) =>
      translate(language, key, vars),
  };
}
