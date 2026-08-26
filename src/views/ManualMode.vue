<template>
  <div class="space-y-6">
    <div class="text-center mb-8 fade-in-up">
      <h1 class="text-3xl font-bold text-ctf-text mb-2">
        {{ t('manual.title') }} <span class="text-ctf-primary">{{ t('manual.titleHighlight') }}</span>
      </h1>
      <p class="text-ctf-muted">{{ t('manual.subtitle') }}</p>
    </div>

    <div class="bg-ctf-card rounded-xl border border-ctf-border p-6 card-hover stagger-item">
      <div class="flex flex-col sm:flex-row items-start sm:items-center space-y-4 sm:space-y-0 sm:space-x-4 mb-6">
        <div class="flex items-center space-x-2">
          <button
            @click="mode = 'decode'"
            class="px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 hover:scale-105 active:scale-95"
            :class="mode === 'decode' ? 'bg-ctf-primary text-ctf-bg' : 'bg-ctf-border/50 text-ctf-muted hover:text-ctf-text'"
          >
            <span class="flex items-center space-x-2">
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 11V7a4 4 0 118 0m-4 8v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2z"/>
              </svg>
              <span>{{ t('manual.decode') }}</span>
            </span>
          </button>
          <button
            @click="mode = 'encode'"
            class="px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 hover:scale-105 active:scale-95"
            :class="mode === 'encode' ? 'bg-ctf-primary text-ctf-bg' : 'bg-ctf-border/50 text-ctf-muted hover:text-ctf-text'"
          >
            <span class="flex items-center space-x-2">
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"/>
              </svg>
              <span>{{ t('manual.encode') }}</span>
            </span>
          </button>
        </div>

        <!-- Search + Select -->
        <div class="flex-1 relative">
          <div class="flex items-center space-x-2">
            <div class="relative flex-1">
              <svg class="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-ctf-muted" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/>
              </svg>
              <input
                v-model="searchQuery"
                type="text"
                :placeholder="locale === 'en' ? 'Search encoding...' : '搜索编码...'"
                class="w-full pl-10 pr-4 py-2 bg-ctf-bg border border-ctf-border rounded-lg text-ctf-text placeholder-ctf-muted focus:outline-none focus:border-ctf-primary transition-all duration-200 text-sm"
                @keydown.escape="searchQuery = ''"
              />
            </div>
            <select
              v-model="selectedType"
              class="w-full sm:w-auto bg-ctf-bg border border-ctf-border rounded-lg px-4 py-2 text-ctf-text focus:outline-none focus:border-ctf-primary transition-all duration-200"
            >
              <option value="" disabled>{{ t('manual.selectType') }}</option>
              <template v-for="(encoders, category) in filteredCategories" :key="category">
                <optgroup v-if="encoders.length > 0" :label="category">
                  <option v-for="encoder in encoders" :key="encoder.type" :value="encoder.type">
                    {{ encoder.name }}
                  </option>
                </optgroup>
              </template>
            </select>
          </div>
        </div>

        <button
          @click="swap"
          class="p-2 rounded-lg bg-ctf-border/50 text-ctf-muted hover:text-ctf-text hover:bg-ctf-border transition-all duration-200 hover:rotate-180"
          :title="locale === 'en' ? 'Swap input and output' : '交换输入输出'"
        >
          <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 16V4m0 0L3 8m4-4l4 4m6 0v12m0 0l4-4m-4 4l-4-4"/>
          </svg>
        </button>
      </div>

      <transition name="options">
        <div v-if="selectedEncoder && selectedEncoder.options" class="mb-6 p-4 bg-ctf-bg rounded-lg border border-ctf-border/50">
          <div class="text-xs font-medium text-ctf-muted mb-3">{{ t('manual.options') }}</div>
          <div class="flex flex-wrap gap-4">
            <div v-for="opt in selectedEncoder.options" :key="opt.key" class="flex items-center space-x-2 scale-in">
              <label class="text-sm text-ctf-text">{{ opt.label }}:</label>
              <input
                v-model="options[opt.key]"
                :type="opt.type === 'number' ? 'number' : 'text'"
                class="w-24 bg-ctf-card border border-ctf-border rounded px-3 py-1 text-sm text-ctf-text focus:outline-none focus:border-ctf-primary transition-all duration-200"
                :placeholder="opt.default"
              />
            </div>
          </div>
        </div>
      </transition>

      <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div class="slide-in-left">
          <div class="flex items-center justify-between mb-4">
            <label class="text-sm font-medium text-ctf-text">
              {{ mode === 'decode' ? t('manual.encodedInput') : t('manual.plainInput') }}
            </label>
            <div class="flex items-center space-x-3">
              <span class="text-xs text-ctf-muted">{{ inputStats }}</span>
              <div class="flex items-center space-x-2">
                <button
                  @click="clearInput"
                  class="px-3 py-1 text-xs text-ctf-muted hover:text-ctf-text transition-colors"
                >
                  {{ t('manual.clear') }}
                </button>
                <button
                  @click="pasteFromClipboard"
                  class="px-3 py-1 text-xs bg-ctf-border/50 text-ctf-text rounded hover:bg-ctf-border transition-colors"
                >
                  {{ t('manual.paste') }}
                </button>
              </div>
            </div>
          </div>
          <div
            class="relative"
            @dragover.prevent="isDragging = true"
            @dragleave.prevent="isDragging = false"
            @drop.prevent="handleDrop"
          >
            <textarea
              v-model="inputText"
              :placeholder="mode === 'decode' ? (locale === 'en' ? 'Enter encoded text...' : '输入编码文本...') : (locale === 'en' ? 'Enter plain text...' : '输入明文文本...')"
              class="w-full h-48 bg-ctf-bg border border-ctf-border rounded-lg p-4 text-ctf-text placeholder-ctf-muted focus:outline-none focus:border-ctf-primary resize-none font-mono text-sm"
              :class="{ 'border-ctf-primary/50 ring-2 ring-ctf-primary/20': isDragging }"
            ></textarea>
            <div
              v-if="isDragging"
              class="absolute inset-0 bg-ctf-primary/5 border-2 border-dashed border-ctf-primary/30 rounded-lg flex items-center justify-center pointer-events-none"
            >
              <span class="text-ctf-primary text-sm font-medium">{{ locale === 'en' ? 'Drop file here' : '拖放文件到此处' }}</span>
            </div>
          </div>
        </div>

        <div class="slide-in-right">
          <div class="flex items-center justify-between mb-4">
            <label class="text-sm font-medium text-ctf-text">
              {{ mode === 'decode' ? t('manual.decodedOutput') : t('manual.encodedOutput') }}
            </label>
            <div class="flex items-center space-x-3">
              <span class="text-xs text-ctf-muted">{{ outputStats }}</span>
              <button
                @click="copyOutput"
                class="px-3 py-1 text-xs bg-ctf-primary text-ctf-bg rounded hover:bg-ctf-primary/90 transition-all duration-200 hover:scale-105 active:scale-95"
              >
                {{ copied ? t('manual.copied') : t('manual.copy') }}
              </button>
            </div>
          </div>
          <div class="w-full h-48 bg-ctf-bg border border-ctf-border rounded-lg p-4 overflow-auto">
            <pre v-if="outputText" class="text-sm text-ctf-text whitespace-pre-wrap break-all font-mono scale-in">{{ outputText }}</pre>
            <p v-else class="text-sm text-ctf-muted">{{ t('manual.resultPlaceholder') }}</p>
          </div>
        </div>
      </div>

      <div class="mt-6 flex justify-center">
        <button
          @click="process"
          :disabled="!inputText || !selectedType"
          class="px-8 py-3 bg-ctf-primary text-ctf-bg rounded-lg font-medium hover:bg-ctf-primary/90 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed glow-effect hover:scale-105 active:scale-95"
        >
          <span class="flex items-center space-x-2">
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 10V3L4 14h7v7l9-11h-7z"/>
            </svg>
            <span>{{ t('manual.process') }}</span>
          </span>
        </button>
      </div>

      <transition name="error">
        <div v-if="error" class="mt-4 p-4 bg-ctf-danger/10 border border-ctf-danger/30 rounded-lg">
          <p class="text-sm text-ctf-danger">{{ error }}</p>
        </div>
      </transition>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted, onUnmounted } from 'vue'
