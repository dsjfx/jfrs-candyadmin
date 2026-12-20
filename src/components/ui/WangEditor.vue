<template>
  <div class="wang-editor" :style="{ '--wang-editor-height': height }">
    <Toolbar class="wang-editor__toolbar" :editor="editor" :default-config="toolbarConfig" :mode="mode" />
    <Editor v-model="content" class="wang-editor__content" :default-config="resolvedEditorConfig" :mode="mode"
      @on-created="handleCreated" @on-change="handleChange" @on-destroyed="handleDestroyed"
      @on-focus="emit('focus', $event)" @on-blur="emit('blur', $event)" />
  </div>
</template>

<script setup lang="ts">
import { computed, shallowRef } from 'vue'
import { Editor, Toolbar } from '@wangeditor/editor-for-vue'
import type { IDomEditor, IEditorConfig, IToolbarConfig } from '@wangeditor/editor'
import '@wangeditor/editor/dist/css/style.css'
import { ElMessage } from 'element-plus';
import request from '../../api/index';
import { compressImageFile } from '@/utils/imageCompress';

type EditorConfig = Partial<Omit<IEditorConfig,
  'onCreated' | 'onChange' | 'onDestroyed' | 'onMaxLength' | 'onFocus' | 'onBlur'
>>

interface Props {
  modelValue?: string
  height?: string
  placeholder?: string
  readonly?: boolean
  mode?: 'default' | 'simple'
  editorConfig?: EditorConfig
  toolbarConfig?: Partial<IToolbarConfig>
}

const props = withDefaults(defineProps<Props>(), {
  modelValue: '',
  height: '360px',
  placeholder: '请输入内容...',
  readonly: false,
  mode: 'default'
})

const emit = defineEmits<{
  'update:modelValue': [value: string]
  change: [value: string, editor: IDomEditor]
  created: [editor: IDomEditor]
  destroyed: [editor: IDomEditor]
  focus: [editor: IDomEditor]
  blur: [editor: IDomEditor]
}>()

const editor = shallowRef<IDomEditor | null>(null)
const content = computed({
  get: () => props.modelValue,
  set: (value: string) => emit('update:modelValue', value)
})

type ImageInsertFn = (url: string, alt: string, href: string) => void
// type VideoInsertFn = (url: string, poster: string) => void

const resolvedEditorConfig = computed<EditorConfig>(() => ({
  ...props.editorConfig,
  placeholder: props.placeholder,
  readOnly: props.readonly,
  MENU_CONF: {
    uploadImage: {
      server: '/api/placeholder-upload',

      async customUpload(file: File, insertFn: ImageInsertFn) {
        if (!file) return

        // 检查文件类型
        if (!file.type.startsWith('image/')) {
          ElMessage.error('请选择图片文件')
          return
        }

        // 检查文件大小（限制为 5MB）
        // We'll attempt compression for larger files but still enforce a hard limit
        const hardLimit = 10 * 1024 * 1024 // 10MB hard limit for raw files
        if (file.size > hardLimit) {
          ElMessage.error('图片大小不能超过 10MB')
          return
        }

        let fileToUpload: File = file
        try {
          const threeMB = 3 * 1024 * 1024
          if (file.size > threeMB) {
            ElMessage.info('图片较大，正在尝试压缩，请稍候...')
            const { file: compressed, blob } = await compressImageFile(file, {
              maxSizeMB: 3,
              minQuality: 0.7,
              stepQuality: 0.05,
              minWidth: 1000,
              minHeight: 600,
              outputType: file.type === 'image/png' ? 'image/png' : 'image/jpeg'
            })
            if (blob.size < file.size) {
              fileToUpload = compressed
            }
          }
        } catch (err) {
          console.debug('compress failed', err)
          ElMessage.warning('图片压缩失败，将上传原图')
        }


        // emit('image-upload', file)

        try {
          // 上传图片 (use compressed file when available)
          await uploadImage(fileToUpload, insertFn)


          // emit('image-uploaded', imageUrl)
          ElMessage.success('图片上传成功')
        } catch (error) {
          console.error('图片上传失败:', error)
          ElMessage.error('图片上传失败')
          // emit('image-error', error as Error)
        } finally {
          // 清空 input，允许重新选择同一个文件
          // input.value = ''
        }
      },
    },
  }
}))

