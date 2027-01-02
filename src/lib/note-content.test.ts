import { describe, expect, it, vi } from "vitest";
import {
  isNoteEmpty,
  normalizeLinkUrl,
  sanitizeNoteHtml,
} from "./note-content";

describe("sanitizeNoteHtml", () => {
  it("keeps allowed editor markup and safe links", () => {
    const html =
      '<h2>Title</h2><p><strong>Bold</strong> <em>italic</em> <u>under</u> <s>strike</s> <code>x</code></p><ul><li>one</li></ul><ol><li>two</li></ol><blockquote><p>quote</p></blockquote><pre><code>code</code></pre><hr><p><a href="https://example.com" target="_blank" rel="noopener noreferrer nofollow">link</a></p>';
    const result = sanitizeNoteHtml(html);
    expect(result).toContain("<h2>Title</h2>");
    expect(result).toContain("<strong>Bold</strong>");
    expect(result).toContain("<blockquote>");
    expect(result).toContain('href="https://example.com"');
    expect(result).toContain('target="_blank"');
  });

  it("removes scripts, event handlers, styles, and unsafe URLs", () => {
    const result = sanitizeNoteHtml(
      '<p onclick="alert(1)" style="color:red">Hi</p><script>alert(1)</script><a href="javascript:alert(1)">x</a>',
    );
    expect(result).toContain("Hi");
    expect(result).not.toContain("script");
    expect(result).not.toContain("onclick");
    expect(result).not.toContain("style=");
    expect(result).not.toContain("javascript:");
  });

  it("returns an empty string when window is unavailable", () => {
    vi.stubGlobal("window", undefined);
    expect(sanitizeNoteHtml("<p>Hi</p>")).toBe("");
    vi.unstubAllGlobals();
  });
});

describe("isNoteEmpty", () => {
  it.each(["", "<p></p>", "<p><br></p>", "<p>&nbsp;</p>", "<p>   </p>"])(
    "treats %s as empty",
    (html) => expect(isNoteEmpty(html)).toBe(true),
  );

  it.each(["<p>Hi</p>", "<p><strong>Hi</strong></p>", "<hr>"])(
    "treats %s as content",
    (html) => expect(isNoteEmpty(html)).toBe(false),
  );
});

describe("normalizeLinkUrl", () => {
  it("keeps allowed schemes and adds https to bare domains", () => {
    expect(normalizeLinkUrl("https://example.com")).toBe("https://example.com");
    expect(normalizeLinkUrl("http://example.com")).toBe("http://example.com");
    expect(normalizeLinkUrl("mailto:hi@example.com")).toBe(
      "mailto:hi@example.com",
    );
    expect(normalizeLinkUrl("example.com/path")).toBe(
      "https://example.com/path",
    );
  });

  it("rejects empty and unsafe schemes", () => {
    expect(normalizeLinkUrl("   ")).toBeNull();
    expect(normalizeLinkUrl("javascript:alert(1)")).toBeNull();
    expect(normalizeLinkUrl("data:text/html,hi")).toBeNull();
  });
});
