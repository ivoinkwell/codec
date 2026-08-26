<template>
  <div class="space-y-6">
    <div class="text-center mb-8 fade-in-up">
      <h1 class="text-3xl font-bold text-ctf-text mb-2">
        {{ t('auto.title') }} <span class="text-ctf-primary">{{ t('auto.titleHighlight') }}</span>
      </h1>
      <p class="text-ctf-muted">{{ t('auto.subtitle') }}</p>
    </div>

    <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <div class="bg-ctf-card rounded-xl border border-ctf-border p-6 card-hover stagger-item">
        <div class="flex items-center justify-between mb-4">
          <label class="text-sm font-medium text-ctf-text">{{ t('auto.input') }}</label>
          <div class="flex items-center space-x-3">
            <span v-if="inputText" class="text-xs text-ctf-muted">{{ inputStats }}</span>
            <button
              v-if="history.length > 0"
              @click="undo"
              class="px-3 py-1 text-xs bg-ctf-border/50 text-ctf-muted rounded hover:text-ctf-text hover:bg-ctf-border transition-colors"
              title="Ctrl+Z"
            >
              {{ locale === 'en' ? 'Undo' : '撤销' }}
            </button>
            <button
              @click="clearInput"
              class="px-3 py-1 text-xs text-ctf-muted hover:text-ctf-text transition-colors"
            >
              {{ t('auto.clear') }}
            </button>
            <button
              @click="pasteFromClipboard"
              class="px-3 py-1 text-xs bg-ctf-border/50 text-ctf-text rounded hover:bg-ctf-border transition-colors"
            >
              {{ t('auto.paste') }}
            </button>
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
            :placeholder="locale === 'en' ? 'Paste your encoded text here...' : '在此粘贴编码文本...'"
            class="w-full h-48 bg-ctf-bg border border-ctf-border rounded-lg p-4 text-ctf-text placeholder-ctf-muted focus:outline-none focus:border-ctf-primary resize-none font-mono text-sm"
            :class="{ 'border-ctf-primary/50 ring-2 ring-ctf-primary/20': isDragging }"
            @input="handleInput"
          ></textarea>
          <div
            v-if="isDragging"
            class="absolute inset-0 bg-ctf-primary/5 border-2 border-dashed border-ctf-primary/30 rounded-lg flex items-center justify-center pointer-events-none"
          >
            <span class="text-ctf-primary text-sm font-medium">{{ locale === 'en' ? 'Drop file here' : '拖放文件到此处' }}</span>
          </div>
        </div>
      </div>

      <div class="bg-ctf-card rounded-xl border border-ctf-border p-6 card-hover stagger-item">
        <div class="flex items-center justify-between mb-4">
          <label class="text-sm font-medium text-ctf-text">{{ t('auto.results') }}</label>
          <span v-if="results.length > 0" class="text-xs text-ctf-muted scale-in">
            {{ t('auto.found', { count: results.length }) }}
          </span>
        </div>
        <div v-if="results.length === 0" class="h-48 flex items-center justify-center text-ctf-muted text-sm">
          <div class="text-center fade-in">
            <svg class="w-12 h-12 mx-auto mb-3 text-ctf-border" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/>
            </svg>
            <p>{{ t('auto.enterText') }}</p>
          </div>
        </div>
        <div v-else class="space-y-3 max-h-48 overflow-y-auto">
          <div
            v-for="(result, index) in results"
            :key="result.type"
            class="bg-ctf-bg rounded-lg p-3 border border-ctf-border/50 hover:border-ctf-primary/50 transition-all duration-200 cursor-pointer stagger-item"
            :style="{ animationDelay: `${index * 50}ms` }"
            @click="selectResult(result)"
          >
            <div class="flex items-center justify-between mb-1">
              <span class="text-xs font-medium text-ctf-primary">{{ result.label }}</span>
              <span class="text-xs text-ctf-muted">{{ (result.confidence * 100).toFixed(0) }}%</span>
            </div>
            <p class="text-sm text-ctf-text truncate">{{ result.decoded }}</p>
          </div>
        </div>
      </div>
    </div>

    <transition name="result">
      <div v-if="selectedResult" class="bg-ctf-card rounded-xl border border-ctf-border p-6">
        <div class="flex items-center justify-between mb-4">
          <div class="flex items-center space-x-3">
            <span class="px-3 py-1 bg-ctf-primary/20 text-ctf-primary rounded-full text-xs font-medium scale-in">
              {{ selectedResult.label }}
            </span>
            <span class="text-sm text-ctf-muted">{{ t('auto.decodedResult') }}</span>
          </div>
          <div class="flex items-center space-x-2">
            <button
              @click="copyResult"
              class="px-4 py-2 bg-ctf-primary text-ctf-bg rounded-lg text-sm font-medium hover:bg-ctf-primary/90 transition-all duration-200 hover:scale-105 active:scale-95"
            >
              {{ copied ? t('auto.copied') : t('auto.copy') }}
            </button>
            <button
              @click="applyResult"
              class="px-4 py-2 bg-ctf-border text-ctf-text rounded-lg text-sm font-medium hover:bg-ctf-border/80 transition-all duration-200 hover:scale-105 active:scale-95"
            >
              {{ t('auto.applyToInput') }}
            </button>
          </div>
        </div>
        <div class="bg-ctf-bg rounded-lg p-4 border border-ctf-border/50 slide-in-right max-h-64 overflow-y-auto">
          <pre class="text-sm text-ctf-text whitespace-pre-wrap break-all font-mono">{{ selectedResult.decoded }}</pre>
        </div>
      </div>
    </transition>

    <transition name="result">
      <div v-if="chain.steps.length > 0" class="bg-ctf-card rounded-xl border border-ctf-border p-6">
        <div class="flex items-center justify-between mb-4">
          <div class="flex items-center space-x-3">
            <span class="px-3 py-1 bg-ctf-accent/20 text-ctf-accent rounded-full text-xs font-medium scale-in">
              {{ t('auto.chainAnalysis') }}
            </span>
            <span class="text-sm text-ctf-muted">{{ t('auto.step', { count: chain.steps.length }) }}</span>
          </div>
          <button
            @click="copyChainResult"
            class="px-4 py-2 bg-ctf-accent text-white rounded-lg text-sm font-medium hover:bg-ctf-accent/90 transition-all duration-200 hover:scale-105 active:scale-95"
          >
            {{ chainCopied ? t('auto.copied') : t('auto.copyFinal') }}
          </button>
        </div>
        <div class="space-y-3 max-h-64 overflow-y-auto">
          <div
            v-for="(step, index) in chain.steps"
            :key="index"
            class="flex items-start space-x-3 stagger-item"
            :style="{ animationDelay: `${index * 80}ms` }"
          >
            <div class="flex flex-col items-center">
              <div class="w-8 h-8 rounded-full bg-ctf-accent/20 text-ctf-accent flex items-center justify-center text-xs font-bold scale-in">
                {{ index + 1 }}
              </div>
              <div v-if="index < chain.steps.length - 1" class="w-0.5 h-4 bg-ctf-border mt-1"></div>
            </div>
            <div class="flex-1 slide-in-right" :style="{ animationDelay: `${index * 80 + 40}ms` }">
              <div class="flex items-center space-x-2 mb-1">
                <span class="text-xs font-medium text-ctf-accent">{{ step.label }}</span>
                <svg class="w-4 h-4 text-ctf-muted" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M14 5l7 7m0 0l-7 7m7-7H3"/>
                </svg>
              </div>
              <div class="bg-ctf-bg rounded-lg border border-ctf-border/50 overflow-hidden">
                <div class="flex items-center justify-between px-3 py-1.5 border-b border-ctf-border/30 bg-ctf-bg/50">
                  <span class="text-xs text-ctf-muted font-mono">{{ step.output.length }} chars</span>
                  <button
                    @click.stop="copyStep(step, index)"
                    class="text-xs text-ctf-muted hover:text-ctf-text transition-colors px-2 py-0.5 rounded hover:bg-ctf-border/50"
                  >
                    {{ copiedStepIndex === index ? t('auto.copied') : t('auto.copy') }}
                  </button>
                </div>
                <pre class="p-3 text-xs text-ctf-text whitespace-pre-wrap break-all font-mono max-h-20 overflow-y-auto">{{ step.output }}</pre>
              </div>
            </div>
          </div>
        </div>
        <div class="mt-4 pt-4 border-t border-ctf-border fade-in-up">
          <div class="flex items-center space-x-2 mb-2">
            <span class="text-xs font-medium text-ctf-success">{{ t('auto.finalResult') }}</span>
          </div>
          <div class="bg-ctf-bg rounded-lg p-4 border border-ctf-border/50 max-h-64 overflow-y-auto">
            <pre class="text-sm text-ctf-text whitespace-pre-wrap break-all font-mono">{{ chain.final }}</pre>
          </div>
        </div>
      </div>
    </transition>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { detectEncodings, analyzeChain } from '../utils/detector'
