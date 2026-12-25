type THeadType = 'printing' | 'laser' | 'cnc'

type Transformation = {
    move: 'input' | 'center' | 'axis' | 'XY' | 'arrange',
    scale: 'input_%' | 'axis' | 'to_fit' | 'reset',
    roate: 'input' | 'axis' | 'analyze_in' | 'analyze_out' | 'face' | 'auto' | 'reset',
    mirror: 'button'
    support: 'auto' | 'edit_in' | 'edit_done' | 'clear'
}

type ToolName = 'save' | 'undo' | 'redo' | 'align' | 'group' | 'ungroup' | 'split'
    // laser /cnc
    | 'job_setup' | 'top' | 'bottom'
    // laser_special
    | 'camera_capture_add_backgroup' | 'camera_capture_remove_backgroup'


// Keep the typed API used by editor tools without collecting identifiers,
// creating sessions or loading an analytics client in community builds.
const disabled = (): void => undefined;

export const logPageView: (page: { pathname: string, isRotate?: boolean }) => void = disabled;
export const lubanVisit: () => void = disabled;
export const logLubanQuit: () => void = disabled;
export const logErrorToGA: (errorInfo: unknown) => void = disabled;
export const logModuleVisit: (headType: THeadType, isRotate?: boolean) => void = disabled;
export const logToolBarOperation: (headType: THeadType, toolName: ToolName) => void = disabled;
export const logTransformOperation: <Key extends keyof Transformation>(
    headType: THeadType, transformMode: Key, triggerType: Transformation[Key]
) => void = disabled;
export const logObjectListOperation: (headType: THeadType, type: 'pack' | 'expand', objectCount?: number) => void = disabled;
export const logModelViewOperation: (headType: THeadType, type: 'isometric' | 'front' | 'top' | 'left' | 'right' | 'fit_view_in') => void = disabled;
export const logPritingSlice: (headType: THeadType, profileStatus: {
    defaultMaterialL: string,
    defaultMaterialR: string,
    defaultMaterialQuality: string
}, sliceSetting?: string) => void = disabled;
export const logSvgSlice: (headType: THeadType, toolpathsCount: number) => void = disabled;
export const logProfileChange: (headType: THeadType, type: string) => void = disabled;
export const logGcodeExport: (headType: THeadType, to: 'local' | 'workspace', isRotate?: boolean) => void = disabled;
