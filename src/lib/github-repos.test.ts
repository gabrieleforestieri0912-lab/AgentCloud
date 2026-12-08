import { describe, expect, it } from "vitest";
import { cleanBranchName, parseGithubRepoInput } from "./github-repos";

describe("parseGithubRepoInput", () => {
  it("riconosce owner/repo senza branch", () => {
    expect(parseGithubRepoInput("acme/shop")).toEqual({ owner: "acme", repo: "shop" });
  });

  it("riconosce URL, .git e SSH", () => {
    expect(parseGithubRepoInput("https://github.com/acme/shop.git")).toEqual({ owner: "acme", repo: "shop" });
    expect(parseGithubRepoInput("git@github.com:acme/shop.git")).toEqual({ owner: "acme", repo: "shop" });
  });

  it("prende il branch da /tree/<branch>, anche con slash", () => {
    expect(parseGithubRepoInput("https://github.com/acme/shop/tree/feature/login")).toEqual({
      owner: "acme",
      repo: "shop",
      branch: "feature/login",
    });
  });

  it("prende il branch da #branch e @branch", () => {
    expect(parseGithubRepoInput("acme/shop#develop")).toEqual({ owner: "acme", repo: "shop", branch: "develop" });
    expect(parseGithubRepoInput("acme/shop@main")).toEqual({ owner: "acme", repo: "shop", branch: "main" });
    expect(parseGithubRepoInput("git@github.com:acme/shop.git#release/1.2")).toEqual({
      owner: "acme",
      repo: "shop",
      branch: "release/1.2",
    });
  });

  it("rifiuta input non validi e host diversi da GitHub", () => {
    expect(parseGithubRepoInput("")).toBeNull();
    expect(parseGithubRepoInput("solo-owner")).toBeNull();
    expect(parseGithubRepoInput("https://gitlab.com/acme/shop")).toBeNull();
  });
});

describe("cleanBranchName", () => {
  it("toglie caratteri non ammessi nei ref git", () => {
    expect(cleanBranchName("  feature/x  ")).toBe("feature/x");
    expect(cleanBranchName("bad name~^:?*[")).toBe("badname");
    expect(cleanBranchName("a..b")).toBe("a.b");
    expect(cleanBranchName("/main/")).toBe("main");
  });

  it("vuoto = nessun branch (si usa quello predefinito)", () => {
    expect(cleanBranchName("")).toBeUndefined();
    expect(cleanBranchName("   ")).toBeUndefined();
    expect(cleanBranchName(undefined)).toBeUndefined();
  });
});
