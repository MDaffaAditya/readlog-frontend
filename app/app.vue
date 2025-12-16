<script setup lang="ts">
const { fetchUser } = useAuth()

// Auto-fetch user saat app load
onMounted(async () => {
  await fetchUser()
})
</script>

<template>
  <NuxtLayout>
    <NuxtPage />
  </NuxtLayout>
</template>
