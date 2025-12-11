<script setup lang="ts">
const { login } = useAuth()

const username = ref("")
const password = ref("")
const errorMsg = ref("")
const success = ref(false)

const handleLogin = async () => {
  try {
    await login(username.value, password.value)
    success.value = true
    errorMsg.value = ""
  } catch (e) {
    errorMsg.value = "Invalid username or password."
  }
}
</script>

<template>
  <div class="max-w-sm mx-auto mt-20 bg-[#2c3440] p-6 rounded-lg">
    <h1 class="text-xl font-semibold mb-4">Login</h1>

    <div class="flex flex-col gap-4">
      <input
        v-model="username"
        class="bg-[#1a1d23] p-2 rounded"
        placeholder="Username"
      />

      <input
        v-model="password"
        type="password"
        class="bg-[#1a1d23] p-2 rounded"
        placeholder="Password"
      />

      <button
        @click="handleLogin"
        class="bg-green-500 hover:bg-green-600 uppercase py-2 rounded mt-2"
      >
        Login
      </button>

      <p v-if="errorMsg" class="text-red-400 text-sm">{{ errorMsg }}</p>
      <p v-if="success" class="text-green-400 text-sm">Login successful!</p>
    </div>
  </div>
</template>
<style scoped></style>