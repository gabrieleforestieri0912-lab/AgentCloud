/** Urgenza delle risposte ai clienti nella pagina Approvazioni. */

import { DEFAULT_LOCALE, type Locale } from "./constants";

export type UrgencyCopy = {
  high: string;
  medium: string;
  low: string;
};

const COPY: Record<Locale, UrgencyCopy> = {
  it: {
    high: "Urgente",
    medium: "Normale",
    low: "Può aspettare",
  },
  en: {
    high: "Urgent",
    medium: "Normal",
    low: "Can wait",
  },
  es: {
    high: "Urgente",
    medium: "Normal",
    low: "Puede esperar",
  },
  de: {
    high: "Dringend",
    medium: "Normal",
    low: "Kann warten",
  },
  fr: {
    high: "Urgent",
    medium: "Normal",
    low: "Peut attendre",
  },
  zh: {
    high: "紧急",
    medium: "普通",
    low: "可以稍后处理",
  },
  ja: {
    high: "緊急",
    medium: "通常",
    low: "急ぎではない",
  },
  ru: {
    high: "Срочно",
    medium: "Обычная",
    low: "Может подождать",
  },
  fi: {
    high: "Kiireellinen",
    medium: "Normaali",
    low: "Voi odottaa",
  },
  ro: {
    high: "Urgent",
    medium: "Normal",
    low: "Poate aștepta",
  },
  hu: {
    high: "Sürgős",
    medium: "Normál",
    low: "Ráér",
  },
  ar: {
    high: "عاجل",
    medium: "عادي",
    low: "يمكن أن ينتظر",
  },
  sk: {
    high: "Súrne",
    medium: "Bežné",
    low: "Môže počkať",
  },
  pl: {
    high: "Pilne",
    medium: "Zwykłe",
    low: "Może poczekać",
  },
  el: {
    high: "Επείγον",
    medium: "Κανονικό",
    low: "Μπορεί να περιμένει",
  },
};

export function urgencyCopy(locale: string): UrgencyCopy {
  return COPY[locale as Locale] ?? COPY[DEFAULT_LOCALE];
}
