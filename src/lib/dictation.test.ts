import { describe, expect, it } from "vitest";
import { dictationLanguage, onSpeechError, pickEngine, recorderMimeType } from "./dictation";

describe("dictation", () => {
  it("uses browser speech on the web and recording in the desktop app", () => {
    expect(pickEngine({ speech: true, recorder: true, desktop: false })).toBe("speech");
    expect(pickEngine({ speech: true, recorder: true, desktop: true })).toBe("record");
    expect(pickEngine({ speech: false, recorder: true, desktop: false })).toBe("record");
    expect(pickEngine({ speech: false, recorder: false, desktop: false })).toBeNull();
  });

  it("falls back to recording when the speech service fails", () => {
    expect(onSpeechError("network")).toBe("record");
    expect(onSpeechError("service-not-allowed")).toBe("record");
    expect(onSpeechError("not-allowed")).toBe("denied");
    expect(onSpeechError("no-speech")).toBe("ignore");
  });

  it("picks language and audio format", () => {
    expect(dictationLanguage("it", "it-IT")).toBe("it-IT");
    expect(dictationLanguage("en", "it-IT")).toBe("en");
    expect(recorderMimeType((t) => t === "audio/mp4")).toBe("audio/mp4");
    expect(recorderMimeType(() => false)).toBe("");
  });
});
