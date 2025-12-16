<script setup lang="ts">
const { fetchUser } = useAuth()

// Auto-fetch user saat app load
onMounted(async () => {
  await fetchUser()
})
</script>

<template>
  <div class="min-h-screen bg-[#14181c] text-white">
    <Navbar />

    <main class="max-w-6xl mx-auto px-4 py-8">
      <slot />
    </main>

    <Footer />
  </div>
</template>
