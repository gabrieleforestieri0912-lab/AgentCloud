"use client";

import type { ComponentProps } from "react";
import Link from "next/link";
import { useLanguage } from "@/components/LanguageProvider";
import { localizePath } from "@/lib/i18n/locale-paths";

/** `next/link` che resta nella lingua della pagina: da /it/plans, "/faq" porta a /it/faq. */
export default function LocaleLink({ href, ...props }: ComponentProps<typeof Link>) {
  const { locale } = useLanguage();
  return <Link href={typeof href === "string" ? localizePath(href, locale) : href} {...props} />;
}
