<template>
  <div class="grid md:grid-cols-2 gap-4 h-[600px]">
    <div class="flex flex-col card overflow-hidden">
      <div class="flex items-center justify-between px-4 py-2 border-b border-gray-100 bg-gray-50">
        <span class="text-sm font-medium text-gray-600">✍️ Markdown 编辑</span>
        <div class="flex gap-1">
          <button v-for="tool in tools" :key="tool.label" @click="insertText(tool.action)" :title="tool.label" class="w-8 h-8 flex items-center justify-center rounded hover:bg-gray-200 text-gray-600 transition">
            {{ tool.icon }}
          </button>
        </div>
      </div>
      <textarea
        :value="modelValue"
        @input="$emit('update:modelValue', ($event.target as HTMLTextAreaElement).value)"
        ref="textareaRef"
        class="flex-1 w-full p-4 font-mono text-sm resize-none focus:outline-none"
        placeholder="开始写作... 支持 Markdown 语法"
        spellcheck="false"
      ></textarea>
    </div>
    <div class="flex flex-col card overflow-hidden">
      <div class="px-4 py-2 border-b border-gray-100 bg-gray-50">
        <span class="text-sm font-medium text-gray-600">👀 实时预览</span>
      </div>
      <div class="flex-1 p-6 overflow-auto prose-content" v-html="renderedMarkdown"></div>
    </div>
  </div>
</template>

<script setup>
import { Marked } from 'marked'
import hljs from 'highlight.js'

const props = defineProps<{
  modelValue: string
}>()

const emit = defineEmits<{
  (e: 'update:modelValue', value: string): void
}>()

const textareaRef = ref<HTMLTextAreaElement | null>(null)

const markedInstance = new Marked({
  breaks: true,
  gfm: true,
})

markedInstance.use({
  renderer: {
    code({ text, lang }: { text: string; lang?: string }) {
      const language = lang && hljs.getLanguage(lang) ? lang : 'plaintext'
      const highlighted = hljs.highlight(text, { language }).value
      return `<pre><code class="hljs language-${language}">${highlighted}</code></pre>`
    }
  }
})

const renderedMarkdown = computed(() => {
  const raw = markedInstance.parse(props.modelValue || '') as string
  return raw
})

const tools = [
  { icon: 'B', label: '加粗', action: { prefix: '**', suffix: '**', placeholder: '粗体文字' } },
  { icon: 'I', label: '斜体', action: { prefix: '*', suffix: '*', placeholder: '斜体文字' } },
  { icon: 'H', label: '标题', action: { prefix: '## ', suffix: '', placeholder: '标题' } },
  { icon: '🔗', label: '链接', action: { prefix: '[', suffix: '](url)', placeholder: '链接文字' } },
  { icon: '📷', label: '图片', action: { prefix: '![', suffix: '](url)', placeholder: '图片描述' } },
  { icon: '</>', label: '代码', action: { prefix: '\n```\n', suffix: '\n```\n', placeholder: '代码' } },
  { icon: '📝', label: '引用', action: { prefix: '> ', suffix: '', placeholder: '引用内容' } },
  { icon: '📋', label: '列表', action: { prefix: '- ', suffix: '', placeholder: '列表项' } },
]

const insertText = (action: any) => {
  const textarea = textareaRef.value
  if (!textarea) return

  const start = textarea.selectionStart
  const end = textarea.selectionEnd
  const selectedText = props.modelValue.substring(start, end) || action.placeholder
  const newText =
    props.modelValue.substring(0, start) +
    action.prefix +
    selectedText +
    action.suffix +
    props.modelValue.substring(end)

  emit('update:modelValue', newText)

  nextTick(() => {
    textarea.focus()
    const newPos = start + action.prefix.length + selectedText.length
    textarea.selectionStart = newPos
    textarea.selectionEnd = newPos
  })
}
</script>