// 上传图片到服务器
const uploadImage = async (file: File, insertFn: ImageInsertFn): Promise<string> => {
  const formData = new FormData()
  formData.append('image', file)

  // // 获取认证 token
  // const token = localStorage.getItem('access_token')

  const data = await request.upload(file, '/file')
  // const response = await fetch(props.uploadUrl, {
  //   method: 'POST',
  //   headers: {
  //     'Authorization': `Bearer ${token}`
  //   },
  //   body: formData
  // })

  if (!data || !data.url) {
    throw new Error(`上传失败: ${data.statusText}`)
  }

  // 插入图片到编辑器
  insertFn(data.url, data.alt || '', data.href || '')

  // 根据您的 API 响应格式调整
  return data.url
}

// 默认工具栏配置
const defaultToolbarKeys = [
  // ===== 标题与基础样式 =====
  'headerSelect',        // 标题选择（下拉）
  'bold',                // 加粗
  'italic',              // 斜体
  'underline',           // 下划线
  'through',             // 删除线
  'color',               // 文字颜色
  'bgColor',             // 背景色
  'sup',                  // 上标
  'sub',                  // 下标
  'clearStyle',          // 清除格式

  '|',                   // 分隔线

  // ===== 段落与列表 =====
  'fontFamily',          // 字体
  'fontSize',            // 字号
  'lineHeight',          // 行高
  'bulletedList',        // 无序列表
  'numberedList',        // 有序列表
  'blockquote',          // 引用
  'code',                // 代码
  'codeBlock',           // 代码块
  'divider',             // 分割线

  '|',

  // ===== 对齐与缩进 =====
  'justifyLeft',         // 左对齐
  'justifyCenter',       // 居中对齐
  'justifyRight',        // 右对齐
  'justifyJustify',      // 两端对齐
  'indent',              // 增加缩进
  'delIndent',           // 减少缩进

  '|',

  // ===== 插入功能 =====
  'insertLink',          // 插入链接
  // 图片组（含插入/上传/编辑）
  {
    key: 'group-image',        // 必填，以 group- 开头
    title: '图片',             // 必填
    iconSvg: '',               // 可选，留空则用默认图标
    menuKeys: [                // 必填，下级菜单 key
      'insertImage',
      'uploadImage',
      // 'viewImageLink',
      // 'deleteImage',
      // 'editImage',
      // 'imageWidth30',
      // 'imageWidth50',
      // 'imageWidth100',
    ],
  },
  // 视频组（含插入/上传）
  {
    key: 'group-video',
    title: '视频',
    menuKeys: [
      'insertVideo',
      'uploadVideo',
      // 'editVideoSize',
    ],
  },
  'insertTable',         // 插入表格
  'emotion',             // 表情

  '|',

  // ===== 操作与辅助 =====
  'todo',                // 待办事项
  'undo',                // 撤销
  'redo',                // 重做
  'fullScreen',          // 全屏
]

const toolbarConfig = computed<Partial<IToolbarConfig>>(() => ({
  toolbarKeys: defaultToolbarKeys,
  ...props.toolbarConfig,
}))

const handleCreated = (instance: IDomEditor) => {
  editor.value = instance
  // console.log('所有有效菜单 key:', instance.getAllMenuKeys())
  emit('created', instance)
}

const handleChange = (instance: IDomEditor) => {
  emit('change', instance.getHtml(), instance)
}

const handleDestroyed = (instance: IDomEditor) => {
  if (editor.value === instance) editor.value = null
  emit('destroyed', instance)
}

const getContent = () => editor.value?.getHtml() ?? props.modelValue
const setContent = (content: string) => editor.value?.setHtml(content)
const clear = () => setContent('')

defineExpose({ getContent, setContent, clear, editor })
</script>

<style lang="scss" scoped>
.wang-editor {
  width: 100%;
  min-width: 0;
  overflow: hidden;
  border: 1px solid var(--el-border-color, #dcdfe6);
  border-radius: 4px;

  :deep(.w-e-toolbar) {
    border: 0;
    border-bottom: 1px solid var(--el-border-color, #dcdfe6);
  }

  :deep(.w-e-text-container) {
    height: var(--wang-editor-height) !important;
    border: 0;
  }

  :deep(.w-e-text-placeholder) {
    color: var(--el-text-color-placeholder, #a8abb2);
  }
}
</style>
