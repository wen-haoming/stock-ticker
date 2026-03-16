const API_BASE = '/api'

// 股票相关
export async function fetchStocks(search?: string) {
  const url = search ? `${API_BASE}/stocks?search=${encodeURIComponent(search)}` : `${API_BASE}/stocks`
  const res = await fetch(url)
  return res.json()
}

export async function fetchStockPrice(symbol: string) {
  const res = await fetch(`${API_BASE}/stocks/${symbol}/price`)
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

// 新闻相关
export async function fetchNews(symbol: string, start?: string, end?: string, limit = 50) {
  const params = new URLSearchParams()
  if (start) params.set('start', start)
  if (end) params.set('end', end)
  params.set('limit', String(limit))
  
  const res = await fetch(`${API_BASE}/news/${symbol}?${params}`)
  return res.json()
}

// AI 分析
export async function fetchAnalysis(symbol: string, start: string, end: string) {
  const res = await fetch(`${API_BASE}/analysis/${symbol}?start=${start}&end=${end}`)
  return res.json()
}

// 预测
export async function fetchPrediction(symbol: string) {
  const res = await fetch(`${API_BASE}/predict/${symbol}`)
  return res.json()
}

// 初始化种子数据
export async function seedStocks() {
  const res = await fetch(`${API_BASE}/stocks/seed`, { method: 'POST' })
  return res.json()
}
