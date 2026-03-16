import { useState } from 'react'
import { Card, Select, Button, Spin, Space, Typography, Alert, Progress, List, Tag } from 'antd'
import { BulbOutlined, RobotOutlined, HistoryOutlined, ThunderboltOutlined } from '@ant-design/icons'

const { Text } = Typography

interface Prediction {
  horizon: string
  prediction: 'up' | 'down' | 'neutral'
  confidence: number
  reason?: string
}

interface SimilarDay {
  date: string
  similarity: number
  priceChange: number
  description: string
}

interface AIPanelProps {
  predictions?: Prediction[]
  similarDays?: SimilarDay[]
  aiAnalysis?: string
  loading?: boolean
  onAnalyze: (startDate: string, endDate: string) => void
}

export default function AIPanel({ 
  predictions = [], 
  similarDays = [],
  aiAnalysis,
  loading = false,
  onAnalyze 
}: AIPanelProps) {
  const [selectedRange, setSelectedRange] = useState<string>('7d')

  const handleAnalyze = () => {
    const now = new Date()
    let days = 7
    if (selectedRange === '30d') days = 30
    if (selectedRange === '14d') days = 14
    
    const endDate = now.toISOString().split('T')[0]
    const startDate = new Date(now.getTime() - days * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
    
    onAnalyze(startDate, endDate)
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {/* AI 解读面板 */}
      <Card
        title={<Space><BulbOutlined /> AI 涨跌解读</Space>}
        extra={
          <Space>
            <Select
              value={selectedRange}
              onChange={setSelectedRange}
              style={{ width: 100 }}
              options={[
                { value: '7d', label: '最近7天' },
                { value: '14d', label: '最近14天' },
                { value: '30d', label: '最近30天' },
              ]}
            />
            <Button type="primary" icon={<RobotOutlined />} onClick={handleAnalyze} loading={loading}>
              分析
            </Button>
          </Space>
        }
      >
        {loading ? (
          <div style={{ textAlign: 'center', padding: 40 }}>
            <Spin size="large" />
            <div style={{ marginTop: 16 }}>AI 正在分析...</div>
          </div>
        ) : aiAnalysis ? (
          <div>
            <Alert 
              message={aiAnalysis} 
              type="info" 
              showIcon 
              style={{ whiteSpace: 'pre-wrap' }}
            />
          </div>
        ) : (
          <div style={{ textAlign: 'center', padding: 20, color: '#999' }}>
            <BulbOutlined style={{ fontSize: 32, marginBottom: 8 }} />
            <div>选择日期范围，点击"分析"获取 AI 解读</div>
          </div>
        )}
      </Card>

      {/* 预测面板 */}
      <Card
        title={<Space><ThunderboltOutlined /> 趋势预测</Space>}
      >
        {predictions.length > 0 ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {predictions.map((p, i) => (
              <div key={i}>
                <Space>
                  <Text>{p.horizon}</Text>
                  <Tag color={p.prediction === 'up' ? 'red' : p.prediction === 'down' ? 'green' : 'default'}>
                    {p.prediction === 'up' ? '↑ 上涨' : p.prediction === 'down' ? '↓ 下跌' : '→ 持平'}
                  </Tag>
                  <Text type="secondary">置信度: {Math.round(p.confidence * 100)}%</Text>
                </Space>
                <Progress 
                  percent={Math.round(p.confidence * 100)} 
                  strokeColor={p.prediction === 'up' ? '#f5222d' : p.prediction === 'down' ? '#52c41a' : '#1890ff'}
                  size="small"
                  style={{ marginTop: 4 }}
                />
              </div>
            ))}
          </div>
        ) : (
          <div style={{ textAlign: 'center', padding: 20, color: '#999' }}>
            <ThunderboltOutlined style={{ fontSize: 32, marginBottom: 8 }} />
            <div>暂无预测数据</div>
          </div>
        )}
      </Card>

      {/* 相似历史事件 */}
      <Card
        title={<Space><HistoryOutlined /> 相似历史事件</Space>}
      >
        {similarDays.length > 0 ? (
          <List
            size="small"
            dataSource={similarDays}
            renderItem={(item: SimilarDay) => (
              <List.Item>
                <Space>
                  <Tag>{item.date}</Tag>
                  <Text>相似度: {Math.round(item.similarity * 100)}%</Text>
                  <Tag color={item.priceChange > 0 ? 'red' : 'green'}>
                    {item.priceChange > 0 ? '+' : ''}{item.priceChange.toFixed(2)}%
                  </Tag>
                </Space>
              </List.Item>
            )}
          />
        ) : (
          <div style={{ textAlign: 'center', padding: 20, color: '#999' }}>
            <HistoryOutlined style={{ fontSize: 32, marginBottom: 8 }} />
            <div>暂无相似事件</div>
          </div>
        )}
      </Card>
    </div>
  )
}
