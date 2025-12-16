export const useRating = () => {
  const getRatingColor = (rating: number) => {
    if (rating >= 9) return 'text-green-400'
    if (rating >= 8) return 'text-blue-400'
    if (rating >= 7) return 'text-cyan-400'
    if (rating >= 6) return 'text-yellow-400'
    if (rating >= 5) return 'text-orange-400'
    return 'text-red-400'
  }

  const getRatingBg = (rating: number) => {
    if (rating >= 9) return 'bg-green-500/10 border-green-500/30'
    if (rating >= 8) return 'bg-blue-500/10 border-blue-500/30'
    if (rating >= 7) return 'bg-cyan-500/10 border-cyan-500/30'
    if (rating >= 6) return 'bg-yellow-500/10 border-yellow-500/30'
    if (rating >= 5) return 'bg-orange-500/10 border-orange-500/30'
    return 'bg-red-500/10 border-red-500/30'
  }

  const getRatingLabel = (rating: number) => {
    if (rating >= 9) return 'Masterpiece'
    if (rating >= 8) return 'Great'
    if (rating >= 7) return 'Good'
    if (rating >= 6) return 'Fine'
    if (rating >= 5) return 'Average'
    return 'Poor'
  }

  return { getRatingColor, getRatingBg, getRatingLabel }
}
