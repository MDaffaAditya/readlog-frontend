<script setup lang="ts">
import type { MediaItem } from '@/types/media'

const props = defineProps<{
  item: MediaItem
}>()

const detailLink = computed(() => {
  return `/${props.item.media_type}s/${props.item.id}`
})
</script>

<template>
  <NuxtLink :to="detailLink" class="group block cursor-pointer">

    <!-- COVER -->
    <div class="relative overflow-hidden rounded-md bg-gray-800 aspect-[2/3]">

      <NuxtImg
        :src="props.item.cover_image || '/placeholder-cover.png'"
        :alt="props.item.title"
        format="webp"
        quality="80"
        loading="lazy"
        sizes="(max-width: 640px) 50vw,
               (max-width: 1024px) 25vw,
               200px"
        class="
          w-full
          h-full
          object-cover
          transition
          duration-300
          group-hover:scale-105
          group-hover:opacity-80
        "
      />

      <!-- RATING -->
      <div
        v-if="props.item.average_rating"
        class="absolute bottom-2 left-2 bg-black/70 text-xs text-green-400 px-2 py-1 rounded"
      >
        ⭐ {{ Number(props.item.average_rating).toFixed(1) }}
      </div>
    </div>

    <!-- TITLE -->
    <h3
      class="mt-2 text-sm text-gray-200 truncate group-hover:text-white transition"
    >
      {{ props.item.title }}
    </h3>

  </NuxtLink>
</template>