import { useI18n } from '../i18n'
import { useToast } from '../composables/useToast'
import type { EncodingResult, EncodingChain, EncodingStep } from '../utils/types'

const { locale, t } = useI18n()
const { showToast } = useToast()

const inputText = ref('')
const results = ref<EncodingResult[]>([])
const selectedResult = ref<EncodingResult | null>(null)
const chain = ref<EncodingChain>({ steps: [], final: '' })
const copied = ref(false)
const chainCopied = ref(false)
const copiedStepIndex = ref(-1)
const isDragging = ref(false)
const history = ref<string[]>([])

const inputStats = computed(() => {
  if (!inputText.value) return ''
  const chars = inputText.value.length
  const bytes = new TextEncoder().encode(inputText.value).length
  return `${chars} chars / ${bytes} bytes`
})

let debounceTimer: ReturnType<typeof setTimeout> | null = null

function handleInput() {
  if (debounceTimer) clearTimeout(debounceTimer)
  debounceTimer = setTimeout(() => {
    detect()
  }, 300)
}

function detect() {
  selectedResult.value = null
  if (!inputText.value.trim()) {
    results.value = []
    chain.value = { steps: [], final: '' }
    return
  }
  results.value = detectEncodings(inputText.value)
  chain.value = analyzeChain(inputText.value)
}

