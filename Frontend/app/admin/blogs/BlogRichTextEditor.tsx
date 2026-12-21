"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { EditorContent, useEditor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Link from "@tiptap/extension-link";
import { toEditorHtml } from "@/app/lib/blogHtml";

type BlogRichTextEditorProps = {
  value: string;
  onChange: (html: string) => void;
  disabled?: boolean;
};

function normalizeUrl(raw: string): string | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  if (/^mailto:/i.test(trimmed)) return trimmed;
  if (trimmed.startsWith("/")) return trimmed;
  return `https://${trimmed}`;
}

export default function BlogRichTextEditor({
  value,
  onChange,
  disabled = false,
}: BlogRichTextEditorProps) {
  const [linkUrl, setLinkUrl] = useState("");
  const [linkOpen, setLinkOpen] = useState(false);
  const lastEmittedHtml = useRef(toEditorHtml(value));

  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit.configure({
        heading: { levels: [2, 3] },
      }),
      Link.configure({
        openOnClick: false,
        autolink: true,
        linkOnPaste: true,
        HTMLAttributes: {
          rel: "noopener noreferrer",
          target: "_blank",
          class: "blog-inline-link",
        },
      }),
    ],
    content: toEditorHtml(value),
    editable: !disabled,
    editorProps: {
      attributes: {
        class:
          "blog-editor-content min-h-[220px] px-4 py-3 text-sm leading-7 text-black outline-none focus:outline-none",
      },
    },
    onUpdate: ({ editor: current }) => {
      const html = current.getHTML();
      lastEmittedHtml.current = html;
      onChange(html);
    },
  });

  // Sync only when parent value changes from outside (not from our own onChange).
  useEffect(() => {
    if (!editor) return;
    if (value === lastEmittedHtml.current) return;
    const next = toEditorHtml(value);
    if (next === editor.getHTML()) {
      lastEmittedHtml.current = next;
      return;
    }
    editor.commands.setContent(next, { emitUpdate: false });
    lastEmittedHtml.current = next;
  }, [editor, value]);

  useEffect(() => {
    if (!editor) return;
    editor.setEditable(!disabled);
  }, [editor, disabled]);

  const openLinkPopover = useCallback(() => {
    if (!editor) return;
    const existing = editor.getAttributes("link").href as string | undefined;
    setLinkUrl(existing || "");
    setLinkOpen(true);
  }, [editor]);

  const applyLink = useCallback(() => {
    if (!editor) return;
    const href = normalizeUrl(linkUrl);
    if (!href) {
      editor.chain().focus().extendMarkRange("link").unsetLink().run();
      setLinkOpen(false);
      return;
    }
    editor.chain().focus().extendMarkRange("link").setLink({ href }).run();
    setLinkOpen(false);
  }, [editor, linkUrl]);

  const removeLink = useCallback(() => {
    if (!editor) return;
    editor.chain().focus().extendMarkRange("link").unsetLink().run();
    setLinkUrl("");
    setLinkOpen(false);
  }, [editor]);

  if (!editor) {
    return (
      <div className="mt-2 min-h-[280px] rounded-xl border border-black/10 bg-[#FAFAFA] px-4 py-3 text-sm text-[#777777]">
        Loading editor…
      </div>
    );
  }

  const btn = (active: boolean) =>
    `rounded-lg px-2.5 py-1.5 text-xs font-bold transition ${
      active
        ? "bg-[#0F9B9B] text-white"
        : "bg-white text-black/70 hover:bg-black/5"
    }`;

  return (
    <div className="mt-2 overflow-hidden rounded-xl border border-black/10 bg-white">
      <div className="flex flex-wrap items-center gap-1 border-b border-black/10 bg-[#FAFAFA] px-2 py-2">
        <button
          type="button"
          className={btn(editor.isActive("bold"))}
          onClick={() => editor.chain().focus().toggleBold().run()}
        >
          Bold
        </button>
        <button
          type="button"
          className={btn(editor.isActive("italic"))}
          onClick={() => editor.chain().focus().toggleItalic().run()}
        >
          Italic
        </button>
        <button
          type="button"
          className={btn(editor.isActive("heading", { level: 2 }))}
          onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
        >
          H2
        </button>
        <button
          type="button"
          className={btn(editor.isActive("heading", { level: 3 }))}
          onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}
        >
          H3
        </button>
        <button
          type="button"
          className={btn(editor.isActive("bulletList"))}
          onClick={() => editor.chain().focus().toggleBulletList().run()}
        >
          List
        </button>
        <button
          type="button"
          className={btn(editor.isActive("orderedList"))}
          onClick={() => editor.chain().focus().toggleOrderedList().run()}
        >
          Numbered
        </button>
        <button
          type="button"
          className={btn(editor.isActive("blockquote"))}
          onClick={() => editor.chain().focus().toggleBlockquote().run()}
        >
          Quote
        </button>
        <button
          type="button"
          className={btn(editor.isActive("link"))}
          onClick={openLinkPopover}
        >
          Link
        </button>
        {editor.isActive("link") ? (
          <button type="button" className={btn(false)} onClick={removeLink}>
            Unlink
          </button>
        ) : null}
      </div>

      {linkOpen ? (
        <div className="flex flex-wrap items-center gap-2 border-b border-black/10 bg-white px-3 py-2">
          <input
            type="url"
            value={linkUrl}
            onChange={(event) => setLinkUrl(event.target.value)}
            placeholder="https://example.com or /india-women-trips/…"
            className="min-w-[220px] flex-1 rounded-lg border border-black/10 px-3 py-2 text-sm outline-none focus:border-[#0F9B9B]"
            onKeyDown={(event) => {
              if (event.key === "Enter") {
                event.preventDefault();
                applyLink();
              }
              if (event.key === "Escape") setLinkOpen(false);
            }}
          />
          <button
            type="button"
            onClick={applyLink}
            className="rounded-full bg-[#0F9B9B] px-3 py-1.5 text-xs font-black text-white hover:bg-[#0d8585]"
          >
            Apply
          </button>
          <button
            type="button"
            onClick={() => setLinkOpen(false)}
            className="rounded-full border border-black/15 px-3 py-1.5 text-xs font-bold text-black/70"
          >
            Cancel
          </button>
        </div>
      ) : null}

      <EditorContent editor={editor} />

      <p className="border-t border-black/5 px-4 py-2 text-xs font-medium text-[#777777]">
        Select a word or phrase, click Link, paste the URL, then Apply.
      </p>
    </div>
  );
}