import { getAllCategories, decodeWith, encodeWith, getEncoderInfo } from '../utils/detector'
import { useI18n } from '../i18n'
import { useToast } from '../composables/useToast'

const { locale, t } = useI18n()
const { showToast } = useToast()

const mode = ref<'decode' | 'encode'>('decode')
const selectedType = ref('')
const inputText = ref('')
const outputText = ref('')
const error = ref('')
const copied = ref(false)
const options = ref<Record<string, string>>({})
const searchQuery = ref('')
const isDragging = ref(false)

const categories = computed(() => getAllCategories())

const filteredCategories = computed(() => {
  if (!searchQuery.value.trim()) return categories.value
  const query = searchQuery.value.toLowerCase()
  const filtered: Record<string, any[]> = {}
  for (const [category, encoders] of Object.entries(categories.value)) {
    const matches = encoders.filter(e =>
      e.name.toLowerCase().includes(query) ||
      e.type.toLowerCase().includes(query) ||
      category.toLowerCase().includes(query)
    )
    if (matches.length > 0) filtered[category] = matches
  }
  return filtered
})

const selectedEncoder = computed(() => {
  if (!selectedType.value) return null
  return getEncoderInfo(selectedType.value)
})

const inputStats = computed(() => {
  if (!inputText.value) return ''
  const chars = inputText.value.length
  const bytes = new TextEncoder().encode(inputText.value).length
  return `${chars} chars / ${bytes} bytes`
})

