import { ref } from 'vue'

const toastMessage = ref('')
const toastType = ref<'success' | 'error' | 'info'>('success')

export function useToast() {
  function showToast(message: string, type: 'success' | 'error' | 'info' = 'success') {
    toastMessage.value = ''
    // Next tick to ensure the watcher triggers
    setTimeout(() => {
      toastMessage.value = message
      toastType.value = type
    }, 10)
  }

  return {
    toastMessage,
    toastType,
    showToast
  }
}
