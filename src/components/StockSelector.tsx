import { useState, useEffect } from 'react'
import { Select, Spin, Empty } from 'antd'
import { SearchOutlined } from '@ant-design/icons'
import { fetchStocks } from '../services/api'

interface Stock {
  symbol: string
  name: string
  market?: string
}

interface StockSelectorProps {
  onSelect: (stock: Stock) => void
  value?: string
}

export default function StockSelector({ onSelect, value }: StockSelectorProps) {
  const [stocks, setStocks] = useState<Stock[]>([])
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    loadStocks()
  }, [])

  const loadStocks = async (search?: string) => {
    setLoading(true)
    try {
      const data = await fetchStocks(search)
      setStocks(data || [])
    } catch (error) {
      console.error('Failed to load stocks:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleSearch = (value: string) => {
    loadStocks(value)
  }

  const handleSelect = (symbol: string) => {
    const stock = stocks.find(s => s.symbol === symbol)
    if (stock) {
      onSelect(stock)
    }
  }

  return (
    <Select
      showSearch
      placeholder="搜索股票 (代码/名称)"
      suffixIcon={loading ? <Spin size="small" /> : <SearchOutlined />}
      value={value}
      onSearch={handleSearch}
      onSelect={handleSelect}
      style={{ width: 300 }}
      allowClear
      filterOption={false}
      notFoundContent={loading ? <Spin size="small" /> : <Empty description="未找到股票" />}
      options={stocks.map(s => ({
        value: s.symbol,
        label: (
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span>{s.name}</span>
            <span style={{ color: '#999' }}>{s.symbol}</span>
          </div>
        ),
      }))}
    />
  )
}
