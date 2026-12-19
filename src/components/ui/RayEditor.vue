<template>
  <div class="ray-editor" :style="{ '--ray-editor-min-height': height }">
    <RayEditorVue ref="editorRef" :model-value="modelValue" :options="editorOptions"
      @update:model-value="handleUpdate" />
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { RayEditorVue } from '@rohanyeole/ray-editor-vue'
import type { RayEditorOptions } from '@rohanyeole/ray-editor'
import '@rohanyeole/ray-editor/css'

interface Props {
  modelValue: string
  placeholder?: string
  height?: string
  theme?: RayEditorOptions['theme']
  readonly?: boolean
  options?: RayEditorOptions
  uploadUrl?: string // 图片上传接口地址
}

const props = withDefaults(defineProps<Props>(), {
  modelValue: '',
  placeholder: '请输入内容...',
  height: '320px',
  uploadUrl: '/api/jdmk/upload' // 默认上传接口
})

const emit = defineEmits<{
  'update:modelValue': [value: string]
  change: [value: string]
}>()

const editorRef = ref<{
  getContent: () => string
  setContent: (html: string) => void
} | null>(null)

// 从 RayEditorOptions 中提取 toolbar 的元素类型
type ToolbarGroup = NonNullable<RayEditorOptions['toolbar']>[number]

const editorOptions = computed<RayEditorOptions>(() => ({
  ...props.options,
  theme: props.theme ?? props.options?.theme ?? 'light',
  readOnly: props.readonly ?? props.options?.readOnly ?? false,
  imageUpload: props.options?.imageUpload ?? {
    imageUploadUrl: props.uploadUrl ?? '/api/upload'
  },
  toolbar: props.options?.toolbar ?? [
    colorOptions,
    caseOptions,
    basicOptions,
    structureOptions,
    utilityOptions,
    insertOptions,
    codeOptions,
    mediaOptions,
    markdownOptions,
  ],
}))

// 1. 基础格式
// const toolbarBasic: ToolbarGroup = [
//   'bold', 'italic', 'underline', 'strikethrough',
//   'highlight', 'superscript', 'subscript',
// ]
const toolbarBasic = {
  bold: '加粗',
  italic: '斜体',
  underline: '下划线',
  strikethrough: '删除线',
  highlight: '高亮',
  superscript: '上标',
  subscript: '下标',
}
const basicOptions: ToolbarGroup = Object.keys(toolbarBasic) as unknown as ToolbarGroup

// 2. 大小写转换
// const toolbarCase: ToolbarGroup = [
//   'uppercase', 'lowercase', 'toggleCase',
// ]
const toolbarCase = {
  'uppercase': '大写',
  'lowercase': '小写',
  'toggleCase': '切换大小写'
}
const caseOptions: ToolbarGroup = Object.keys(toolbarCase) as unknown as ToolbarGroup

// 3. 颜色与字体
// const toolbarColor: ToolbarGroup = [
//   'textColor', 'backgroundColor', 'fonts',
// ]
const toolbarColor = {
  'headings': '标题',
  'fonts': '字体',
  'textColor': '文字颜色',
  'backgroundColor': '背景颜色',
}
const colorOptions: ToolbarGroup = Object.keys(toolbarColor) as unknown as ToolbarGroup

// 4. 段落与结构
// 标题、引用、列表、缩进、对齐
// const toolbarStructure: ToolbarGroup = [
//   'headings', 'blockquote', 'callout',
//   'orderedList', 'unorderedList', 'taskList',
//   'outdent', 'textAlignment', 'hr',
// ]
const toolbarStructure = {
  'callout': '提示框',
  'orderedList': '有序列表',
  'unorderedList': '无序列表',
  'taskList': '任务列表',
  // 'outdent': '减少缩进',
  'textAlignment': '文本对齐',
  'hr': '分割线'
}
const structureOptions: ToolbarGroup = Object.keys(toolbarStructure) as unknown as ToolbarGroup

// 5. 代码与链接
// 技术文档、博客必备
// const toolbarCode: ToolbarGroup = [
//   'codeBlock', 'codeInline', 'link',
// ]
const toolbarCode = {
  'blockquote': '引用',
  'codeBlock': '代码块',
  'codeInline': '行内代码',
  'link': '链接',
}
const codeOptions: ToolbarGroup = Object.keys(toolbarCode) as unknown as ToolbarGroup

// 6. 插入与工具
// 表情、特殊字符、日期时间
// const toolbarInsert = [
//   'emoji', 'specialChars', 'insertDateTime',
// ]
const toolbarInsert = {
  'emoji': '表情',
  'specialChars': '特殊字符',
  'insertDateTime': '插入日期时间'
}
const insertOptions: ToolbarGroup = Object.keys(toolbarInsert) as unknown as ToolbarGroup

// 7. Markdown 模式
// 双向 Markdown 转换，按需开启[citation:2][citation:9]
// const toolbarMarkdown: ToolbarGroup = [
//   'markdownToggle', 'importMarkdown', 'exportMarkdown',
// ]
const toolbarMarkdown = {
  'markdownToggle': '切换 Markdown 模式',
  'importMarkdown': '导入 Markdown',
  'exportMarkdown': '导出 Markdown'
}
const markdownOptions: ToolbarGroup = Object.keys(toolbarMarkdown) as unknown as ToolbarGroup

// 8. 编辑辅助
// 撤销重做、清除格式、全屏
// const toolbarUtility: ToolbarGroup = [
//   'undo', 'redo', 'removeFormat', 'fullscreen',
// ]
const toolbarUtility = {
  'undo': '撤销',
  'redo': '重做',
  'removeFormat': '清除格式',
  'fullscreen': '全屏'
}
const utilityOptions: ToolbarGroup = Object.keys(toolbarUtility) as unknown as ToolbarGroup

// 9. 表格与图片
// 注意：imageUpload 在部分封装中作为 toolbar 键使用[citation:6][citation:11]
// const toolbarMedia: ToolbarGroup = [
//   'table', 'imageUpload',
// ]
const toolbarMedia = {
  'table': '表格',
  'imageUpload': '上传图片'
}
const mediaOptions: ToolbarGroup = Object.keys(toolbarMedia) as unknown as ToolbarGroup

const handleUpdate = (value: string) => {
  emit('update:modelValue', value)
  emit('change', value)
}

const getContent = () => editorRef.value?.getContent() ?? props.modelValue
const setContent = (html: string) => editorRef.value?.setContent(html)
const clear = () => setContent('')

defineExpose({ getContent, setContent, clear })
</script>

<style lang="scss" scoped>
.ray-editor {
  width: 100%;
  min-width: 0;

  :deep(.ray-editor-wrapper) {
    width: 100%;
  }

  :deep(.ray-editor-content) {
    min-height: var(--ray-editor-min-height, 320px);
    box-sizing: border-box;
  }
}
</style>
