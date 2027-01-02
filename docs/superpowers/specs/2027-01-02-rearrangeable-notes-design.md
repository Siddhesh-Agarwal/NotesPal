# Rearrangeable Notes Design

## Intent

Let signed-in users drag notes into their preferred order on the notes page, with that order saved in the database per user and restored on every device.

## Approaches considered

1. **Ordered responsive grid (chosen):** notes render left-to-right in a responsive grid. Dragging a card changes its grid position; the new order is persisted as a numeric position per note. Simple data model, works on desktop and mobile, reflows cleanly at every breakpoint.
2. **Freeform canvas:** save x/y coordinates per note and allow placement anywhere. More expressive, but breaks responsive layouts, is awkward on mobile, and adds much more drag and collision complexity.
3. **Native HTML5 drag and drop:** no new dependency, but poor touch support and no keyboard drag path. Rejected.

## Design

### Data

- Add `position integer not null default 0` to `notes` in `src/db/schema.ts`.
- Add a new migration that creates the column and backfills existing notes per user, ordered by `created_at` then `id`.
- Update `getUserNotesStatement` to sort by `position ASC, created_at ASC, id ASC`.
- Update `createNoteFn` to assign the next position (`max(position) + 1`) for the user.
- Add `position` to the `Note` type.
- Reordering updates only `position` so note `updated_at` timestamps are not changed.

### Server

- Add `reorderNotesFn` (POST) behind the existing auth and subscription middleware.
- Validate `noteIds` as a unique non-empty string array.
- Verify the submitted IDs match the user's current notes. If notes changed elsewhere, throw a clear error so the client can refetch.
- Persist positions as `0..n-1` in one batch/transaction and return success.

### UI

- Replace the CSS multi-column masonry on `/notes` with a responsive CSS Grid (1 column mobile, 2 at `sm`, 3 at `lg`, 4 at `xl`) so visual order is unambiguous.
- Add `@dnd-kit/core`, `@dnd-kit/sortable`, and `@dnd-kit/utilities`.
- Wrap note cards in sortable items using:
  - `PointerSensor` with an 8px activation distance so normal clicks still open notes.
  - `TouchSensor` with a short delay and tolerance so scrolling still works.
  - `KeyboardSensor` with sortable keyboard coordinates for keyboard reordering.
- On drag end, update the local ordered list immediately, then call `reorderNotesFn`.
- While the save is in flight, block further drags and show a subtle saving indicator.
- On success, keep the new order. On failure, restore the previous order, show an error toast, and refetch notes.
- Update `NoteCard` to fill its grid cell height, make its tilt deterministic based on the note ID instead of random per render, and show a lifted/dragging state while moving. Keep click-to-open and delete behavior.
- Keep the empty, loading, error, and trial states unchanged.

## Non-goals

- Freeform x/y positioning.
- Cross-user or global ordering.
- Separate order per device or viewport.

## Verification

- Generate and inspect the new migration, run `pnpm db:check`.
- Run `tsc --noEmit`, Biome, and `pnpm build`.
- Manually verify mouse drag, touch-style drag/scroll behavior, keyboard drag, persistence after refresh, new note placement at the end, and rollback when saving fails.
