<script setup lang="ts">
import type { EditorToolbarItem } from '@nuxt/ui'
import type { EditorOptions } from '@tiptap/vue-3'

const model = defineModel<string>({ default: '' })

const editorProps: EditorOptions['editorProps'] = {
  attributes: { autocapitalize: 'sentences', 'aria-label': 'Описание' },
  handleTextInput(view, from, to, text) {
    const { state } = view
    const position = state.doc.resolve(from)
    const { parent, parentOffset } = position
    if (!parent.isTextblock || parent.type.spec.code) return false
    if ((state.storedMarks ?? position.marks()).some((mark) => mark.type.spec.code)) return false

    const before = parent.textBetween(0, parentOffset, '', (node) =>
      node.type.name === 'hardBreak' ? '\n' : '\uFFFC'
    )
    if (!/(?:^|\n)[\t \u00A0]*$/.test(before)) return false

    const capitalized = text.replace(
      /^([\t \u00A0]*)(\p{Ll})/u,
      (_, spaces: string, letter: string) => spaces + letter.toUpperCase()
    )
    if (capitalized === text) return false

    view.dispatch(state.tr.insertText(capitalized, from, to).scrollIntoView())
    return true
  }
}

const items: EditorToolbarItem[][] = [
  // Группа 1: заголовки (выпадающий список)
  [
    {
      icon: 'i-lucide-heading',
      tooltip: { text: 'Заголовки' },
      content: { align: 'start' },
      items: [
        { kind: 'heading', level: 1, icon: 'i-lucide-heading-1', label: 'Заголовок 1' },
        { kind: 'heading', level: 2, icon: 'i-lucide-heading-2', label: 'Заголовок 2' },
        { kind: 'heading', level: 3, icon: 'i-lucide-heading-3', label: 'Заголовок 3' },
        { kind: 'heading', level: 4, icon: 'i-lucide-heading-4', label: 'Заголовок 4' }
      ]
    }
  ],
  // Группа 2: базовое форматирование
  [
    { kind: 'mark', mark: 'bold', icon: 'i-lucide-bold', tooltip: { text: 'Жирный' } },
    { kind: 'mark', mark: 'italic', icon: 'i-lucide-italic', tooltip: { text: 'Курсив' } },
    {
      kind: 'mark',
      mark: 'underline',
      icon: 'i-lucide-underline',
      tooltip: { text: 'Подчёркнутый' }
    },
    {
      kind: 'mark',
      mark: 'strike',
      icon: 'i-lucide-strikethrough',
      tooltip: { text: 'Зачёркнутый' }
    },
    { kind: 'mark', mark: 'code', icon: 'i-lucide-code', tooltip: { text: 'Код' } }
  ],
  // Группа 3: списки и цитаты
  [
    { kind: 'bulletList', icon: 'i-lucide-list', tooltip: { text: 'Маркированный список' } },
    {
      kind: 'orderedList',
      icon: 'i-lucide-list-ordered',
      tooltip: { text: 'Нумерованный список' }
    },
    { kind: 'blockquote', icon: 'i-lucide-quote', tooltip: { text: 'Цитата' } }
  ],
  // Группа 4: ссылка
  [{ kind: 'link', icon: 'i-lucide-link', tooltip: { text: 'Ссылка' } }]
]
</script>

<template>
  <UEditor
    v-model="model"
    content-type="markdown"
    :editor-props="editorProps"
    placeholder="Опишите процесс приготовления..."
    class="flex min-h-60 w-full flex-col gap-3"
  >
    <template #default="{ editor }">
      <UEditorToolbar :editor="editor" :items="items" layout="fixed" />
    </template>
  </UEditor>
</template>
