# Rich Text Editor Design

## Intent

Replace the Markdown textarea and separate preview with a WYSIWYG rich text editor on the note page. The editor should feel like writing directly on the ruled note paper while keeping autosave, encryption, and tape color behavior intact.

## Approaches considered

1. **TipTap with Markdown storage:** keeps Markdown as the stored format and loads/saves through `@tiptap/markdown`. Preserves existing notes and card previews without migration, but limits formatting to Markdown constructs and adds parse/serialize normalization on every load and save.
2. **TipTap with HTML storage (chosen):** uses TipTap's native HTML input/output and stores the editor HTML in the existing `notes.content` text column. Gives full rich text control, needs no schema migration, and works with encryption because content remains a string. Old Markdown notes are not migrated because there are no production users.
3. **Milkdown:** Markdown-native WYSIWYG editor, but heavier React setup, theming, and plugin work than needed.

## Design

### Storage

- `notes.content` stores TipTap HTML. No database or type changes.
- Empty notes may be `""` or an empty TipTap document such as `<p></p>` or `<p><br></p>`.
- Existing Markdown notes are not migrated.

### Editor

- Use `@tiptap/react` with `@tiptap/starter-kit`, `@tiptap/extension-placeholder`, `@tiptap/core`, and `@tiptap/pm`.
- Supported formatting: headings 1 to 3, bold, italic, underline, strikethrough, inline code, bullet and ordered lists, blockquote, code block, horizontal rule, and links. Set `Link` to `openOnClick: false`, `autolink: true`, and safe external attributes `target="_blank"` plus `rel="noopener noreferrer nofollow"`.
- Render a themed formatting toolbar inside the note page: undo/redo, block type dropdown, mark buttons, list buttons, blockquote, code block, horizontal rule, and a link popover. Toolbar buttons expose labels and pressed states.
- Link input accepts `http`, `https`, or `mailto` URLs. Bare domains get `https://`; other schemes are rejected.
- Remove the separate Preview/Edit toggle and Markdown preview from the note page.
- Keep the ruled-paper card, tape accents, encryption button, tape color picker, save status, and error states.
- Use `immediatelyRender: false` for SSR compatibility and sync external content updates with `setContent(..., { emitUpdate: false })` so loading or decrypting does not create an update loop.
- Show a loading state instead of mounting the editor while an encrypted note is being decrypted.

### Saving and encryption

- The editor's `onUpdate` updates `note.content` with HTML.
- Existing debounced autosave and client-side encryption continue to encrypt/decrypt the HTML string unchanged.
- Enabling or disabling encryption does not alter editor content.

### Note cards

- Render sanitized editor HTML in note cards instead of Markdown.
- Sanitize with DOMPurify using an allowlist matching editor output. Strip scripts, event handlers, inline styles, and unsafe URLs.
- Sanitizer runs only in the browser; SSR returns an empty string because notes only load after client-side auth.
- Treat empty HTML documents as "No content".
- Remove `marked` and the old Markdown preview component once nothing references them.

### Copy and styling

- Style editor content in the existing cream, ink, and amber theme for light and dark modes.
- Update landing page copy that still describes Markdown editing and preview.

## Non-goals

- Migrating old Markdown notes.
- Images, file uploads, tables, colored text, or collaborative editing.
- Server-side HTML rewriting or storage format changes.

## Verification

- Unit tests for sanitization, empty-content detection, link normalization, and note card rendering.
- Run `pnpm test`, `pnpm exec tsc --noEmit`, Biome on changed files, and `pnpm build`.
- Manually verify formatting, typing and autosave, persistence after refresh, card previews, encryption lock/unlock/toggle, toolbar responsiveness, and safe link behavior.
