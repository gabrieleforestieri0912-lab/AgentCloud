import { describe, expect, it } from "vitest";
import { avatarSourceUrl, avatarThumbnail } from "./avatar";

describe("avatar", () => {
  it("resizes Google avatars and keeps other allowed hosts", () => {
    expect(avatarSourceUrl("https://lh3.googleusercontent.com/a/abc=s96-c", 64)).toBe(
      "https://lh3.googleusercontent.com/a/abc=s64-c",
    );
    expect(avatarSourceUrl("https://lh3.googleusercontent.com/a/abc=w96-h96", 32)).toBe(
      "https://lh3.googleusercontent.com/a/abc=s32-c",
    );
    expect(avatarSourceUrl("https://avatars.githubusercontent.com/u/1?v=4")).toBe(
      "https://avatars.githubusercontent.com/u/1?v=4",
    );
  });

  it("refuses hosts the server must not fetch", () => {
    expect(avatarSourceUrl("https://169.254.169.254/latest")).toBeNull();
    expect(avatarSourceUrl("http://lh3.googleusercontent.com/a/x")).toBeNull();
    expect(avatarSourceUrl("https://evilgoogleusercontent.com/x")).toBeNull();
    expect(avatarSourceUrl("not a url")).toBeNull();
    expect(avatarThumbnail(null)).toBeNull();
  });

  it("points the <img> at our proxy, versioned by the photo", () => {
    const a = avatarThumbnail("https://lh3.googleusercontent.com/a/abc=s96-c");
    const b = avatarThumbnail("https://lh3.googleusercontent.com/a/xyz=s96-c");
    expect(a).toMatch(/^\/api\/account\/avatar\?s=64&v=[0-9a-z]+$/);
    expect(a).not.toBe(b);
  });
});