function selectResult(result: EncodingResult) {
  selectedResult.value = result
}

function copyResult() {
  if (selectedResult.value) {
    navigator.clipboard.writeText(selectedResult.value.decoded)
    copied.value = true
    showToast(t('auto.copied'), 'success')
    setTimeout(() => copied.value = false, 2000)
  }
}

function copyStep(step: EncodingStep, index: number) {
  navigator.clipboard.writeText(step.output)
  copiedStepIndex.value = index
  showToast(t('auto.copied'), 'success')
  setTimeout(() => copiedStepIndex.value = -1, 2000)
}

function copyChainResult() {
  navigator.clipboard.writeText(chain.value.final)
  chainCopied.value = true
  showToast(t('auto.copied'), 'success')
  setTimeout(() => chainCopied.value = false, 2000)
}

function applyResult() {
  if (selectedResult.value) {
    // Push current state to history before changing
    history.value.push(inputText.value)
    inputText.value = selectedResult.value.decoded
    detect()
  }
}

function undo() {
  if (history.value.length > 0) {
    const prev = history.value.pop()!
    inputText.value = prev
    detect()
    showToast(locale.value === 'en' ? 'Undone' : '已撤销', 'info')
  }
}

function clearInput() {
  inputText.value = ''
  results.value = []
  selectedResult.value = null
  chain.value = { steps: [], final: '' }
  history.value = []
}

async function pasteFromClipboard() {
  try {
    const text = await navigator.clipboard.readText()
    inputText.value = text
    detect()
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
      detect()
      showToast(locale.value === 'en' ? `Loaded: ${file.name}` : `已加载: ${file.name}`, 'info')
    }
  }
  reader.readAsText(file)
}

// Keyboard shortcuts
function handleKeydown(e: KeyboardEvent) {
  // Ctrl+Z: undo
  if ((e.ctrlKey || e.metaKey) && e.key === 'z' && !e.shiftKey) {
    if (history.value.length > 0) {
      e.preventDefault()
      undo()
    }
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
.result-enter-active {
  transition: opacity 0.3s ease, transform 0.3s ease;
}

.result-leave-active {
  transition: opacity 0.2s ease, transform 0.2s ease;
}

.result-enter-from {
  opacity: 0;
  transform: translateY(10px);
}

.result-leave-to {
  opacity: 0;
  transform: translateY(-10px);
}
</style>
