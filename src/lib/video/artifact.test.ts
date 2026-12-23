import { describe, expect, it } from "vitest";

import { mergeFileRecords, parseChatFiles, type ChatFileRecord } from "@/lib/chat-files";
import { parseVideoArtifact, videoDetails, videoFileEvent, withAllVideoVersions, type VideoArtifact } from "./artifact";

const video = (version: number): VideoArtifact => ({
  chat: "conv-1", path: `videos/saldi-estivi-v${version}.mp4`, version, seconds: 15.2, width: 1080, height: 1920, bytes: 3_200_000,
});

/** Come fa la chat: evento → blocco nel messaggio → file del messaggio. */
function delivered(version: number): ChatFileRecord {
  const e = videoFileEvent(video(version), "Saldi estivi");
  const text = `Ecco.\n\n<agentcloud_file id="${e.artifact.id}" name="${e.filename}" type="${e.artifact.fileType}" title="${e.artifact.title}">${e.content}</agentcloud_file>`;
  return mergeFileRecords([], parseChatFiles(text).files)[0];
}

describe("video come artefatto", () => {
  it("sopravvive al giro nel messaggio", () => {
    const record = delivered(1);
    expect(record).toMatchObject({ slug: "video-saldi-estivi", type: "video", title: "Saldi estivi", name: "saldi-estivi-v1.mp4" });
    expect(parseVideoArtifact(record.versions[0].content)).toEqual(video(1));
    expect(videoDetails(video(1))).toBe("0:15 · 1080×1920 · 3.2 MB");
  });

  it("riunisce le versioni consegnate in messaggi diversi", () => {
    const [v1, v2] = [delivered(1), delivered(2)];
    const all = withAllVideoVersions(v2, [v2, v1]);
    expect(all.currentVersion).toBe(2);
    expect(all.versions.map((v) => parseVideoArtifact(v.content)?.path)).toEqual(["videos/saldi-estivi-v1.mp4", "videos/saldi-estivi-v2.mp4"]);
  });

  it("rifiuta schede manomesse", () => {
    for (const bad of [{ path: "../etc/passwd" }, { path: "videos/a.sh" }, { chat: "a/b" }, { width: 0 }, { seconds: "1" }]) {
      expect(parseVideoArtifact(JSON.stringify({ ...video(1), ...bad }))).toBeNull();
    }
    expect(parseVideoArtifact("{")).toBeNull();
  });
});
