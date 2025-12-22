<script setup lang="ts">
const { fetchUser } = useAuth()

onMounted(async () => {
  await fetchUser()
})
</script>

<template>
  <div class="min-h-screen bg-slate-900 text-white">
    <Navbar />

    <main class="max-w-6xl mx-auto px-4 py-8">
      <slot />
    </main>

    <Footer />
  </div>
</template>
