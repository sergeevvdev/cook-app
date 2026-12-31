<script lang="ts">
import { EditorView } from '@codemirror/view'
import { config } from 'md-editor-v3'

config({
  markdownItConfig: (markdown) => {
    markdown.set({ html: true })
  },
  codeMirrorExtensions: (extensions) => [
    ...extensions,
    {
      type: 'recipe-description',
      extension: [
        EditorView.contentAttributes.of({ autocapitalize: 'sentences', 'aria-label': 'Описание' }),
        EditorView.inputHandler.of((view, from, to, text) => {
          const line = view.state.doc.lineAt(from)
          if (view.composing || view.state.sliceDoc(line.from, from).trim()) return false

          const capitalized = text.replace(
            /^(\s*)(\p{Ll})/u,
            (_, spaces: string, letter: string) => spaces + letter.toUpperCase()
          )
          if (capitalized === text) return false

          view.dispatch({
            changes: { from, to, insert: capitalized },
            selection: { anchor: from + capitalized.length },
            scrollIntoView: true,
            userEvent: 'input.type'
          })
          return true
        })
      ]
    }
  ],
  editorConfig: {
    languageUserDefined: {
      'ru-RU': {
        toolbarTips: {
          title: 'Заголовок',
          bold: 'Жирный',
          italic: 'Курсив',
          underline: 'Подчёркнутый',
          strikeThrough: 'Зачёркнутый',
          quote: 'Цитата',
          unorderedList: 'Маркированный список',
          orderedList: 'Нумерованный список',
          codeRow: 'Код',
          link: 'Ссылка',
          previewOnly: 'Предпросмотр'
        },
        linkModalTips: {
          linkTitle: 'Добавить ссылку',
          descLabel: 'Текст',
          descLabelPlaceHolder: 'Текст ссылки',
          urlLabel: 'Адрес',
          urlLabelPlaceHolder: 'Вставьте адрес',
          buttonOK: 'Добавить'
        }
      }
    }
  }
})
</script>

<script setup lang="ts">
import { MdEditor, type ToolbarNames } from 'md-editor-v3'
import 'md-editor-v3/lib/style.css'
import { sanitizeRecipeHtml } from '#shared/domain/recipe/description'

const model = defineModel<string>({ default: '' })
const colorMode = useColorMode()
const toolbars: ToolbarNames[] = [
  'title',
  'bold',
  'italic',
  'underline',
  'strikeThrough',
  'quote',
  'unorderedList',
  'orderedList',
  'codeRow',
  'link',
  '=',
  'previewOnly'
]
</script>

<template>
  <ClientOnly>
    <MdEditor
      v-model="model"
      class="w-full rounded-lg"
      style="height: 16rem"
      language="ru-RU"
      :theme="colorMode.value === 'dark' ? 'dark' : 'light'"
      :toolbars="toolbars"
      :footers="[]"
      :preview="false"
      :sanitize="sanitizeRecipeHtml"
      placeholder="Опишите процесс приготовления..."
      no-mermaid
      no-katex
      no-echarts
      no-highlight
      no-prettier
      no-upload-img
      no-img-zoom-in
    />
    <template #fallback>
      <USkeleton class="h-64 w-full rounded-lg" />
    </template>
  </ClientOnly>
</template>
