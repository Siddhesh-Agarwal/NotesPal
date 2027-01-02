import type { Editor } from "@tiptap/react";
import { useEditorState } from "@tiptap/react";
import {
  BoldIcon,
  ChevronDownIcon,
  CodeIcon,
  Heading1Icon,
  Heading2Icon,
  Heading3Icon,
  ItalicIcon,
  Link2Icon,
  ListIcon,
  ListOrderedIcon,
  MinusIcon,
  PilcrowIcon,
  QuoteIcon,
  Redo2Icon,
  SquareCodeIcon,
  StrikethroughIcon,
  UnderlineIcon,
  Undo2Icon,
  UnlinkIcon,
} from "lucide-react";
import { type ReactNode, useEffect, useRef, useState } from "react";
import { normalizeLinkUrl } from "@/lib/note-content";
import { cn } from "@/lib/utils";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "./ui/dropdown-menu";
import { Input } from "./ui/input";
import { Popover, PopoverContent, PopoverTrigger } from "./ui/popover";

type NoteEditorToolbarProps = {
  editor: Editor;
};

type BlockType = 0 | 1 | 2 | 3;

const blockOptions = [
  { level: 0, label: "Paragraph", Icon: PilcrowIcon },
  { level: 1, label: "Heading 1", Icon: Heading1Icon },
  { level: 2, label: "Heading 2", Icon: Heading2Icon },
  { level: 3, label: "Heading 3", Icon: Heading3Icon },
] as const;

const toolbarButtonClass =
  "inline-flex size-9 shrink-0 items-center justify-center rounded-lg border border-transparent text-[#5e5240] transition-colors hover:bg-[#f3e7ca] hover:text-[#2f2a22] disabled:pointer-events-none disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c4931a]";

const activeToolbarButtonClass = "border-[#d9c8a6] bg-[#f3e7ca] text-[#2f2a22]";

const popoverClass =
  "w-72 rounded-xl border border-[#e0d1b0] bg-[#fffdf7] p-3 shadow-[0_18px_40px_rgba(78,58,20,0.16)] dark:border-[#3a3124] dark:bg-[#201c15]";

const menuContentClass =
  "rounded-xl border border-[#e0d1b0] bg-[#fffdf7] p-1.5 text-[#2f2a22] shadow-[0_18px_40px_rgba(78,58,20,0.16)] dark:border-[#3a3124] dark:bg-[#201c15] dark:text-[#f6ecd6]";

const menuItemClass =
  "cursor-pointer gap-2 rounded-lg px-2.5 py-2 text-sm focus:bg-[#f3e7ca] focus:text-[#2f2a22] dark:focus:bg-[#2a241b] dark:focus:text-[#f6ecd6]";

function ToolbarButton({
  label,
  active,
  disabled,
  onClick,
  children,
}: {
  label: string;
  active?: boolean;
  disabled?: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      aria-pressed={active}
      disabled={disabled}
      onMouseDown={(event) => event.preventDefault()}
      onClick={onClick}
      className={cn(toolbarButtonClass, active && activeToolbarButtonClass)}
    >
      {children}
    </button>
  );
}

function ToolbarDivider() {
  return (
    <span
      aria-hidden="true"
      className="mx-0.5 h-6 w-px shrink-0 bg-[#e6d7b8]"
    />
  );
}

