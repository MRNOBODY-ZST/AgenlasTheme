<script setup lang="ts">
import { ref } from 'vue'
import { Play } from '@lucide/vue'

const playing = ref(false)
const poster = import.meta.env.BASE_URL + 'media/apps/tutorial-dashboard.webp'
</script>

<template>
  <div class="tutorial-player">
    <iframe v-if="playing" src="https://www.youtube-nocookie.com/embed/TWdDZYNqlg4?autoplay=1"
      title="Admin Panel – Getting Started Tutorial" allow="autoplay; encrypted-media; picture-in-picture"
      referrerpolicy="strict-origin-when-cross-origin" allowfullscreen />
    <button v-else type="button" aria-label="Play the Admin Panel getting started tutorial" @click="playing = true">
      <img :src="poster" alt="" width="480" height="360" />
      <span><Play :size="21" fill="currentColor" /></span>
    </button>
    <a v-if="playing" href="https://www.youtube.com/watch?v=TWdDZYNqlg4" target="_blank" rel="noopener">Watch on YouTube ↗</a>
  </div>
</template>

<style scoped>
.tutorial-player { display: inline-block; width: 100%; height: 275px; position: relative; overflow: hidden; border-radius: 8px; background: #151515; }
.tutorial-player iframe, .tutorial-player button, .tutorial-player img { display: block; width: 100%; height: 100%; border: 0; }
.tutorial-player button { position: relative; }
.tutorial-player button img { object-fit: contain; }
.tutorial-player span { position: absolute; top: 50%; left: 50%; transform: translate(-50%, -50%); display: grid; place-items: center; width: 58px; height: 40px; border-radius: 11px; color: #fff; background: #dc2323; }
.tutorial-player a { position: absolute; bottom: 4px; right: 5px; border-radius: 4px; padding: 2px 5px; color: #fff; background: #111d; font-size: 11px; }
</style>
