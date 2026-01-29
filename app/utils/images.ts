export const normalizeCover = (cover: string | null | undefined) => {
  if (!cover) return '/no-cover.png'
  
  const config = useRuntimeConfig()
  const apiBase = config.public.apiBase

  if (cover.startsWith('http')) return cover

  return `${apiBase}${cover}`
}