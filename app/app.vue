<script setup lang="ts">
// Ambil isLoading untuk mengunci tampilan saat refresh
const { isLoading } = useAuth()
const { show, message, type, confirmAction, close } = usePopup()
</script>

<template>
  <div v-if="isLoading" class="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950">
    <div class="flex flex-col items-center gap-3">
      <div class="h-10 w-10 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
      <p class="text-slate-400 text-sm animate-pulse">Loading data...</p>
    </div>
  </div>

  <template v-else>
    <NuxtLayout>
      <NuxtPage />
    </NuxtLayout>

    <div v-if="show" class="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
      <div class="bg-slate-900 border border-slate-700 rounded-xl p-6 w-full max-w-sm shadow-2xl">
        <h3
          class="text-lg font-semibold mb-3"
          :class="{
            'text-green-400': type === 'success',
            'text-red-400': type === 'error',
            'text-yellow-400': type === 'confirm'
          }"
        >
          {{
            type === 'success'
              ? 'Success'
              : type === 'error'
              ? 'Error'
              : 'Confirm'
          }}
        </h3>

        <p class="text-slate-300 mb-6">{{ message }}</p>

        <div class="flex justify-end gap-2">
          <button
            v-if="type === 'confirm'"
            @click="close"
            class="px-4 py-2 bg-slate-700 hover:bg-slate-600 rounded-lg text-white transition-colors"
          >
            Cancel
          </button>

          <button
            @click="
              type === 'confirm' && confirmAction
                ? (confirmAction(), close())
                : close()
            "
            class="px-4 py-2 rounded-lg text-white transition-colors"
            :class="{
              'bg-green-500 hover:bg-green-600': type === 'success',
              'bg-red-500 hover:bg-red-600': type === 'error',
              'bg-yellow-500 hover:bg-yellow-600': type === 'confirm'
            }"
          >
            {{ type === 'confirm' ? 'Yes' : 'OK' }}
          </button>
        </div>
      </div>
    </div>
  </template>
</template>