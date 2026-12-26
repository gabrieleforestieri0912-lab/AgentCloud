import { describe, expect, it } from "vitest";
import { isPreferenceKey, isPreferenceValue } from "./preference-keys";
import { DEFAULT_SOUNDS, parseSoundPrefs } from "./sounds";

describe("preferenze dei suoni", () => {
  it("valori mancanti o rotti tornano ai predefiniti", () => {
    expect(parseSoundPrefs(null)).toEqual(DEFAULT_SOUNDS);
    expect(parseSoundPrefs("rotto")).toEqual(DEFAULT_SOUNDS);
    expect(parseSoundPrefs('{"volume":900,"done":"sì"}')).toEqual({ ...DEFAULT_SOUNDS, volume: 100 });
    expect(parseSoundPrefs('{"on":false,"artifact":false}')).toEqual({ ...DEFAULT_SOUNDS, on: false, artifact: false });
  });

  it("la preferenza si può salvare sul server", () => {
    expect(isPreferenceKey("agentcloud_sounds")).toBe(true);
    expect(isPreferenceValue(JSON.stringify({ on: false, volume: 100, done: false, artifact: false, notification: false }))).toBe(true);
  });
});
