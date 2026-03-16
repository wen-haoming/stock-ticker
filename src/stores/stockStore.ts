import { create } from 'zustand'

interface Stock {
  symbol: string
  name: string
  market?: string
}

interface OHLCData {
  date: string
  open: number
  high: number
  low: number
  close: number
  volume: number
}

interface NewsItem {
  id: number
  title: string
  content: string
  pubDate: string
  source: string
  sentiment?: string
  impactType?: string
}

interface StockStore {
  // 状态
  stocks: Stock[]
  selectedStock: Stock | null
  ohlcData: OHLCData[]
  news: NewsItem[]
  loading: boolean
  
  // Actions
  setStocks: (stocks: Stock[]) => void
  selectStock: (stock: Stock | null) => void
  setOhlcData: (data: OHLCData[]) => void
  setNews: (news: NewsItem[]) => void
  setLoading: (loading: boolean) => void
}

export const useStockStore = create<StockStore>((set) => ({
  stocks: [],
  selectedStock: null,
  ohlcData: [],
  news: [],
  loading: false,
  
  setStocks: (stocks) => set({ stocks }),
  selectStock: (stock) => set({ selectedStock: stock }),
  setOhlcData: (data) => set({ ohlcData: data }),
  setNews: (news) => set({ news }),
  setLoading: (loading) => set({ loading }),
}))
