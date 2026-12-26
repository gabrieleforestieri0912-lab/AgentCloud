import { describe, expect, it } from "vitest";
import { LOCALES } from "./constants";
import { sessionWorkCopy } from "./session-work";
import { soundsCopy } from "./sounds";
import { whiteboardCopy } from "./whiteboard";

describe("testi brevi in elenco", () => {
  it.each([sessionWorkCopy, soundsCopy, whiteboardCopy])("ogni lingua ha tutte le voci e nessuna in più", (copyFor) => {
    const english = copyFor("en");
    for (const locale of LOCALES) {
      const copy = copyFor(locale);
      expect(Object.keys(copy)).toEqual(Object.keys(english));
      for (const [key, value] of Object.entries(copy)) expect(value?.trim(), `${locale}.${key}`).toBeTruthy();
    }
  });
});
