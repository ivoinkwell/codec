<template>
  <div class="min-h-screen bg-ctf-bg">
    <NavBar />
    <main class="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <router-view v-slot="{ Component }">
        <transition name="page" mode="out-in">
          <component :is="Component" />
        </transition>
      </router-view>
    </main>
    <Toast :message="toastMessage" :type="toastType" />
  </div>
</template>

<script setup lang="ts">
import NavBar from './components/NavBar.vue'
import Toast from './components/Toast.vue'
import { useToast } from './composables/useToast'

const { toastMessage, toastType } = useToast()
</script>

<style scoped>
.page-enter-active,
.page-leave-active {
  transition: opacity 0.25s ease, transform 0.25s ease;
}

.page-enter-from {
  opacity: 0;
  transform: translateY(12px);
}

.page-leave-to {
  opacity: 0;
  transform: translateY(-12px);
}
</style>
