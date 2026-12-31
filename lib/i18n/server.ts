import { cookies } from "next/headers";
import {
  DEFAULT_LANGUAGE,
  LANGUAGE_COOKIE,
  isLanguage,
  translate,
  type Language,
  type TranslationKey,
} from "./strings";

/** The language this request should render in, straight from the cookie. */
export async function getLanguage(): Promise<Language> {
  const store = await cookies();
  const value = store.get(LANGUAGE_COOKIE)?.value;
  return isLanguage(value) ? value : DEFAULT_LANGUAGE;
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
