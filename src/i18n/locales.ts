export type Locale = 'en' | 'zh'

export interface Messages {
  [key: string]: string | Messages
}

export const en: Messages = {
  nav: {
    autoDecode: 'Auto Decode',
    manual: 'Manual'
  },
  auto: {
    title: 'Auto',
    titleHighlight: 'Decode',
    subtitle: 'Paste any encoded text and automatically detect the encoding type',
    input: 'Input',
    clear: 'Clear',
    paste: 'Paste',
    results: 'Detected Results',
    found: '{count} encoding(s) found',
    enterText: 'Enter encoded text to detect',
    decodedResult: 'Decoded Result',
    copy: 'Copy',
    copied: 'Copied!',
    applyToInput: 'Apply to Input',
    chainAnalysis: 'Chain Analysis',
    step: '{count} step(s)',
    copyFinal: 'Copy Final',
    finalResult: 'Final Result'
  },
  manual: {
    title: 'Manual',
    titleHighlight: 'Mode',
    subtitle: 'Select encoding type and manually encode or decode',
    decode: 'Decode',
    encode: 'Encode',
    selectType: 'Select encoding type',
    options: 'Options',
    encodedInput: 'Encoded Input',
    plainInput: 'Plain Text Input',
    decodedOutput: 'Decoded Output',
    encodedOutput: 'Encoded Output',
    clear: 'Clear',
    paste: 'Paste',
    copy: 'Copy',
    copied: 'Copied!',
    resultPlaceholder: 'Result will appear here...',
    process: 'Process'
  }
}

export const zh: Messages = {
  nav: {
    autoDecode: '自动解码',
    manual: '手动模式'
  },
  auto: {
    title: '自动',
    titleHighlight: '识别解码',
    subtitle: '粘贴任意编码文本，自动检测编码类型并解码',
    input: '输入',
    clear: '清空',
    paste: '粘贴',
    results: '检测结果',
    found: '检测到 {count} 种编码',
    enterText: '输入编码文本进行检测',
    decodedResult: '解码结果',
    copy: '复制',
    copied: '已复制!',
    applyToInput: '应用到输入',
    chainAnalysis: '链路分析',
    step: '{count} 步',
    copyFinal: '复制最终结果',
    finalResult: '最终结果'
  },
  manual: {
    title: '手动',
    titleHighlight: '模式',
    subtitle: '选择编码类型，手动进行编码或解码',
    decode: '解码',
    encode: '编码',
    selectType: '选择编码类型',
    options: '选项',
    encodedInput: '编码输入',
    plainInput: '明文输入',
    decodedOutput: '解码输出',
    encodedOutput: '编码输出',
    clear: '清空',
    paste: '粘贴',
    copy: '复制',
    copied: '已复制!',
    resultPlaceholder: '结果将显示在这里...',
    process: '执行'
  }
}

export const messages: Record<Locale, Messages> = { en, zh }
