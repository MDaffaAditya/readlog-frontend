export interface ReviewResponse {
  id: number
  user: string
  content: string
  rating: number
  created_at: string
  comic?: number
  novel?: number
}