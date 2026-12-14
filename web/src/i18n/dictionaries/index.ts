import type { Locale } from "../config";
import { type Dictionary, en } from "./en";
import { ko } from "./ko";

export type { Dictionary };

export const dictionaries: Record<Locale, Dictionary> = { en, ko };
