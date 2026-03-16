import { useState, useEffect } from 'react'
import { Layout, Spin, Typography, Space, Tag, Row, Col, Button, DatePicker, message, Card, List } from 'antd'
import { LineChartOutlined, ReloadOutlined } from '@ant-design/icons'
import dayjs from 'dayjs'
import { useStockStore } from './stores/stockStore'
import { fetchStocks, fetchOhlc, fetchNews, fetchAnalysis, seedStocks } from './services/api'
import CandlestickChart from './components/CandlestickChart'
import NewsPanel from './components/NewsPanel'
import AIPanel from './components/AIPanel'
import StockSelector from './components/StockSelector'
import './App.css'

const { Header, Content, Sider } = Layout
const { Title, Text } = Typography
const { RangePicker } = DatePicker

interface NewsItem {
  id: number
  title: string
  content?: string
  pubDate: string
  source: string
  url?: string
  sentiment?: 'bullish' | 'bearish' | 'neutral'
  impactType?: string
}

interface AnalysisResult {
  analysis: string
  predictions: Array<{
    horizon: string
    prediction: 'up' | 'down' | 'neutral'
    confidence: number
  }>
  similarDays: Array<{
    date: string
    similarity: number
    priceChange: number
  }>
}

function App() {
  const { stocks, setStocks, selectedStock, selectStock, ohlcData, setOhlcData, news, setNews, loading, setLoading } = useStockStore()
  const [aiAnalysis, setAiAnalysis] = useState<string>('')
  const [predictions, setPredictions] = useState<any[]>([])
  const [similarDays, setSimilarDays] = useState<any[]>([])
  const [analyzing, setAnalyzing] = useState(false)
  const [dateRange, setDateRange] = useState<[string, string]>([
    dayjs().subtract(30, 'day').format('YYYY-MM-DD'),
    dayjs().format('YYYY-MM-DD')
  ])

  // 加载股票列表
  useEffect(() => {
    loadStocks()
  }, [])

  // 加载选中股票的OHLC数据
  useEffect(() => {
    if (selectedStock) {
      loadOhlcData(selectedStock.symbol)
      loadNews(selectedStock.symbol)
    }
  }, [selectedStock])

  const loadStocks = async () => {
    setLoading(true)
    try {
      const data = await fetchStocks()
      if (Array.isArray(data) && data.length === 0) {
        // 尝试初始化种子数据
        await seedStocks()
        const retryData = await fetchStocks()
        setStocks(retryData)
      } else {
        setStocks(data)
      }
    } catch (error) {
      console.error('Failed to load stocks:', error)
    } finally {
      setLoading(false)
    }
  }

  const loadOhlcData = async (symbol: string) => {
    setLoading(true)
    try {
      const data = await fetchOhlc(symbol, dateRange[0], dateRange[1])
      setOhlcData(data.data || [])
    } catch (error) {
      console.error('Failed to load OHLC data:', error)
    } finally {
      setLoading(false)
    }
  }

  const loadNews = async (symbol: string) => {
    try {
      const data = await fetchNews(symbol, dateRange[0], dateRange[1])
      setNews(data.news || [])
    } catch (error) {
      console.error('Failed to load news:', error)
    }
  }

  const handleAnalyze = async (startDate: string, endDate: string) => {
    if (!selectedStock) return
    
    setAnalyzing(true)
    try {
      const result: AnalysisResult = await fetchAnalysis(selectedStock.symbol, startDate, endDate)
      setAiAnalysis(result.analysis || '')
      setPredictions(result.predictions || [])
      setSimilarDays(result.similarDays || [])
    } catch (error) {
      console.error('Failed to analyze:', error)
      message.error('分析失败')
    } finally {
      setAnalyzing(false)
    }
  }

  const handleDateRangeChange = (dates: any, dateStrings: [string, string]) => {
    if (dates) {
      setDateRange(dateStrings)
      if (selectedStock) {
        loadOhlcData(selectedStock.symbol)
        loadNews(selectedStock.symbol)
      }
    }
  }

  const handleStockSelect = (stock: { symbol: string; name: string }) => {
    selectStock(stock)
    setAiAnalysis('')
    setPredictions([])
    setSimilarDays([])
  }

  // 转换新闻数据格式
  const newsWithDate: NewsItem[] = news.map((n: any) => ({
    ...n,
    pubDate: n.pubDate || ''
  }))

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Header style={{ background: '#001529', padding: '0 24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <Title level={4} style={{ color: '#fff', margin: 0 }}>
          📈 港股资讯看板
        </Title>
        <Space>
          <StockSelector onSelect={handleStockSelect} value={selectedStock?.symbol} />
          <Button icon={<ReloadOutlined />} onClick={loadStocks} shape="circle" />
        </Space>
      </Header>
      
      <Layout>
        <Sider width={280} style={{ background: '#fff', borderRight: '1px solid #f0f0f0' }}>
          <div style={{ padding: 16, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Text strong>股票列表</Text>
            <Tag>{stocks.length}</Tag>
          </div>
          <Spin spinning={loading}>
            <List
              dataSource={stocks}
              renderItem={(stock) => (
                <List.Item
                  style={{ 
                    cursor: 'pointer', 
                    padding: '12px 16px',
                    background: selectedStock?.symbol === stock.symbol ? '#e6f7ff' : 'transparent'
                  }}
                  onClick={() => selectStock(stock)}
                >
                  <List.Item.Meta
                    title={stock.name}
                    description={
                      <Space>
                        <Tag>{stock.symbol}</Tag>
                        {stock.market && <Tag color="blue">{stock.market}</Tag>}
                      </Space>
                    }
                  />
                </List.Item>
              )}
            />
          </Spin>
        </Sider>
        
        <Content style={{ padding: '24px', background: '#f5f5f5' }}>
          {selectedStock ? (
            <Row gutter={[24, 24]}>
              <Col span={24}>
                <Card 
                  title={
                    <Space>
                      <LineChartOutlined />
                      {selectedStock.name} ({selectedStock.symbol})
                      <RangePicker 
                        value={[dayjs(dateRange[0]), dayjs(dateRange[1])]}
                        onChange={handleDateRangeChange}
                        allowClear={false}
                      />
                    </Space>
                  }
                >
                  {ohlcData.length > 0 ? (
                    <CandlestickChart 
                      data={ohlcData} 
                      news={news.map((n: any) => ({ 
                        date: n.pubDate?.split(' ')[0] || '', 
                        title: n.title,
                        sentiment: n.sentiment,
                        impactType: n.impactType
                      }))}
                      onDateClick={(date) => {
                        console.log('Date clicked:', date)
                      }}
                    />
                  ) : (
                    <div style={{ height: 400, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#999' }}>
                      {loading ? <Spin /> : '暂无行情数据'}
                    </div>
                  )}
                </Card>
              </Col>
              
              <Col span={24}>
                <Row gutter={24}>
                  <Col span={16}>
                    <AIPanel 
                      predictions={predictions}
                      similarDays={similarDays}
                      aiAnalysis={aiAnalysis}
                      loading={analyzing}
                      onAnalyze={handleAnalyze}
                    />
                  </Col>
                  
                  <Col span={8}>
                    <NewsPanel 
                      news={newsWithDate}
                      onNewsClick={(news) => {
                        console.log('News clicked:', news)
                      }}
                    />
                  </Col>
                </Row>
              </Col>
            </Row>
          ) : (
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', color: '#999' }}>
              <Space direction="vertical" align="center">
                <LineChartOutlined style={{ fontSize: 64 }} />
                <Text>请选择一只股票开始分析</Text>
              </Space>
            </div>
          )}
        </Content>
      </Layout>
    </Layout>
  )
}

export default App
