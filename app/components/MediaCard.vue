<script setup lang="ts">
import type { MediaItem } from '@/types/media'

const props = defineProps<{
  item: MediaItem
}>()
</script>

<template>
  <div class="cursor-pointer group">

    <!-- COVER IMAGE -->
    <div class="relative overflow-hidden rounded-md aspect-[2/3]">
      <!-- Menggunakan NuxtImg untuk optimasi gambar otomatis -->
      <NuxtImg
        :src="props.item.cover_image || 'https://placehold.co/400x600'"
        :alt="props.item.title"
        class="w-full h-full object-cover transition duration-300 group-hover:opacity-60"
        loading="lazy"
        width="400"
        height="600"
      />

      <!-- RATING BADGE -->
      <div
        v-if="props.item.average_rating"
        class="absolute bottom-2 left-2 bg-black bg-opacity-70 text-xs text-green-400 px-2 py-1 rounded flex items-center gap-1"
      >
        <!-- Star Icon dari Iconify -->
        <Icon name="ph:star-fill" class="w-3 h-3" />
        {{ Number(props.item.average_rating).toFixed(1) }}
      </div>
    </div>

    <!-- TITLE -->
    <h3
      class="mt-2 text-sm text-gray-200 truncate group-hover:text-white transition"
    >
      {{ props.item.title }}
    </h3>

  </div>
</template>