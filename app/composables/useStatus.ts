export const useStatus = () => {
  const getStatusColor = (status: string) => {
    const colors: Record<string, string> = {
      ongoing: 'bg-blue-500/20 text-blue-400 border-blue-500/50',
      completed: 'bg-green-500/20 text-green-400 border-green-500/50',
      hiatus: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/50'
    }
    return colors[status] || 'bg-slate-500/20 text-slate-400 border-slate-500/50'
  }

  return { getStatusColor }
}
