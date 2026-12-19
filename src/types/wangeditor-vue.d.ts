declare module '@wangeditor/editor-for-vue' {
    import type { DefineComponent } from 'vue'
    import type { IDomEditor, IEditorConfig, IToolbarConfig } from '@wangeditor/editor'

    export const Editor: DefineComponent<{
        modelValue?: string
        mode?: string
        defaultHtml?: string
        defaultConfig?: Partial<IEditorConfig>
        'onUpdate:modelValue'?: (value: string) => void
        onOnCreated?: (editor: IDomEditor) => void
        onOnChange?: (editor: IDomEditor) => void
        onOnDestroyed?: (editor: IDomEditor) => void
        onOnFocus?: (editor: IDomEditor) => void
        onOnBlur?: (editor: IDomEditor) => void
    }>

    export const Toolbar: DefineComponent<{
        editor?: IDomEditor | null
        mode?: string
        defaultConfig?: Partial<IToolbarConfig>
    }>
}
