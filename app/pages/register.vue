<script setup lang="ts">
import { ref } from 'vue'

const { register, isAuthenticated } = useAuth()
const router = useRouter()

// Redirect if already logged in
if (isAuthenticated.value) {
  router.push('/')
}

// Form state
const username = ref('')
const email = ref('')
const password = ref('')
const confirmPassword = ref('')
const error = ref('')
const loading = ref(false)
const success = ref(false)

const handleRegister = async () => {
  // Validation
  if (!username.value || !email.value || !password.value || !confirmPassword.value) {
    error.value = 'Please fill in all fields'
    return
  }

  if (password.value !== confirmPassword.value) {
    error.value = 'Passwords do not match'
    return
  }

  if (password.value.length < 8) {
    error.value = 'Password must be at least 8 characters'
    return
  }

  loading.value = true
  error.value = ''

  try {
    await register(username.value, email.value, password.value)
    success.value = true
    
    // Redirect to login after 2 seconds
    setTimeout(() => {
      router.push('/login')
    }, 2000)
  } catch (err: any) {
    error.value = err.message || 'Registration failed'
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
          <p class="text-slate-400 text-sm">Create your account</p>
        </div>

        <!-- Success Message -->
        <div v-if="success" class="mb-4 p-3 bg-green-500/10 border border-green-500/50 rounded text-green-400 text-sm">
          <Icon name="heroicons:check-circle" class="inline w-4 h-4 mr-2" />
          Account created! Redirecting to login...
        </div>

        <!-- Error Message -->
        <div v-if="error" class="mb-4 p-3 bg-red-500/10 border border-red-500/50 rounded text-red-400 text-sm">
          <Icon name="heroicons:exclamation-triangle" class="inline w-4 h-4 mr-2" />
          {{ error }}
        </div>

        <!-- Register Form -->
        <form @submit.prevent="handleRegister" class="space-y-4">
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
              placeholder="Choose a username"
              :disabled="loading || success"
            />
          </div>

          <!-- Email -->
          <div>
            <label for="email" class="block text-sm font-medium text-slate-300 mb-2">
              Email
            </label>
            <input
              id="email"
              v-model="email"
              type="email"
              required
              class="w-full px-4 py-2 bg-slate-700 border border-slate-600 rounded text-white placeholder-slate-400 focus:outline-none focus:border-green-400 focus:ring-1 focus:ring-green-400 transition-colors"
              placeholder="Enter your email"
              :disabled="loading || success"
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
              placeholder="Create a password (min. 8 characters)"
              :disabled="loading || success"
            />
          </div>

          <!-- Confirm Password -->
          <div>
            <label for="confirm-password" class="block text-sm font-medium text-slate-300 mb-2">
              Confirm Password
            </label>
            <input
              id="confirm-password"
              v-model="confirmPassword"
              type="password"
              required
              class="w-full px-4 py-2 bg-slate-700 border border-slate-600 rounded text-white placeholder-slate-400 focus:outline-none focus:border-green-400 focus:ring-1 focus:ring-green-400 transition-colors"
              placeholder="Confirm your password"
              :disabled="loading || success"
            />
          </div>

          <!-- Submit Button -->
          <button
            type="submit"
            :disabled="loading || success"
            class="w-full py-2.5 bg-green-500 hover:bg-green-400 disabled:bg-slate-600 disabled:cursor-not-allowed text-white font-medium rounded transition-colors flex items-center justify-center gap-2"
          >
            <Icon v-if="loading" name="line-md:loading-loop" class="w-5 h-5" />
            <span>{{ loading ? 'Creating account...' : success ? 'Account created!' : 'Sign Up' }}</span>
          </button>
        </form>

        <!-- Login Link -->
        <div class="mt-6 text-center text-sm text-slate-400">
          Already have an account?
          <NuxtLink to="/login" class="text-green-400 hover:text-green-300 font-medium">
            Sign in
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