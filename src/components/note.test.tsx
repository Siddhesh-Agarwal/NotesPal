import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { Note } from "@/types";
import { NoteCard } from "./note";

const baseNote: Note = {
  id: "note-1",
  content: "",
  tapeColor: "#fbbf24",
  encryptedKey: null,
  iv: null,
  createdAt: new Date("2027-01-02T00:00:00.000Z"),
  updatedAt: new Date("2027-01-02T00:00:00.000Z"),
};

describe("NoteCard", () => {
  it("renders sanitized rich text", () => {
    const markup = renderToStaticMarkup(
      <NoteCard
        note={{
          ...baseNote,
          content:
            "<h2>Groceries</h2><p><strong>Milk</strong></p><script>alert(1)</script>",
        }}
        onDelete={() => {}}
      />,
    );
    expect(markup).toContain("<h2>Groceries</h2>");
    expect(markup).toContain("<strong>Milk</strong>");
    expect(markup).not.toContain("<script");
  });

  it("shows the empty state for an empty rich text document", () => {
    const markup = renderToStaticMarkup(
      <NoteCard
        note={{ ...baseNote, content: "<p><br></p>" }}
        onDelete={() => {}}
      />,
    );
    expect(markup).toContain("No content");
  });
});
