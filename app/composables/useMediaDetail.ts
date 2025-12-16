export function useMediaDetail(fetcher: Function, id: string) {
  const imageLoaded = ref(false)
  const imageKey = ref(0)

  const { data, pending, error } = fetcher(id)

  watch(() => data.value?.cover, () => {
    imageLoaded.value = false
    imageKey.value++
  })

  return {
    data,
    pending,
    error,
    imageLoaded,
    imageKey
  }
}
