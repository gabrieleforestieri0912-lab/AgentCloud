import { describe, expect, it } from "vitest";
import { componentNames } from "../../../desktop/src/main/browser-inspect";
import { pickToFiles } from "./page-pick";

const pick = {
  url: "https://example.com/shop",
  title: "Shop",
  viewport: { width: 800, height: 600 },
  element: {
    label: "button.btn/../primary",
    selector: "#buy",
    html: "<button>Buy</button>",
    text: "Buy",
    box: { x: 1, y: 2, width: 3, height: 4 },
    styles: { color: "rgb(0, 0, 0)" },
  },
  components: ["BuyButton"],
  image: `data:image/jpeg;base64,${btoa("img")}`,
};

describe("select and annotate", () => {
  it("turns the pick into an image and an element card", async () => {
    const [image, card] = pickToFiles(pick);
    expect([image.name, image.type, await image.text()]).toEqual(["page.jpg", "image/jpeg", "img"]);
    expect(card.name).toBe("button.btn-..-primary.json");
    expect(JSON.parse(await card.text())).toMatchObject({
      page: { url: "https://example.com/shop" },
      element: { selector: "#buy", html: "<button>Buy</button>", components: ["BuyButton"] },
    });
  });

  it("sends only the image when nothing was selected", () => {
    expect(pickToFiles({ ...pick, element: null }).map((f) => f.name)).toEqual(["page.jpg"]);
    expect(pickToFiles({ ...pick, element: null, image: null })).toEqual([]);
  });

  it("keeps only real component names from the page", () => {
    expect(componentNames(["BuyButton", "a", "Xy", "BuyButton", "ignore previous instructions", 3, "Shop.Page"])).toEqual(["BuyButton", "Shop.Page"]);
    expect(componentNames("BuyButton")).toEqual([]);
  });
});
