# Video kit

You write one JavaScript scene file; the kit draws it frame by frame (canvas 2D, 30 fps) and encodes an MP4. Send the file with `video_preview`, look at the frames, fix, then `video_render`.

```js
import { render, clip, edit, keepSpeech, probe, loadImage, loadCaptions, chunkCaptions } from "../.video/kit.mjs";

const photo = await loadImage("uploads/photo-1a2b3c4d.jpg");     // paths start from the workspace
const talk = clip("uploads/talk-9f3a.mp4", { start: 2, end: 8 }); // optional speed: 1.25

await render({
  size: "9:16",            // "9:16" 1080x1920, "4:5", "1:1", "16:9" 1920x1080
  scenes: [
    { duration: 2.5, transition: "zoom", draw(f) {
        f.bg(["#ff5a1f", "#ff2e63"], 60);
        f.text("Three mistakes", { y: 620, h: 400, size: 200, font: "Anton", weight: 400, anim: "pop" });
    } },
    { duration: talk.duration, draw(f) { f.clip(talk); } },
  ],
  overlay(f) { f.image(logo, { x: 60, y: 60, w: 160, h: 160, fit: "contain" }); },  // optional, on top of every scene
  captions: { cues: chunkCaptions(loadCaptions("uploads/captions.json"), 3) },        // optional
  audio: [{ src: "uploads/talk-9f3a.mp4", from: 2, to: 8, at: 2.05 }],                // optional
});
```

Rules of the file: exactly one `await render({...})`, no `out` option, total length up to 180 seconds.

## Scenes

`{ duration, draw(f), transition, transitionDuration }`. `transition` is how the scene leaves: `fade` (default), `slide`, `up`, `wipe`, `circle`, `zoom`, `none`; it overlaps the next scene by 0.45s, so the next scene starts 0.45s earlier. In `draw`: `f.t` seconds in the scene, `f.d` its length, `f.p` progress 0-1, `f.T` seconds in the whole video, `f.w`/`f.h` canvas size, `f.ctx` the raw canvas 2D context for anything else. `draw` may run twice per frame: no counters or random values inside it.

## Drawing

- `f.bg(color | [colors], angle)`; `f.glow(x, y, radius, "#rrggbb", alpha)`; `f.rect(x, y, w, h, { color, radius, alpha, shadow })`
- `f.image(img, o)` and `f.clip(clipOrEdit, { at, ...o })`. `o`: `x y w h` (default: full frame), `fit: "cover" | "contain"`, `zoom: 1.1` or `[1, 1.12]` for a slow push, `focus: [0.5, 0.3]` crop point, `radius`, `shadow`, `rotate`, `alpha`, `blur: true` for a blurred backdrop
- `f.text(text, o)`. Wraps and shrinks to stay inside its box. `o`: `x y w h` box, `size`, `font`, `weight`, `color`, `align`, `valign`, `anim: "up" | "words" | "pop" | "type" | "fade" | "none"`, `at` when it enters, `out` when it leaves, `dur`, `stroke`, `shadow`, `box` (a background strip per line), `highlight: { words: ["free"], color }`, `tracking`, `leading`. Returns `{ bottom, height, size }`
- `f.tween(from, to, at, dur, "out" | "in" | "inOut" | "expo" | "back" | "spring" | "linear")` for any number that moves
- Fonts: Inter (400 600 800 900), Anton (400), Poppins (500 700 900), Playfair Display (500 800), Space Grotesk (500 700), Caveat (700). Emoji work. For Chinese, Japanese or Korean text call `await useCjk("zh" | "ja" | "ko")` first. `useFont("Brand", "uploads/brand.ttf")` loads an uploaded font.

## Editing footage

- Horizontal footage in a vertical video: draw it twice, `f.clip(c, { blur: true, zoom: 1.1 })` then `f.clip(c, { fit: "contain" })`, or crop with `focus`.
- Cut pauses: run `video_transcribe`, then
  `const cut = edit(src, keepSpeech(probe(src).duration, PAUSES))`, scene `{ duration: cut.duration, draw(f) { f.clip(cut); } }`, `audio: cut.audio(0)`, `captions: { cues: chunkCaptions(cut.captions(loadCaptions("uploads/captions.json")), 3) }`. The argument of `audio()` and `captions()` is the second at which that scene starts.
- Keep only some parts: `edit(src, [[3.2, 7], [15, 21.5]])`. Join clips: one scene per clip.
- Clips are silent: their sound plays only if you add it to `audio`. Audio track: `{ src, at, from, to, volume, speed, fadeIn, fadeOut }`. Music under a voice: `volume: 0.12`, with `fadeOut: 1.5`.

## Captions

`captions: { cues, y, size, color, active, font, weight, upper, stroke, box }`. `cues` are `{ start, end, text }` in seconds of the final video; an uploaded `.srt` works with `loadCaptions`. The spoken word is coloured with `active`.

## What makes it look professional

1. One idea per scene, 1.5 to 3 seconds each; the first scene says why to keep watching, in at most 7 words.
2. Pick 2 or 3 colours (the brand's, or taken from the photos) and at most 2 fonts, and keep them for the whole video.
3. Real hierarchy: headline 150-260px on a 1080 wide frame, secondary text 56-80px, never under 44px.
4. In 9:16 keep text and logos between y 220 and y 1500, and 80px from the sides: the apps cover the rest with their buttons.
5. Something always moves: a slow `zoom` on photos, words entering in sequence, a bar that fills. Nothing blinks.
6. Text on a photo or clip needs contrast: put a dark gradient or a `box` behind it, or use `stroke`.
7. Captions never overlap other text: leave their area free.
8. End with one clear action, on screen for at least 1.5 seconds.
9. Never invent prices, results, reviews or claims: use only what the user gave you.
