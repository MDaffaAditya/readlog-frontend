export interface MediaItem {
  id: number
  title: string
  cover_image: string | null
  total_chapters: number
  total_volumes: number
  average_rating: number
  comic_type?: string
  novel_type?: string
  status: string
  genres?: Array<string | { name: string }> // Bisa array string atau array object
  release_year?: number
  media_type: string
}