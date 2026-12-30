'use client'

import { Input } from '@mantine/core'
import { Link, RichTextEditor } from '@mantine/tiptap'
import { Markdown } from '@tiptap/markdown'
import Placeholder from '@tiptap/extension-placeholder'
import { useEditor } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import { useId, type RefObject } from 'react'
import type { Editor } from '@tiptap/react'
import styles from './recipe-editor.module.css'

export function RecipeDescriptionEditor({
  value,
  onChange,
  error,
  editorRef,
  portal
}: {
  value: string
  onChange: (value: string) => void
  error?: string
  editorRef: RefObject<Editor | null>
  portal: HTMLDivElement | null
}) {
  const id = useId()
  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit.configure({ link: false }),
      Link,
      Markdown,
      Placeholder.configure({ placeholder: 'Опишите процесс приготовления...' })
    ],
    content: value,
    contentType: 'markdown',
    editorProps: {
      attributes: {
        'aria-labelledby': id,
        role: 'textbox',
        'aria-multiline': 'true',
        'aria-required': 'true'
      }
    },
    onUpdate: ({ editor }) => onChange(editor.getMarkdown())
  })
  editorRef.current = editor

  return (
    <Input.Wrapper label="Описание" labelProps={{ id, component: 'div' }} required error={error}>
      <RichTextEditor editor={editor} className={styles['description-editor']}>
        <RichTextEditor.Toolbar>
          <RichTextEditor.ControlsGroup>
            <RichTextEditor.H1 aria-label="Заголовок 1" />
            <RichTextEditor.H2 aria-label="Заголовок 2" />
            <RichTextEditor.H3 aria-label="Заголовок 3" />
            <RichTextEditor.H4 aria-label="Заголовок 4" />
          </RichTextEditor.ControlsGroup>
          <RichTextEditor.ControlsGroup>
            <RichTextEditor.Bold aria-label="Жирный" />
            <RichTextEditor.Italic aria-label="Курсив" />
            <RichTextEditor.Underline aria-label="Подчёркнутый" />
            <RichTextEditor.Strikethrough aria-label="Зачёркнутый" />
            <RichTextEditor.Code aria-label="Код" />
          </RichTextEditor.ControlsGroup>
          <RichTextEditor.ControlsGroup>
            <RichTextEditor.BulletList aria-label="Маркированный список" />
            <RichTextEditor.OrderedList aria-label="Нумерованный список" />
            <RichTextEditor.Blockquote aria-label="Цитата" />
            <RichTextEditor.Link
              aria-label="Ссылка"
              popoverProps={{
                withinPortal: Boolean(portal),
                portalProps: portal ? { target: portal } : undefined,
                zIndex: 5
              }}
            />
          </RichTextEditor.ControlsGroup>
        </RichTextEditor.Toolbar>
        <RichTextEditor.Content />
      </RichTextEditor>
    </Input.Wrapper>
  )
}
