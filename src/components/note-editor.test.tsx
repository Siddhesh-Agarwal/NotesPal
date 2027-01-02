import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { NoteEditor } from "./note-editor";

afterEach(cleanup);

async function renderEditor(content = "<p>First</p>") {
  const onChange = vi.fn<(html: string) => void>();
  const result = render(
    <NoteEditor content={content} editable onChange={onChange} />,
  );
  await waitFor(() => {
    expect(result.container.querySelector(".ProseMirror")).not.toBeNull();
  });
  return { ...result, onChange };
}

describe("NoteEditor", () => {
  it("syncs external content changes without emitting an update", async () => {
    const { container, rerender, onChange } = await renderEditor();
    await new Promise((resolve) => setTimeout(resolve, 50));
    onChange.mockClear();
    expect(container.textContent).toContain("First");

    rerender(
      <NoteEditor content="<p>Second</p>" editable onChange={onChange} />,
    );

    await waitFor(() => {
      expect(container.textContent).toContain("Second");
    });
    expect(onChange).not.toHaveBeenCalled();
  });

  it("rejects unsafe link URLs in the link popover", async () => {
    await renderEditor();

    fireEvent.click(screen.getByRole("button", { name: "Add or edit link" }));
    const input = await waitFor(() => screen.getByLabelText("Link URL"));
    fireEvent.change(input, { target: { value: "javascript:alert(1)" } });
    fireEvent.click(screen.getByRole("button", { name: "Apply" }));

    const error = await screen.findByRole("alert");
    expect(error.textContent).toBe(
      "Enter a valid http, https, or mailto link.",
    );
  });
});
