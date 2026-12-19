<template>
  <div class="ueditor" :style="{ '--ueditor-height': height }">
    <VueUeditorWrap :model-value="modelValue" :config="editorConfig" :editor-id="editorId" :name="name" :mode="mode"
      :editor-dependencies="editorDependencies" :force-init="forceInit" @update:model-value="handleUpdate"
      @ready="handleReady" @before-init="emit('before-init', $event)" />
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { VueUeditorWrap } from 'vue-ueditor-wrap'

interface Props {
  modelValue?: string
  editorId?: string
  name?: string
  height?: string
  editorHomeUrl?: string
  config?: Partial<UEditorConfig>
  mode?: 'observer' | 'listener'
  editorDependencies?: string[]
  forceInit?: boolean
}

interface UEditorConfig {
  UEDITOR_HOME_URL?: string
  [key: string]: unknown
}

interface UEditorInstance {
  getContent: () => string
  setContent: (html: string) => void
}

const props = withDefaults(defineProps<Props>(), {
  modelValue: '',
  height: '360px',
  editorHomeUrl: '/static/UEditorPlus/',
  mode: 'observer',
  forceInit: false,
  editorDependencies: () => [
    'ueditor.config.js',
    'ueditor.all.js',
    'themes/default/css/ueditor.css',
  ]
})

const emit = defineEmits<{
  'update:modelValue': [value: string]
  change: [value: string]
  ready: [editor: UEditorInstance]
  'before-init': [editorId: string]
}>()

const editorInstance = ref<UEditorInstance | null>(null)

const editorConfig = computed<UEditorConfig & { UEDITOR_HOME_URL: string }>(() => ({
  ...props.config,
  UEDITOR_HOME_URL: props.config?.UEDITOR_HOME_URL ?? props.editorHomeUrl
}))

const handleUpdate = (value: string) => {
  emit('update:modelValue', value)
  emit('change', value)
}

const handleReady = (editor: UEditorInstance) => {
  editorInstance.value = editor
  emit('ready', editor)
}

const getContent = () => editorInstance.value?.getContent() ?? props.modelValue
const setContent = (html: string) => editorInstance.value?.setContent(html)
const clear = () => setContent('')

defineExpose({ getContent, setContent, clear })
</script>

<style lang="scss" scoped>
.ueditor {
  width: 100%;
  min-width: 0;

  :deep(.edui-default) {
    width: 100%;

    .edui-editor {
      width: 100% !important;
    }

    .edui-editor-iframeholder {
      height: var(--ueditor-height) !important;
    }
  }
}
</style>
