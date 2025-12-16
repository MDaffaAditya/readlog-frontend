export function useShare() {
  const share = async (title: string) => {
    if (navigator.share) {
      await navigator.share({
        title,
        text: `Check out ${title} on ReadLog!`,
        url: window.location.href
      })
    } else {
      await navigator.clipboard.writeText(window.location.href)
      alert('Link copied!')
    }
  }

  return { share }
}