const outputStats = computed(() => {
  if (!outputText.value) return ''
  const chars = outputText.value.length
  const bytes = new TextEncoder().encode(outputText.value).length
  return `${chars} chars / ${bytes} bytes`
})

watch(selectedType, () => {
  const encoder = selectedEncoder.value
  if (encoder?.options) {
    const newOptions: Record<string, string> = {}
    for (const opt of encoder.options) {
      newOptions[opt.key] = opt.default || ''
    }
    options.value = newOptions
  } else {
    options.value = {}
  }
  outputText.value = ''
  error.value = ''
})

function process() {
  error.value = ''
  if (!inputText.value || !selectedType.value) return

  try {
    if (mode.value === 'decode') {
      outputText.value = decodeWith(inputText.value, selectedType.value, options.value)
    } else {
      outputText.value = encodeWith(inputText.value, selectedType.value, options.value)
    }
  } catch (e: any) {
    error.value = e.message || 'Processing failed'
    outputText.value = ''
  }
}

function swap() {
  const temp = inputText.value
  inputText.value = outputText.value
  outputText.value = temp
  mode.value = mode.value === 'decode' ? 'encode' : 'decode'
}

function copyOutput() {
  if (outputText.value) {
    navigator.clipboard.writeText(outputText.value)
    copied.value = true
    showToast(t('manual.copied'), 'success')
    setTimeout(() => copied.value = false, 2000)
  }
}

function clearInput() {
  inputText.value = ''
  outputText.value = ''
  error.value = ''
}

async function pasteFromClipboard() {
  try {
    inputText.value = await navigator.clipboard.readText()
  } catch {
    console.error('Failed to read clipboard')
  }
}

function handleDrop(e: DragEvent) {
  isDragging.value = false
  const files = e.dataTransfer?.files
  if (!files || files.length === 0) return

  const file = files[0]
  const reader = new FileReader()
  reader.onload = (event) => {
    const content = event.target?.result
    if (typeof content === 'string') {
      inputText.value = content
      showToast(locale.value === 'en' ? `Loaded: ${file.name}` : `已加载: ${file.name}`, 'info')
    }
  }
  reader.readAsText(file)
}

// Keyboard shortcuts
function handleKeydown(e: KeyboardEvent) {
  // Ctrl+Enter: process
  if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
    e.preventDefault()
    process()
  }
}

onMounted(() => {
  document.addEventListener('keydown', handleKeydown)
})

onUnmounted(() => {
  document.removeEventListener('keydown', handleKeydown)
})
</script>

<style scoped>
.options-enter-active {
  transition: opacity 0.3s ease, transform 0.3s ease;
}

.options-leave-active {
  transition: opacity 0.2s ease, transform 0.2s ease;
}

.options-enter-from {
  opacity: 0;
  transform: translateY(-10px);
}

.options-leave-to {
  opacity: 0;
  transform: translateY(-10px);
}

.error-enter-active {
  transition: opacity 0.3s ease, transform 0.3s ease;
}

.error-leave-active {
  transition: opacity 0.2s ease, transform 0.2s ease;
}

.error-enter-from {
  opacity: 0;
  transform: translateY(-10px);
}

.error-leave-to {
  opacity: 0;
}
</style>
