# Rich Text Editor Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the Markdown textarea and preview toggle with a TipTap WYSIWYG editor that saves sanitized-renderable HTML notes while preserving autosave, encryption, and tape color.

**Architecture:** The note page renders a new `NoteEditor` component backed by TipTap StarterKit and stores editor HTML in the existing `notes.content` column. Note cards render that HTML through a DOMPurify allowlist. The old Markdown renderer and `marked` dependency are removed after the route is migrated.

**Tech Stack:** React 19, TanStack Start, TipTap 3 (`@tiptap/react`, `@tiptap/starter-kit`, `@tiptap/extension-placeholder`), DOMPurify, Vitest, jsdom, Tailwind typography.

**Spec:** `docs/superpowers/specs/2027-01-02-rich-text-editor-design.md`

## Global Constraints

- Store editor HTML directly in `notes.content`; no database migration and no `Note` type change.
- Supported formatting is limited to headings 1 to 3, bold, italic, underline, strikethrough, inline code, bullet and ordered lists, blockquote, code block, horizontal rule, and links.
- Links allow only `http`, `https`, and `mailto`; bare domains get `https://`; editor links do not navigate on click.
- Existing autosave timing (1 second), encryption payloads, tape color behavior, lock/unlock flow, and trial UI remain unchanged.
- No old Markdown notes need migration.
- Run `pnpm test`, `pnpm exec tsc --noEmit`, Biome on changed files, and `pnpm build` before finishing.

## Review Focus

- Pasted or injected HTML with scripts, event handlers, `style`, or `javascript:` links must not execute in note cards.
- Opening an encrypted note must never mount TipTap with ciphertext, and decrypting must populate the editor without triggering a save loop.
- Empty editor documents (`""`, `<p></p>`, `<p><br></p>`, whitespace-only paragraphs) must show the "No content" card state.
- Long content and narrow screens must keep toolbar controls usable and editor text wrapped inside the paper card.
- Prerendering `/note/$noteId` and `/notes` without browser globals must not crash.

---

### Task 1: Content helpers and test harness

**Files:**
- Modify: `package.json`, `pnpm-lock.yaml`
- Create: `vitest.config.ts`
- Create: `src/lib/note-content.ts`
- Test: `src/lib/note-content.test.ts`

**Interfaces:**
- Produces: `sanitizeNoteHtml(html: string): string`
- Produces: `isNoteEmpty(html: string): boolean`
- Produces: `normalizeLinkUrl(raw: string): string | null`
- Produces: `NOTE_ALLOWED_TAGS: string[]` and `NOTE_ALLOWED_ATTR: string[]` (internal constants exported only if useful to tests)

- [ ] **Step 1: Install test and sanitizer dependencies**

Run: `pnpm add dompurify@^3.5.3 && pnpm add -D vitest@^5.1.2`

Add `"test": "vitest run"` to the scripts in `package.json`.

- [ ] **Step 2: Create Vitest config**

Create `vitest.config.ts` with `defineConfig` from `vitest/config`, `test.environment: "jsdom"`, `test.include: ["src/**/*.test.{ts,tsx}"]`, and alias `@` to `./src`. Keep the Vite app config untouched.

- [ ] **Step 3: Write failing helper tests**

Create `src/lib/note-content.test.ts` covering:

```ts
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
```

- [ ] **Step 4: Run tests and confirm they fail**

Run: `pnpm exec vitest run src/lib/note-content.test.ts`

Expected: FAIL because `src/lib/note-content.ts` does not exist.

- [ ] **Step 5: Implement helpers in `src/lib/note-content.ts`**

Export the three functions with these behaviors:

- `sanitizeNoteHtml` uses `DOMPurify.sanitize` with `ALLOWED_TAGS` containing exactly `p`, `h1`, `h2`, `h3`, `strong`, `em`, `u`, `s`, `code`, `pre`, `blockquote`, `ul`, `ol`, `li`, `hr`, `br`, `a`, and `ALLOWED_ATTR` containing `href`, `target`, `rel`. Return `""` when `typeof window === "undefined"`.
- `isNoteEmpty` removes `&nbsp;` entities and tags, treating an `hr` element as content, then checks whether any text remains after trimming.
- `normalizeLinkUrl` trims input, returns `null` for empty input, preserves `http:`, `https:`, and `mailto:` URLs, prepends `https://` when no scheme is present, and returns `null` for all other schemes.

- [ ] **Step 6: Run tests and confirm they pass**

Run: `pnpm exec vitest run src/lib/note-content.test.ts`

Expected: all helper tests pass.

- [ ] **Step 7: Commit**

```bash
git add package.json pnpm-lock.yaml vitest.config.ts src/lib/note-content.ts src/lib/note-content.test.ts
git commit -m "Add rich text content helpers"
```

---

### Task 2: Render sanitized HTML in note cards

**Files:**
- Modify: `src/components/note.tsx`
- Test: `src/components/note.test.tsx`

