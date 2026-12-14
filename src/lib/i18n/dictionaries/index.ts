import type { Locale } from "../config";
import { en } from "./en";
import { vi, type Dictionary } from "./vi";

export type { Dictionary };

const DICTIONARIES: Record<Locale, Dictionary> = { vi, en };

export function getDictionary(locale: Locale): Dictionary {
  return DICTIONARIES[locale];
}
