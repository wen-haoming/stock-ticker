import { useState } from 'react'
import { Card, List, Tag, Space, Input, Select, Typography, Empty } from 'antd'
import { FilterOutlined, ArrowUpOutlined, ArrowDownOutlined, MinusOutlined } from '@ant-design/icons'

const { Text } = Typography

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

interface NewsPanelProps {
  news: NewsItem[]
  onNewsClick?: (news: NewsItem) => void
}

const impactTypes = [
  { value: 'earnings', label: '财报', color: 'gold' },
  { value: 'policy', label: '政策', color: 'blue' },
  { value: 'management', label: '管理层', color: 'purple' },
  { value: 'competition', label: '竞争', color: 'cyan' },
  { value: 'market', label: '市场', color: 'green' },
  { value: 'product', label: '产品', color: 'orange' },
]

const sentimentConfig = {
  bullish: { color: '#f5222d', icon: <ArrowUpOutlined />, label: '利好' },
  bearish: { color: '#52c41a', icon: <ArrowDownOutlined />, label: '利空' },
  neutral: { color: '#999', icon: <MinusOutlined />, label: '中性' },
}

export default function NewsPanel({ news, onNewsClick }: NewsPanelProps) {
  const [filterSentiment, setFilterSentiment] = useState<string | null>(null)
  const [filterImpact, setFilterImpact] = useState<string | null>(null)
  const [searchText, setSearchText] = useState('')

  const filteredNews = news.filter(item => {
    if (filterSentiment && item.sentiment !== filterSentiment) return false
    if (filterImpact && item.impactType !== filterImpact) return false
    if (searchText && !item.title.toLowerCase().includes(searchText.toLowerCase())) return false
    return true
  })

  return (
    <Card 
      size="small"
      title={
        <Space>
          <FilterOutlined />
          新闻资讯
          <Tag>{filteredNews.length}</Tag>
        </Space>
      }
      extra={
        <Space direction="vertical" size="small">
          <Input
            placeholder="搜索新闻"
            size="small"
            style={{ width: 150 }}
            value={searchText}
            onChange={e => setSearchText(e.target.value)}
          />
          <Space size="small">
            <Select
              placeholder="情感"
              size="small"
              style={{ width: 80 }}
              allowClear
              value={filterSentiment}
              onChange={setFilterSentiment}
              options={[
                { value: 'bullish', label: '利好' },
                { value: 'bearish', label: '利空' },
                { value: 'neutral', label: '中性' },
              ]}
            />
            <Select
              placeholder="类型"
              size="small"
              style={{ width: 80 }}
              allowClear
              value={filterImpact}
              onChange={setFilterImpact}
              options={impactTypes}
            />
          </Space>
        </Space>
      }
      style={{ height: '100%', overflow: 'hidden' }}
      bodyStyle={{ padding: 0, height: 'calc(100% - 57px)', overflow: 'auto' }}
    >
      {filteredNews.length === 0 ? (
        <Empty description="暂无新闻" style={{ padding: 40 }} />
      ) : (
        <List
          dataSource={filteredNews}
          renderItem={(item) => (
            <List.Item
              style={{ padding: '12px 16px', cursor: 'pointer' }}
              onClick={() => onNewsClick?.(item)}
            >
              <List.Item.Meta
                title={
                  <Space>
                    {item.sentiment && (
                      <Tag 
                        color={sentimentConfig[item.sentiment]?.color} 
                        icon={sentimentConfig[item.sentiment]?.icon}
                      >
                        {sentimentConfig[item.sentiment]?.label}
                      </Tag>
                    )}
                    {item.impactType && (
                      <Tag color={impactTypes.find(t => t.value === item.impactType)?.color}>
                        {impactTypes.find(t => t.value === item.impactType)?.label}
                      </Tag>
                    )}
                    <Text ellipsis style={{ maxWidth: 200 }}>{item.title}</Text>
                  </Space>
                }
                description={
                  <Space>
                    <Text type="secondary" style={{ fontSize: 12 }}>{item.pubDate}</Text>
                    <Text type="secondary" style={{ fontSize: 12 }}>{item.source}</Text>
                  </Space>
                }
              />
            </List.Item>
          )}
        />
      )}
    </Card>
  )
}
