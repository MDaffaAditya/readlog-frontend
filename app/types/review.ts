export interface ReviewResponse {
  id: number
  user: string          
  username: string      
  user_id: number  
  user_avatar: string | null     
  content: string
  rating: number
  created_at: string
  comic?: number
  novel?: number
  comic_detail?: any    
  novel_detail?: any    
  likes_count: number
  is_liked: boolean
}