**Interfaces:**
- Consumes: `sanitizeNoteHtml`, `isNoteEmpty` from `@/lib/note-content`
- Produces: `NoteCard` behavior: renders sanitized HTML preview, or the existing empty state when `isNoteEmpty(note.content)` is true

- [ ] **Step 1: Write failing note card tests**

Create `src/components/note.test.tsx`:

```tsx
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
```

- [ ] **Step 2: Run tests and confirm they fail**

Run: `pnpm exec vitest run src/components/note.test.tsx`

Expected: FAIL because the card still renders Markdown and treats `<p><br></p>` as non-empty.

- [ ] **Step 3: Update `NoteCard`**

Replace the `MarkdownPreview` import and usage with `sanitizeNoteHtml` and `isNoteEmpty`. Keep the existing card layout, seen/updated time, delete button, tape decorations, and empty state copy. Render sanitized HTML in a wrapper with `prose prose-sm max-w-none overflow-hidden` classes. Remove the old `MarkdownPreview` import.

- [ ] **Step 4: Run tests and confirm they pass**

Run: `pnpm exec vitest run src/components/note.test.tsx`

Expected: both note card tests pass.

- [ ] **Step 5: Commit**

```bash
git add src/components/note.tsx src/components/note.test.tsx
git commit -m "Render sanitized HTML in note cards"
```

---

### Task 3: Add TipTap editor and formatting toolbar

**Files:**
- Modify: `package.json`, `pnpm-lock.yaml`
- Create: `src/components/note-editor.tsx`
- Create: `src/components/note-editor-toolbar.tsx`
- Modify: `src/styles.css`

**Interfaces:**
- Consumes: `normalizeLinkUrl` from `@/lib/note-content`
- Produces: `NoteEditor` component with props:
  ```ts
  type NoteEditorProps = {
    content: string;
    editable: boolean;
    onChange: (html: string) => void;
  };
  ```
- Produces: `NoteEditorToolbar` component with props `{ editor: Editor }`

- [ ] **Step 1: Install TipTap dependencies**

Run: `pnpm add @tiptap/react@^3.35.4 @tiptap/core@^3.35.4 @tiptap/pm@^3.35.4 @tiptap/starter-kit@^3.35.4 @tiptap/extension-placeholder@^3.35.4`

- [ ] **Step 2: Create `NoteEditor`**

Implement `src/components/note-editor.tsx` with `useEditor`:

- Configure `StarterKit` with heading levels `[1, 2, 3]`, link options `openOnClick: false`, `autolink: true`, `defaultProtocol: "https"`, and `HTMLAttributes: { target: "_blank", rel: "noopener noreferrer nofollow" }`.
- Configure `Placeholder` with `"Start writing your note..."`.
- Use `immediatelyRender: false`.
- On `onUpdate`, store `editor.getHTML()` in a ref marking the last emitted value, then call `onChange(html)`.
- Sync the `content` prop when it changes externally: if it differs from the last emitted value and from `editor.getHTML()`, call `editor.commands.setContent(content || "<p></p>", { emitUpdate: false })`.
- Sync `editable` with `editor.setEditable(editable)`.
- Render a rounded toolbar area and `EditorContent` inside a `note-editor` wrapper. When `editor` is null during SSR/first paint, render the empty editor container without crashing.
- Do not render a preview toggle or raw HTML view.

- [ ] **Step 3: Create `NoteEditorToolbar`**

Implement `src/components/note-editor-toolbar.tsx` using `useEditorState` from `@tiptap/react` so active states update on selection changes. Use `lucide-react` icons with `aria-label`, `aria-pressed` for toggles, and disabled states where commands are unavailable.

Toolbar controls:
- Undo / redo
- Block type dropdown: Paragraph, Heading 1, Heading 2, Heading 3
- Bold, italic, underline, strikethrough, inline code
- Bullet list, ordered list
- Blockquote, code block, horizontal rule
- Link popover: URL input prefilled from current link, Apply, and Remove when a link is selected

Link Apply must call `normalizeLinkUrl`; show an inline message `Enter a valid http, https, or mailto link.` and keep the popover open when it returns `null`. On success, call `editor.chain().focus().extendMarkRange("link").setLink({ href }).run()` and close the popover. Remove calls `editor.chain().focus().extendMarkRange("link").unsetLink().run()`.

Use existing `Popover`, `PopoverTrigger`, `PopoverContent`, `Input`, and `DropdownMenu` primitives. Keep buttons on `type="button"` and prevent toolbar button mouse-down from stealing the editor selection.

- [ ] **Step 4: Style editor content**

Add scoped `.note-editor` rules in `src/styles.css` for light and dark modes:

- Editor minimum height `500px`, no outline, wrapped text, and readable headings, paragraphs, lists, blockquotes, code blocks, inline code, rules, and links using the cream/ink/amber palette.
- Placeholder visible only when the first paragraph is empty.
- Links clearly styled but not clickable inside the editor.
- Toolbar and editor remain usable on narrow screens with wrapping controls.

