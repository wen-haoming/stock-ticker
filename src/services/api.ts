const API_BASE = '/api'

export async function fetchStocks(search?: string) {
  const url = search ? `${API_BASE}/stocks?search=${encodeURIComponent(search)}` : `${API_BASE}/stocks`
  const res = await fetch(url)
  return res.json()
}

export async function fetchOhlc(symbol: string, start?: string, end?: string, limit = 365) {
  const params = new URLSearchParams()
  if (start) params.set('start', start)
  if (end) params.set('end', end)
  params.set('limit', String(limit))
  
  const res = await fetch(`${API_BASE}/stocks/${symbol}/ohlc?${params}`)
  return res.json()
}

export async function fetchNews(symbol: string, start?: string, end?: string) {
  const params = new URLSearchParams()
  if (start) params.set('start', start)
  if (end) params.set('end', end)
  
  const res = await fetch(`${API_BASE}/news/${symbol}?${params}`)
  return res.json()
}

export async function fetchPrediction(symbol: string) {
  const res = await fetch(`${API_BASE}/predict/${symbol}`)
  return res.json()
}
