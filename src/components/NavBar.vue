<template>
  <nav class="bg-ctf-card border-b border-ctf-border sticky top-0 z-50 backdrop-blur-sm bg-opacity-90">
    <div class="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
      <div class="flex items-center justify-between h-16">
        <div class="flex items-center space-x-3 hover-lift cursor-pointer">
          <img src="/favicon.svg" alt="Codec" class="w-8 h-8 transition-transform duration-200 hover:scale-110" />
          <span class="text-xl font-bold text-ctf-text">
            <span class="text-ctf-primary">Codec</span>
          </span>
        </div>
        <div class="flex items-center space-x-2">
          <router-link
            v-for="item in navItems"
            :key="item.path"
            :to="item.path"
            class="px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 hover:scale-105 active:scale-95"
            :class="isActive(item.path) ? 'bg-ctf-primary/20 text-ctf-primary' : 'text-ctf-muted hover:text-ctf-text hover:bg-ctf-border/50'"
          >
            <span class="flex items-center space-x-2">
              <span v-html="item.icon"></span>
              <span>{{ item.name }}</span>
            </span>
          </router-link>
          <button
            @click="toggleLocale"
            class="px-3 py-2 rounded-lg text-sm font-medium bg-ctf-border/50 text-ctf-muted hover:text-ctf-text hover:bg-ctf-border transition-all duration-200 hover:scale-105 active:scale-95"
            :title="locale === 'en' ? 'Switch to Chinese' : '切换到英文'"
          >
            <span class="flex items-center space-x-1">
              <svg class="w-4 h-4 transition-transform duration-300" :class="{ 'rotate-180': locale === 'zh' }" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9c1.657 0 3-4.03 3-9s-1.343-9-3-9m0 18c-1.657 0-3-4.03-3-9s1.343-9 3-9m-9 9a9 9 0 019-9"/>
              </svg>
              <span>{{ locale === 'en' ? '中文' : 'EN' }}</span>
            </span>
          </button>
        </div>
      </div>
    </div>
  </nav>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { useI18n } from '../i18n'

const route = useRoute()
const { locale, toggleLocale, t } = useI18n()

const navItems = computed(() => [
  {
    name: t('nav.autoDecode'),
    path: '/',
    icon: '<svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 10V3L4 14h7v7l9-11h-7z"/></svg>'
  },
  {
    name: t('nav.manual'),
    path: '/manual',
    icon: '<svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"/><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"/></svg>'
  }
])

function isActive(path: string) {
  return route.path === path
}
</script>
