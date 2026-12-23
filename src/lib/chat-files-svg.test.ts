import { describe, expect, it } from "vitest";
import { sanitizeSvg } from "./chat-files";

/** Ogni `<` rimasto deve aprire o chiudere un tag SVG ammesso, senza handler. */
function live(html: string) {
  return (html.match(/<[^>]*>?/g) ?? []).filter(
    (tag) => !/^<\/?(svg|g|path|text|title|desc|rect)\b[^<]*>$/.test(tag) || /\son\w+\s*=/i.test(tag.replace(/"[^"]*"/g, "")),
  );
}

describe("sanitizeSvg", () => {
  it("lascia intatto un disegno normale", () => {
    const svg = '<svg viewBox="0 0 10 10"><g fill="#fff"><path d="M0 0L5 5" /></g><text x="1">a &gt; b</text></svg>';
    expect(sanitizeSvg(`<?xml version="1.0"?><!-- nota --><!DOCTYPE svg>${svg}`)).toBe(svg);
  });

  it.each([
    '<svg></svg><img src=x onerror=alert(1) ">',
    "<svg><img src=x onerror=alert(1)//",
    '<svg><desc><title><g id="</title><img src=x onerror=alert(1)>"></g></title></desc></svg>',
    "<svg><!--><img src=x onerror=alert(1)>--></svg>",
    "<svg><<!-- -->img src=x onerror=alert(1) '></svg>",
    "<svg><scr<script></script>ipt>alert(1)</script></svg>",
    '<svg onload="alert(1)"><path onclick="alert(1)" d="M0 0"/></svg>',
  ])("non lascia passare codice: %s", (payload) => {
    expect(live(sanitizeSvg(payload))).toEqual([]);
  });
});
