"use client";

/**
 * CTA finale della landing: card chiara con un campo chat. Il testo scritto
 * apre la chat come il campo della hero.
 */
import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowUp } from "lucide-react";
import { useLanguage } from "./LanguageProvider";
import { landingChatUrl } from "@/lib/landing-chat";

export default function CTASection() {
  const { dict } = useLanguage();
  const router = useRouter();
  const [text, setText] = useState("");
  const send = () => {
    if (text.trim()) router.push(landingChatUrl(text.trim()));
  };

  return (
    <section id="cta" className="px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
      <div className="relative isolate mx-auto max-w-6xl overflow-hidden rounded-[28px] border border-[#e3ebf7] bg-[#f4f8fe] px-5 pb-14 pt-14 text-center sm:px-10 sm:pb-16 sm:pt-16">

        <div className="relative mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#ffffff] shadow-[0_10px_30px_rgba(16,48,110,0.12)]">
          <Image src="/agentcloud-transparent.png" alt="" width={44} height={44} />
        </div>

        <h2 className="relative mt-8 text-4xl font-bold tracking-tight text-[#0a1838] sm:text-6xl">
          {dict.cta.title}
        </h2>

        <form
          className="relative mx-auto mt-10 max-w-2xl"
          onSubmit={(e) => {
            e.preventDefault();
            send();
          }}
        >
          <label htmlFor="cta-prompt" className="sr-only">
            {dict.cta.inputLabel}
          </label>
          <textarea
            id="cta-prompt"
            rows={3}
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
                e.preventDefault();
                send();
              }
            }}
            placeholder={dict.cta.placeholder}
            className="block w-full resize-none rounded-3xl border border-[#e3ebf7] bg-[#ffffff] px-5 pb-14 pt-5 text-left text-base text-[#0a1838] shadow-[0_20px_50px_rgba(16,48,110,0.10)] placeholder:text-[#5b6b86] focus:outline-none focus-visible:border-[#2e9bf7]"
          />
          <button
            type="submit"
            aria-label={dict.cta.send}
            disabled={!text.trim()}
            className="absolute bottom-3 right-3 flex h-10 w-10 items-center justify-center rounded-full bg-[#0a1838] text-white transition-colors hover:bg-[#1d3570] disabled:bg-[#c9d3e3] disabled:text-white"
          >
            <ArrowUp size={18} aria-hidden="true" />
          </button>
        </form>

        <p className="relative mt-5 text-sm font-medium text-[#0a1838]/80">
          {dict.cta.note}{" "}
          <Link href="/agents" className="font-semibold text-[#0a1838] underline underline-offset-4 hover:no-underline">
            {dict.cta.browse}
          </Link>
        </p>
      </div>
    </section>
  );
}
