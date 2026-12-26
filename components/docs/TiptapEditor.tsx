import { CgpInput, CgpNativeSelect } from '@/shared/cgp/controls';
import { useEffect, useState, type ReactNode } from 'react';
import { EditorContent, useEditor } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Image from '@tiptap/extension-image';
import Placeholder from '@tiptap/extension-placeholder';
import TextAlign from '@tiptap/extension-text-align';
import { TableKit } from '@tiptap/extension-table';
import styles from '@/styles/docs-admin.module.scss';

type Props = {
  content: string;
  onChange: (html: string) => void;
};

export default function TiptapEditor({ content, onChange }: Props) {
  const [linkOpen, setLinkOpen] = useState(false);
  const [linkUrl, setLinkUrl] = useState('');
  const [imageOpen, setImageOpen] = useState(false);
  const [imageUrl, setImageUrl] = useState('');
  const [imageAlt, setImageAlt] = useState('');
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imageUploading, setImageUploading] = useState(false);
  const [imageError, setImageError] = useState('');

  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit.configure({
        heading: { levels: [1, 2, 3, 4, 5, 6] },
      }),
      Image.configure({ allowBase64: false }),
      Placeholder.configure({ placeholder: '开始编写文档内容…' }),
      TextAlign.configure({ types: ['heading', 'paragraph'] }),
      TableKit.configure({ table: { resizable: true } }),
    ],
    content,
    editorProps: {
      attributes: {
        class: styles.tiptapContent,
        spellcheck: 'true',
      },
    },
    onUpdate: ({ editor: current }) => onChange(current.getHTML()),
  });

  useEffect(() => {
    if (editor && editor.getHTML() !== content) {
      editor.commands.setContent(content || '<p></p>', { emitUpdate: false });
    }
  }, [content, editor]);

  if (!editor) return <div className={styles.editorLoading}>加载编辑器…</div>;

  const setLink = () => {
    const url = editor.getAttributes('link').href || '';
    setLinkUrl(url);
    setLinkOpen(true);
  };

  const toolbarButton = (
    label: ReactNode,
    title: string,
    action: () => void,
    active = false,
  ) => (
    <button
      type="button"
      title={title}
      aria-label={title}
      className={active ? styles.toolbarActive : ''}
      onMouseDown={(event) => {
        event.preventDefault();
        action();
      }}
    >
      {label}
    </button>
  );

  return (
    <div className={styles.tiptapShell}>
      <div className={styles.richToolbar}>
        <div className={styles.toolbarGroup}>
          {toolbarButton('↶', '撤销', () =>
            editor.chain().focus().undo().run(),
          )}
          {toolbarButton('↷', '重做', () =>
            editor.chain().focus().redo().run(),
          )}
        </div>
        <div className={styles.toolbarGroup}>
          <CgpNativeSelect
            aria-label="段落样式"
            value={
              editor.isActive('heading', { level: 1 })
                ? 'h1'
                : editor.isActive('heading', { level: 2 })
                ? 'h2'
                : editor.isActive('heading', { level: 3 })
                ? 'h3'
                : editor.isActive('heading', { level: 4 })
                ? 'h4'
                : 'p'
            }
            onChange={(event) => {
              const value = event.target.value;
              if (value === 'p') editor.chain().focus().setParagraph().run();
              else
                editor
                  .chain()
                  .focus()
                  .toggleHeading({
                    level: Number(value.slice(1)) as 1 | 2 | 3 | 4,
                  })
                  .run();
            }}
          >
            <option value="p">正文</option>
            <option value="h1">标题 1</option>
            <option value="h2">标题 2</option>
            <option value="h3">标题 3</option>
            <option value="h4">标题 4</option>
          </CgpNativeSelect>
        </div>
        <div className={styles.toolbarGroup}>
          {toolbarButton(
            <b>B</b>,
            '粗体',
            () => editor.chain().focus().toggleBold().run(),
            editor.isActive('bold'),
          )}
          {toolbarButton(
            <i>I</i>,
            '斜体',
            () => editor.chain().focus().toggleItalic().run(),
            editor.isActive('italic'),
          )}
          {toolbarButton(
            <u>U</u>,
            '下划线',
            () => editor.chain().focus().toggleUnderline().run(),
            editor.isActive('underline'),
          )}
          {toolbarButton(
            <s>S</s>,
            '删除线',
            () => editor.chain().focus().toggleStrike().run(),
            editor.isActive('strike'),
          )}
          {toolbarButton(
            '<>',
            '行内代码',
            () => editor.chain().focus().toggleCode().run(),
            editor.isActive('code'),
          )}
        </div>
        <div className={styles.toolbarGroup}>
          {toolbarButton(
            '• 列表',
            '无序列表',
            () => editor.chain().focus().toggleBulletList().run(),
            editor.isActive('bulletList'),
          )}
          {toolbarButton(
            '1. 列表',
            '有序列表',
            () => editor.chain().focus().toggleOrderedList().run(),
            editor.isActive('orderedList'),
          )}
          {toolbarButton(
            '“”',
            '引用',
            () => editor.chain().focus().toggleBlockquote().run(),
            editor.isActive('blockquote'),
          )}
          {toolbarButton(
            '{ }',
            '代码块',
            () => editor.chain().focus().toggleCodeBlock().run(),
            editor.isActive('codeBlock'),
          )}
        </div>
        <div className={styles.toolbarGroup}>
          {toolbarButton(
            '左',
            '左对齐',
            () => editor.chain().focus().setTextAlign('left').run(),
            editor.isActive({ textAlign: 'left' }),
          )}
          {toolbarButton(
            '中',
            '居中',
            () => editor.chain().focus().setTextAlign('center').run(),
            editor.isActive({ textAlign: 'center' }),
          )}
          {toolbarButton(
            '右',
            '右对齐',
            () => editor.chain().focus().setTextAlign('right').run(),
            editor.isActive({ textAlign: 'right' }),
          )}
        </div>
        <div className={styles.toolbarGroup}>
          {toolbarButton(
            '链接',
            '插入或编辑链接',
            setLink,
            editor.isActive('link'),
          )}
          {toolbarButton('图片', '插入图片', () => setImageOpen(true))}
          {toolbarButton('表格', '插入 3 × 3 表格', () =>
            editor
              .chain()
              .focus()
              .insertTable({ rows: 3, cols: 3, withHeaderRow: true })
              .run(),
          )}
          {editor.isActive('table') &&
            toolbarButton('+行', '在下方添加一行', () =>
              editor.chain().focus().addRowAfter().run(),
            )}
          {editor.isActive('table') &&
            toolbarButton('+列', '在右侧添加一列', () =>
              editor.chain().focus().addColumnAfter().run(),
            )}
          {editor.isActive('table') &&
            toolbarButton('删表', '删除表格', () =>
              editor.chain().focus().deleteTable().run(),
            )}
        </div>
        <div className={styles.toolbarGroup}>
          {toolbarButton('—', '插入分隔线', () =>
            editor.chain().focus().setHorizontalRule().run(),
          )}
          {toolbarButton('清除', '清除格式', () =>
            editor.chain().focus().clearNodes().unsetAllMarks().run(),
          )}
        </div>
      </div>

      <EditorContent editor={editor} />

      {linkOpen && (
        <div
          className={styles.editorPopover}
          role="dialog"
          aria-label="插入链接"
        >
          <strong>插入链接</strong>
          <CgpInput
            autoFocus
            value={linkUrl}
            onChange={(event) => setLinkUrl(event.target.value)}
            placeholder="https://example.com"
          />
          <div>
            {editor.isActive('link') && (
              <button
                type="button"
                onClick={() => {
                  editor.chain().focus().unsetLink().run();
                  setLinkOpen(false);
                }}
              >
                移除链接
              </button>
            )}
            <button type="button" onClick={() => setLinkOpen(false)}>
              取消
            </button>
            <button
              type="button"
              onClick={() => {
                if (linkUrl.trim())
                  editor
                    .chain()
                    .focus()
                    .extendMarkRange('link')
                    .setLink({ href: linkUrl.trim(), target: '_blank' })
                    .run();
                setLinkOpen(false);
              }}
            >
              应用
            </button>
          </div>
        </div>
      )}

      {imageOpen && (
        <div
          className={styles.editorPopover}
          role="dialog"
          aria-label="插入图片"
        >
          <strong>插入图片</strong>
          <label className={styles.imageUploadField}>
            <span>从电脑上传</span>
            <input
              type="file"
              accept="image/jpeg,image/png,image/gif,image/webp"
              onChange={(event) => {
                setImageFile(event.target.files?.[0] || null);
                setImageError('');
              }}
            />
            <small>{imageFile ? imageFile.name : 'JPG、PNG、WebP 或 GIF，最大 10MB'}</small>
          </label>
          <span className={styles.imageOr}>或者使用图片 URL</span>
          <CgpInput
            value={imageUrl}
            onChange={(event) => setImageUrl(event.target.value)}
            placeholder="图片 URL"
          />
          <CgpInput
            value={imageAlt}
            onChange={(event) => setImageAlt(event.target.value)}
            placeholder="图片说明（可选）"
          />
          {imageError && <p className={styles.imageError}>{imageError}</p>}
          <div>
            <button type="button" onClick={() => setImageOpen(false)} disabled={imageUploading}>
              取消
            </button>
            <button
              type="button"
              disabled={imageUploading || (!imageFile && !imageUrl.trim())}
              onClick={async () => {
                setImageError('');
                let source = imageUrl.trim();
                if (imageFile) {
                  if (imageFile.size > 10 * 1024 * 1024) {
                    setImageError('图片不能超过 10MB');
                    return;
                  }
                  setImageUploading(true);
                  try {
                    const body = new FormData();
                    body.append('file', imageFile);
                    const response = await fetch('/api/admin/document-image', {
                      method: 'POST',
                      body,
                    });
                    const payload = await response.json();
                    if (!response.ok || payload.code !== 0)
                      throw new Error(payload.msg || payload.message || '图片上传失败');
                    source = payload.data.url;
                  } catch (error) {
                    setImageError(
                      error instanceof Error ? error.message : '图片上传失败',
                    );
                    setImageUploading(false);
                    return;
                  }
                  setImageUploading(false);
                }
                if (source)
                  editor.chain().focus().setImage({ src: source, alt: imageAlt.trim() }).run();
                setImageOpen(false);
                setImageUrl('');
                setImageAlt('');
                setImageFile(null);
              }}
            >
              {imageUploading ? '上传中…' : imageFile ? '上传并插入' : '插入图片'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
