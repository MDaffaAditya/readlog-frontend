<script setup lang="ts">
import { ref } from 'vue'

const { login, isAuthenticated } = useAuth()
const router = useRouter()

// Redirect if already logged in
if (isAuthenticated.value) {
  router.push('/')
}

// Form state
const username = ref('')
const password = ref('')
const error = ref('')
const loading = ref(false)

const handleLogin = async () => {
  if (!username.value || !password.value) {
    error.value = 'Please fill in all fields'
    return
  }

  loading.value = true
  error.value = ''

  try {
    await login(username.value, password.value)
    router.push('/') // Redirect to home after successful login
  } catch (err: any) {
    // ✅ Ambil error message dari response backend
    if (err?.response?.data?.detail) {
      error.value = err.response.data.detail
    } else if (err?.data?.detail) {
      error.value = err.data.detail
    } else if (err?.status === 401) {
      error.value = 'Invalid username or password'
    } else {
      error.value = 'Login failed. Please try again.'
    }
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div class="min-h-screen flex items-center justify-center bg-gradient-to-b from-slate-800 to-slate-900 px-4">
    <div class="w-full max-w-md">
      <!-- Card -->
      <div class="bg-slate-800 rounded-lg shadow-xl p-8 border border-slate-700">
        <!-- Logo & Title -->
        <div class="text-center mb-8">
          <div class="flex items-center justify-center gap-2 mb-2">
            <Icon name="heroicons:book-open" class="w-10 h-10 text-green-400" />
            <h1 class="text-3xl font-bold text-white">ReadLog</h1>
          </div>
          <p class="text-slate-400 text-sm">Sign in to your account</p>
        </div>

        <!-- Error Message -->
        <div v-if="error" class="mb-4 p-3 bg-red-500/10 border border-red-500/50 rounded text-red-400 text-sm">
          <Icon name="heroicons:exclamation-triangle" class="inline w-4 h-4 mr-2" />
          {{ error }}
        </div>

        <!-- Login Form -->
        <form @submit.prevent="handleLogin" class="space-y-4">
          <!-- Username -->
          <div>
            <label for="username" class="block text-sm font-medium text-slate-300 mb-2">
              Username
            </label>
            <input
              id="username"
              v-model="username"
              type="text"
              required
              class="w-full px-4 py-2 bg-slate-700 border border-slate-600 rounded text-white placeholder-slate-400 focus:outline-none focus:border-green-400 focus:ring-1 focus:ring-green-400 transition-colors"
              placeholder="Enter your username"
              :disabled="loading"
            />
          </div>

          <!-- Password -->
          <div>
            <label for="password" class="block text-sm font-medium text-slate-300 mb-2">
              Password
            </label>
            <input
              id="password"
              v-model="password"
              type="password"
              required
              class="w-full px-4 py-2 bg-slate-700 border border-slate-600 rounded text-white placeholder-slate-400 focus:outline-none focus:border-green-400 focus:ring-1 focus:ring-green-400 transition-colors"
              placeholder="Enter your password"
              :disabled="loading"
            />
          </div>

          <!-- Submit Button -->
          <button
            type="submit"
            :disabled="loading"
            class="w-full py-2.5 bg-green-500 hover:bg-green-400 disabled:bg-slate-600 disabled:cursor-not-allowed text-white font-medium rounded transition-colors flex items-center justify-center gap-2"
          >
            <Icon v-if="loading" name="line-md:loading-loop" class="w-5 h-5" />
            <span>{{ loading ? 'Signing in...' : 'Sign In' }}</span>
          </button>
        </form>

        <!-- Register Link -->
        <div class="mt-6 text-center text-sm text-slate-400">
          Don't have an account?
          <NuxtLink to="/register" class="text-green-400 hover:text-green-300 font-medium">
            Sign up
          </NuxtLink>
        </div>
      </div>

      <!-- Back to Home -->
      <div class="mt-4 text-center">
        <NuxtLink to="/" class="text-sm text-slate-400 hover:text-white transition-colors inline-flex items-center gap-1">
          <Icon name="heroicons:arrow-left" class="w-4 h-4" />
          Back to home
        </NuxtLink>
      </div>
    </div>
  </div>
</template>
