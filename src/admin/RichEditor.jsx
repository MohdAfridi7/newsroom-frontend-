import { useState } from 'react';
import { useEditor, EditorContent } from '@tiptap/react';
import { Node, mergeAttributes } from '@tiptap/core';
import StarterKit from '@tiptap/starter-kit';
import { Table, TableRow, TableCell, TableHeader } from '@tiptap/extension-table';
import Youtube from '@tiptap/extension-youtube';
import Placeholder from '@tiptap/extension-placeholder';
import { Bold, Italic, Underline as U, Strikethrough, List, ListOrdered, Quote, Link2, Image as ImageIcon, Table as TableIcon, Video as YtIcon, Minus, Undo2, Redo2 } from 'lucide-react';
import { MediaPicker } from './ui.jsx';

// Image with caption: <figure><img><figcaption/></figure>
const CaptionImage = Node.create({
  name: 'captionImage', group: 'block', atom: true, draggable: true,
  addAttributes() { return { src: { default: null }, alt: { default: '' }, caption: { default: '' } }; },
  parseHTML() { return [{ tag: 'figure', getAttrs: (el) => { const img = el.querySelector('img'); return img ? { src: img.getAttribute('src'), alt: img.getAttribute('alt') || '', caption: el.querySelector('figcaption')?.textContent || '' } : false; } }, { tag: 'img[src]', getAttrs: (el) => ({ src: el.getAttribute('src'), alt: el.getAttribute('alt') || '', caption: '' }) }]; },
  renderHTML({ node }) { const { src, alt, caption } = node.attrs; return ['figure', {}, ['img', mergeAttributes({ src, alt, loading: 'lazy' })], ...(caption ? [['figcaption', {}, caption]] : [])]; },
});
const B = ({ on, active, label, children, disabled }) => <button type="button" disabled={disabled} onMouseDown={(e) => e.preventDefault()} onClick={on} aria-label={label} title={label} aria-pressed={!!active} className={`p-1.5 rounded hover:bg-slate-200 disabled:opacity-30 ${active ? 'bg-slate-200 text-navy' : ''}`}>{children}</button>;

export default function RichEditor({ value, onChange, placeholder = 'Start writing…', lang = 'en' }) {
  const [pick, setPick] = useState(false);
  const editor = useEditor({
    extensions: [StarterKit.configure({ heading: { levels: [1, 2, 3] }, link: { openOnClick: false, autolink: true } }), CaptionImage, Table.configure({ resizable: false }), TableRow, TableHeader, TableCell, Youtube.configure({ nocookie: true, width: 640, height: 360 }), Placeholder.configure({ placeholder })],
    content: value || '', onUpdate: ({ editor: e }) => onChange(e.isEmpty ? '' : e.getHTML()),
    editorProps: { attributes: { class: `prose max-w-none min-h-[320px] p-4 focus:outline-none ${lang === 'hi' ? 'font-serif' : ''}`, 'aria-label': 'Article content' } },
  });
  if (!editor) return null;
  const c = () => editor.chain().focus();
  const link = () => { const prev = editor.getAttributes('link').href; const url = window.prompt('Link URL (empty to remove)', prev || 'https://'); if (url === null) return; if (!url) c().unsetLink().run(); else c().extendMarkRange('link').setLink({ href: url }).run(); };
  const yt = () => { const url = window.prompt('YouTube URL'); if (url) c().setYoutubeVideo({ src: url }).run(); };
  const heading = (e) => { const v = e.target.value; if (v === 'p') c().setParagraph().run(); else c().toggleHeading({ level: +v }).run(); };
  const cur = editor.isActive('heading', { level: 1 }) ? '1' : editor.isActive('heading', { level: 2 }) ? '2' : editor.isActive('heading', { level: 3 }) ? '3' : 'p';
  return (
    <div className="border border-slate-300 rounded bg-white">
      <div className="flex flex-wrap items-center gap-0.5 border-b bg-slate-50 p-1.5 sticky top-0 z-10" role="toolbar" aria-label="Formatting">
        <B label="Undo" on={() => c().undo().run()} disabled={!editor.can().undo()}><Undo2 size={16} /></B><B label="Redo" on={() => c().redo().run()} disabled={!editor.can().redo()}><Redo2 size={16} /></B>
        <select aria-label="Block type" value={cur} onChange={heading} className="text-sm border rounded px-1 py-1 mx-1"><option value="p">Paragraph</option><option value="1">Heading 1</option><option value="2">Heading 2</option><option value="3">Heading 3</option></select>
        <B label="Bold" active={editor.isActive('bold')} on={() => c().toggleBold().run()}><Bold size={16} /></B><B label="Italic" active={editor.isActive('italic')} on={() => c().toggleItalic().run()}><Italic size={16} /></B>
        <B label="Underline" active={editor.isActive('underline')} on={() => c().toggleUnderline().run()}><U size={16} /></B><B label="Strikethrough" active={editor.isActive('strike')} on={() => c().toggleStrike().run()}><Strikethrough size={16} /></B>
        <B label="Bulleted list" active={editor.isActive('bulletList')} on={() => c().toggleBulletList().run()}><List size={16} /></B><B label="Numbered list" active={editor.isActive('orderedList')} on={() => c().toggleOrderedList().run()}><ListOrdered size={16} /></B>
        <B label="Blockquote" active={editor.isActive('blockquote')} on={() => c().toggleBlockquote().run()}><Quote size={16} /></B><B label="Link" active={editor.isActive('link')} on={link}><Link2 size={16} /></B>
        <B label="Insert image" on={() => setPick(true)}><ImageIcon size={16} /></B><B label="Insert table" on={() => c().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run()}><TableIcon size={16} /></B>
        <B label="Embed YouTube video" on={yt}><YtIcon size={16} /></B><B label="Horizontal rule" on={() => c().setHorizontalRule().run()}><Minus size={16} /></B>
      </div>
      <EditorContent editor={editor} />
      {pick && <MediaPicker usage="inline" onClose={() => setPick(false)} onSelect={(m) => { const caption = window.prompt('Image caption (optional)', m.caption?.[lang] || '') || ''; c().insertContent({ type: 'captionImage', attrs: { src: m.urls.lg, alt: m.alt?.[lang] || m.alt?.en || '', caption } }).run(); setPick(false); }} />}
    </div>
  );
}