- [ ] **Step 5: Verify compilation**

Run:

```bash
pnpm exec biome check --write src/components/note-editor.tsx src/components/note-editor-toolbar.tsx
pnpm exec tsc --noEmit
```

Expected: both commands exit 0.

- [ ] **Step 6: Commit**

```bash
git add package.json pnpm-lock.yaml src/components/note-editor.tsx src/components/note-editor-toolbar.tsx src/styles.css
git commit -m "Add TipTap rich text editor"
```

---

### Task 4: Replace textarea and preview in the note page

**Files:**
- Modify: `src/routes/note.$noteId.tsx`

**Interfaces:**
- Consumes: `NoteEditor` from `@/components/note-editor`
- Produces: note page content handler `(html: string) => void`

- [ ] **Step 1: Update note page imports and state**

- Remove `MarkdownPreview`, `Textarea`, `EyeIcon`, and `EyeOffIcon` imports.
- Remove the `isPreview` state.
- Import `NoteEditor`.
- Change the content handler to accept HTML:
  ```ts
  function handleContentChange(html: string) {
    setNote((prev) => (prev ? { ...prev, content: html } : null));
  }
  ```

- [ ] **Step 2: Remove preview controls and wire `NoteEditor`**

- Remove the Preview/Edit button from the action row. Keep autosave status, encryption toggle, tape color popover, dialogs, error states, and header unchanged.
- Replace the content conditional inside the ruled paper card:
  - Locked: keep the existing encrypted-note lock screen.
  - `isDecrypting`: show a centered `Spinner` with `Decrypting note...` so TipTap never receives ciphertext.
  - Otherwise: render `<NoteEditor key={note?.id} content={note?.content ?? ""} editable={!isLocked} onChange={handleContentChange} />`.

- [ ] **Step 3: Verify compilation and prerender build**

Run:

```bash
pnpm exec biome check --write 'src/routes/note.$noteId.tsx'
pnpm exec tsc --noEmit
pnpm build
```

Expected: all commands exit 0 and prerender includes `/note/$noteId` or the route build completes without browser-global errors.

- [ ] **Step 4: Commit**

```bash
git add 'src/routes/note.$noteId.tsx'
git commit -m "Use rich text editor on note page"
```

---

### Task 5: Remove Markdown renderer and update copy

**Files:**
- Delete: `src/components/markdown-preview.tsx`
- Modify: `src/routes/index.tsx`
- Modify: `package.json`, `pnpm-lock.yaml`

**Interfaces:**
- Consumes: all earlier tasks
- Produces: no remaining Markdown editor/preview references

- [ ] **Step 1: Update landing page copy**

In `src/routes/index.tsx`:

- Replace heading `Markdown on ruled paper.` with `Rich text on ruled paper.`
- Replace description `Write in simple markdown, then preview it on a familiar note card.` with `Style your notes with headings, lists, links, and more on a familiar ruled page.`
- Replace feature bullet `Markdown editor and preview` with `Rich text editor with formatting`

- [ ] **Step 2: Remove old renderer and dependency**

Delete `src/components/markdown-preview.tsx`.

Run `pnpm remove marked`.

Confirm no references remain:

```bash
grep -R "MarkdownPreview\|parseMarkdown\|marked" -n src --exclude=routeTree.gen.ts
```

Expected: no matches (except unrelated prose if any; editor no longer uses Markdown).

- [ ] **Step 3: Run full automated verification**

Run:

```bash
pnpm test
pnpm exec tsc --noEmit
pnpm exec biome check --write src/components/note.tsx src/components/note.test.tsx src/components/note-editor.tsx src/components/note-editor-toolbar.tsx src/lib/note-content.ts src/lib/note-content.test.ts src/routes/index.tsx 'src/routes/note.$noteId.tsx'
pnpm build
```

Expected: all tests pass, typecheck passes, Biome exits 0, build exits 0.

- [ ] **Step 4: Manual verification with `pnpm dev`**

Check:

- Create a new note, apply each toolbar control, and confirm formatting is visible in the editor.
- Wait for autosave, refresh, and confirm content and formatting persist.
- Return to `/notes` and confirm the card shows formatted content, or `No content` for an empty note.
- Paste HTML with a script tag or `javascript:` link and confirm it does not execute in the card.
- Enable encryption, lock by refreshing, unlock with the master password, and confirm the editor opens with decrypted content.
- Disable encryption and confirm content saves as plain HTML.
- Confirm links in the editor do not navigate on click and toolbar controls wrap on a narrow viewport.
- Confirm the landing page no longer claims Markdown.

- [ ] **Step 5: Commit**

```bash
git add src/routes/index.tsx src/components/note.tsx src/components/note-editor.tsx src/components/note-editor-toolbar.tsx src/lib/note-content.ts src/styles.css 'src/routes/note.$noteId.tsx' package.json pnpm-lock.yaml
git rm src/components/markdown-preview.tsx
git commit -m "Replace Markdown editor with rich text editor"
```
