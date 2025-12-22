export interface ProfileUser {
  id: number
  username: string
  email: string
  date_joined: string
}

export interface ProfileStats {
  total_reviews: number
  average_rating_given: number
  comic_reviews: number
  novel_reviews: number
}

export interface ProfileMedia {
  id: number
  title: string
  type: string
  media_type: 'comic' | 'novel'
  cover_image: string | null
}

export interface ProfileReview {
  id: number
  rating: number
  content: string
  created_at: string
  media: ProfileMedia
}

export interface ProfileResponse {
  user: ProfileUser
  stats: ProfileStats
  reviews: ProfileReview[]
}