export function NoteEditorToolbar({ editor }: NoteEditorToolbarProps) {
  const [linkOpen, setLinkOpen] = useState(false);
  const [linkValue, setLinkValue] = useState("");
  const [linkError, setLinkError] = useState<string | null>(null);
  const focusEditorOnPopoverCloseRef = useRef(false);

  const state = useEditorState({
    editor,
    selector: ({ editor }) => ({
      isBold: editor.isActive("bold"),
      isItalic: editor.isActive("italic"),
      isUnderline: editor.isActive("underline"),
      isStrike: editor.isActive("strike"),
      isCode: editor.isActive("code"),
      isBulletList: editor.isActive("bulletList"),
      isOrderedList: editor.isActive("orderedList"),
      isBlockquote: editor.isActive("blockquote"),
      isCodeBlock: editor.isActive("codeBlock"),
      isLink: editor.isActive("link"),
      blockType: (editor.isActive("heading", { level: 1 })
        ? 1
        : editor.isActive("heading", { level: 2 })
          ? 2
          : editor.isActive("heading", { level: 3 })
            ? 3
            : 0) as BlockType,
      linkHref: (editor.getAttributes("link").href as string | undefined) ?? "",
      canUndo: editor.can().undo(),
      canRedo: editor.can().redo(),
    }),
  });

  useEffect(() => {
    if (!linkOpen) return;
    setLinkValue(state.linkHref);
    setLinkError(null);
  }, [linkOpen, state.linkHref]);

  const currentBlock =
    blockOptions.find((option) => option.level === state.blockType) ??
    blockOptions[0];
  const CurrentBlockIcon = currentBlock.Icon;

  function handleApplyLink() {
    const href = normalizeLinkUrl(linkValue);
    if (!href) {
      setLinkError("Enter a valid http, https, or mailto link.");
      return;
    }
    editor.chain().focus().extendMarkRange("link").setLink({ href }).run();
    focusEditorOnPopoverCloseRef.current = true;
    setLinkOpen(false);
  }

  function handleRemoveLink() {
    editor.chain().focus().extendMarkRange("link").unsetLink().run();
    focusEditorOnPopoverCloseRef.current = true;
    setLinkOpen(false);
  }

  return (
    <div
      role="toolbar"
      aria-label="Formatting"
      className="flex flex-wrap items-center gap-0.5 border-b border-[#e6d7b8] pb-3"
    >
      <ToolbarButton
        label="Undo"
        disabled={!state.canUndo}
        onClick={() => editor.chain().focus().undo().run()}
      >
        <Undo2Icon aria-hidden="true" className="size-4" />
      </ToolbarButton>
      <ToolbarButton
        label="Redo"
        disabled={!state.canRedo}
        onClick={() => editor.chain().focus().redo().run()}
      >
        <Redo2Icon aria-hidden="true" className="size-4" />
      </ToolbarButton>

      <ToolbarDivider />

      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button
            type="button"
            aria-label={`Block type: ${currentBlock.label}`}
            title="Block type"
            className={cn(
              toolbarButtonClass,
              "w-auto gap-1.5 px-2.5 text-sm font-medium",
            )}
          >
            <CurrentBlockIcon aria-hidden="true" className="size-4" />
            <span className="hidden sm:inline">{currentBlock.label}</span>
            <ChevronDownIcon aria-hidden="true" className="size-3.5" />
          </button>
        </DropdownMenuTrigger>
        <DropdownMenuContent
          align="start"
          className={menuContentClass}
          onCloseAutoFocus={(event) => {
            event.preventDefault();
            editor.commands.focus();
          }}
        >
          {blockOptions.map((option) => {
            const Icon = option.Icon;
            return (
              <DropdownMenuItem
                key={option.level}
                className={menuItemClass}
                onSelect={() => {
                  if (option.level === 0) {
                    editor.chain().focus().setParagraph().run();
                  } else {
                    editor
                      .chain()
                      .focus()
                      .toggleHeading({ level: option.level })
                      .run();
                  }
                }}
              >
                <Icon aria-hidden="true" className="size-4" />
                <span>{option.label}</span>
              </DropdownMenuItem>
            );
          })}
        </DropdownMenuContent>
      </DropdownMenu>

      <ToolbarDivider />

      <ToolbarButton
        label="Bold"
        active={state.isBold}
        onClick={() => editor.chain().focus().toggleBold().run()}
      >
        <BoldIcon aria-hidden="true" className="size-4" />
      </ToolbarButton>
      <ToolbarButton
        label="Italic"
        active={state.isItalic}
        onClick={() => editor.chain().focus().toggleItalic().run()}
      >
        <ItalicIcon aria-hidden="true" className="size-4" />
      </ToolbarButton>
      <ToolbarButton
        label="Underline"
        active={state.isUnderline}
        onClick={() => editor.chain().focus().toggleUnderline().run()}
      >
        <UnderlineIcon aria-hidden="true" className="size-4" />
      </ToolbarButton>
      <ToolbarButton
        label="Strikethrough"
        active={state.isStrike}
        onClick={() => editor.chain().focus().toggleStrike().run()}
      >
        <StrikethroughIcon aria-hidden="true" className="size-4" />
      </ToolbarButton>
      <ToolbarButton
        label="Inline code"
        active={state.isCode}
        onClick={() => editor.chain().focus().toggleCode().run()}
      >
        <CodeIcon aria-hidden="true" className="size-4" />
      </ToolbarButton>

      <ToolbarDivider />

      <ToolbarButton
        label="Bullet list"
        active={state.isBulletList}
        onClick={() => editor.chain().focus().toggleBulletList().run()}
      >
        <ListIcon aria-hidden="true" className="size-4" />
      </ToolbarButton>
      <ToolbarButton
        label="Ordered list"
        active={state.isOrderedList}
        onClick={() => editor.chain().focus().toggleOrderedList().run()}
      >
        <ListOrderedIcon aria-hidden="true" className="size-4" />
      </ToolbarButton>
      <ToolbarButton
        label="Blockquote"
        active={state.isBlockquote}
        onClick={() => editor.chain().focus().toggleBlockquote().run()}
      >
        <QuoteIcon aria-hidden="true" className="size-4" />
      </ToolbarButton>
      <ToolbarButton
        label="Code block"
        active={state.isCodeBlock}
        onClick={() => editor.chain().focus().toggleCodeBlock().run()}
      >
        <SquareCodeIcon aria-hidden="true" className="size-4" />
      </ToolbarButton>
      <ToolbarButton
        label="Horizontal rule"
        onClick={() => editor.chain().focus().setHorizontalRule().run()}
      >
        <MinusIcon aria-hidden="true" className="size-4" />
      </ToolbarButton>

      <ToolbarDivider />

      <Popover open={linkOpen} onOpenChange={setLinkOpen}>
        <PopoverTrigger asChild>
          <button
            type="button"
            aria-label="Add or edit link"
            title="Add or edit link"
            aria-pressed={state.isLink}
            className={cn(
              toolbarButtonClass,
              state.isLink && activeToolbarButtonClass,
            )}
          >
            <Link2Icon aria-hidden="true" className="size-4" />
          </button>
        </PopoverTrigger>
        <PopoverContent
          align="end"
          className={popoverClass}
          onCloseAutoFocus={(event) => {
            if (!focusEditorOnPopoverCloseRef.current) return;
            focusEditorOnPopoverCloseRef.current = false;
            event.preventDefault();
            editor.commands.focus();
          }}
        >
          <form
            className="space-y-3"
            onSubmit={(event) => {
              event.preventDefault();
              handleApplyLink();
            }}
          >
            <div className="space-y-1.5">
              <label
                htmlFor="note-link-url"
                className="text-sm font-medium text-[#2f2a22] dark:text-[#f6ecd6]"
              >
                Link URL
              </label>
              <Input
                id="note-link-url"
                value={linkValue}
                onChange={(event) => {
                  setLinkValue(event.target.value);
                  setLinkError(null);
                }}
                placeholder="https://example.com"
                className="h-10 rounded-xl border-[#d9c8a6] bg-white text-[#2f2a22] placeholder:text-[#9a8a70] focus-visible:border-[#b88615] focus-visible:ring-[#f2c14e]/40 dark:border-[#4a3f2d] dark:bg-[#17140f] dark:text-[#f6ecd6]"
                autoFocus
              />
              {linkError && (
                <p
                  role="alert"
                  className="text-xs text-[#b42318] dark:text-[#fca5a5]"
                >
                  {linkError}
                </p>
              )}
            </div>
            <div className="flex items-center gap-2">
              <button
                type="submit"
                className="inline-flex h-9 flex-1 items-center justify-center rounded-xl bg-[#2f2a22] px-3 text-sm font-semibold text-[#fff8e7] transition-colors hover:bg-[#3d362c] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c4931a] dark:bg-[#f2c14e] dark:text-[#231f18] dark:hover:bg-[#f7ce6a] dark:focus-visible:ring-[#f2c14e]"
              >
                Apply
              </button>
              {state.isLink && (
                <button
                  type="button"
                  onClick={handleRemoveLink}
                  className="inline-flex h-9 items-center justify-center gap-1.5 rounded-xl border border-[#d9c8a6] bg-[#fffdf7] px-3 text-sm font-medium text-[#2f2a22] transition-colors hover:bg-[#f7efd8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c4931a] dark:border-[#3a3124] dark:bg-[#201c15] dark:text-[#f6ecd6] dark:hover:bg-[#262017] dark:focus-visible:ring-[#f2c14e]"
                >
                  <UnlinkIcon aria-hidden="true" className="size-4" />
                  Remove
                </button>
              )}
            </div>
          </form>
        </PopoverContent>
      </Popover>
    </div>
  );
}
