import { useState, useEffect } from 'react'
import { Layout, Input, Card, List, Spin, Typography, Space, Tag, Row, Col } from 'antd'
import { SearchOutlined, LineChartOutlined, FileTextOutlined, BulbOutlined } from '@ant-design/icons'
import { useStockStore } from './stores/stockStore'
import { fetchStocks, fetchOhlc } from './services/api'
import './App.css'

const { Header, Content, Sider } = Layout
const { Title, Text } = Typography

function App() {
  const { stocks, setStocks, selectedStock, selectStock, ohlcData, setOhlcData, loading, setLoading } = useStockStore()
  const [searchText, setSearchText] = useState('')

  // 加载股票列表
  useEffect(() => {
    loadStocks()
  }, [])

  // 加载选中股票的OHLC数据
  useEffect(() => {
    if (selectedStock) {
      loadOhlcData(selectedStock.symbol)
    }
  }, [selectedStock])

  const loadStocks = async (search?: string) => {
    setLoading(true)
    try {
      const data = await fetchStocks(search)
      setStocks(data)
    } catch (error) {
      console.error('Failed to load stocks:', error)
    } finally {
      setLoading(false)
    }
  }

  const loadOhlcData = async (symbol: string) => {
    setLoading(true)
    try {
      const data = await fetchOhlc(symbol)
      setOhlcData(data.data || [])
    } catch (error) {
      console.error('Failed to load OHLC data:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleSearch = (value: string) => {
    setSearchText(value)
    loadStocks(value)
  }

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Header style={{ background: '#001529', padding: '0 24px', display: 'flex', alignItems: 'center' }}>
        <Title level={4} style={{ color: '#fff', margin: 0, marginRight: 32 }}>
          📈 港股资讯看板
        </Title>
        <Input
          placeholder="搜索股票 (代码/名称)"
          prefix={<SearchOutlined />}
          style={{ width: 300 }}
          value={searchText}
          onChange={(e) => handleSearch(e.target.value)}
          onPressEnter={(e) => handleSearch((e.target as HTMLInputElement).value)}
        />
      </Header>
      
      <Layout>
        <Sider width={280} style={{ background: '#fff', borderRight: '1px solid #f0f0f0' }}>
          <div style={{ padding: 16 }}>
            <Text strong>股票列表</Text>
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
        
        <Content style={{ padding: '24px' }}>
          {selectedStock ? (
            <Row gutter={24}>
              <Col span={16}>
                <Card 
                  title={<Space><LineChartOutlined /> K线图</Space>}
                  style={{ marginBottom: 24 }}
                >
                  {ohlcData.length > 0 ? (
                    <div style={{ height: 400, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#999' }}>
                      K线图组件开发中...
                    </div>
                  ) : (
                    <div style={{ height: 400, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#999' }}>
                      暂无行情数据
                    </div>
                  )}
                </Card>
                
                <Card title={<Space><BulbOutlined /> AI 解读</Space>}>
                  <div style={{ color: '#999' }}>
                    选择日期区间，AI将分析涨跌原因...
                  </div>
                </Card>
              </Col>
              
              <Col span={8}>
                <Card 
                  title={<Space><FileTextOutlined /> 新闻资讯</Space>}
                  style={{ height: '100%' }}
                >
                  <div style={{ color: '#999' }}>
                    新闻数据开发中...
                  </div>
                </Card>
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
