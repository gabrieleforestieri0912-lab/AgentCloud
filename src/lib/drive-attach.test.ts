import { describe, expect, it } from "vitest";
import { DRIVE_EXPORT_MIME, DRIVE_LIST_Q, classifyDriveContent } from "./drive-attach";

describe("classifyDriveContent", () => {
  it("l'export text/plain di un Doc diventa allegato testo", () => {
    expect(
      classifyDriveContent(
        DRIVE_EXPORT_MIME["application/vnd.google-apps.document"],
        "text/plain; charset=utf-8",
      ),
    ).toEqual({ asText: true, mimeType: "text/plain" });
  });

  it("un CSV esportato dal Sheet resta testo", () => {
    expect(
      classifyDriveContent(
        DRIVE_EXPORT_MIME["application/vnd.google-apps.spreadsheet"],
        "text/csv",
      ),
    ).toEqual({ asText: true, mimeType: "text/csv" });
  });

  it("un PDF scaricato diventa data URL (binario, come dal disco)", () => {
    expect(classifyDriveContent(null, "application/pdf")).toEqual({
      asText: false,
      mimeType: "application/pdf",
    });
  });

  it("un'immagine scaricata resta immagine (percorso vision)", () => {
    expect(classifyDriveContent(null, "image/png")).toEqual({
      asText: false,
      mimeType: "image/png",
    });
  });

  it("content-type assente non è testo", () => {
    expect(classifyDriveContent(null, "")).toEqual({
      asText: false,
      mimeType: "application/octet-stream",
    });
  });
});

describe("DRIVE_LIST_Q", () => {
  it("esclude cartelle, form e shortcut", () => {
    expect(DRIVE_LIST_Q).toContain("mimeType != 'application/vnd.google-apps.folder'");
    expect(DRIVE_LIST_Q).toContain("mimeType != 'application/vnd.google-apps.form'");
    expect(DRIVE_LIST_Q).toContain("mimeType != 'application/vnd.google-apps.shortcut'");
    expect(DRIVE_LIST_Q).toContain("trashed = false");
  });
});
