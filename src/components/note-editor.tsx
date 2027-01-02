import Placeholder from "@tiptap/extension-placeholder";
import { EditorContent, useEditor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { useEffect, useRef } from "react";
import { NoteEditorToolbar } from "./note-editor-toolbar";

type NoteEditorProps = {
  content: string;
  editable: boolean;
  onChange: (html: string) => void;
};

const extensions = [
  StarterKit.configure({
    heading: { levels: [1, 2, 3] },
    link: {
      openOnClick: false,
      autolink: true,
      defaultProtocol: "https",
      HTMLAttributes: {
        target: "_blank",
        rel: "noopener noreferrer nofollow",
      },
    },
  }),
  Placeholder.configure({
    placeholder: "Start writing your note...",
  }),
];

export function NoteEditor({ content, editable, onChange }: NoteEditorProps) {
  const lastEmittedRef = useRef(content);
  const onChangeRef = useRef(onChange);

  useEffect(() => {
    onChangeRef.current = onChange;
  }, [onChange]);

  const editor = useEditor({
    immediatelyRender: false,
    editable,
    extensions,
    content: content || "<p></p>",
    onUpdate: ({ editor }) => {
      const html = editor.getHTML();
      lastEmittedRef.current = html;
      onChangeRef.current(html);
    },
  });

  useEffect(() => {
    if (!editor) return;
    editor.setEditable(editable);
  }, [editor, editable]);

  useEffect(() => {
    if (!editor) return;
    if (content === lastEmittedRef.current) return;
    lastEmittedRef.current = content;
    if (editor.getHTML() !== content) {
      editor.commands.setContent(content || "<p></p>", { emitUpdate: false });
    }
  }, [editor, content]);

  return (
    <div className="note-editor">
      {editor ? (
        <NoteEditorToolbar editor={editor} />
      ) : (
        <div className="note-editor-toolbar-placeholder" />
      )}
      <EditorContent editor={editor} />
    </div>
  );
}
