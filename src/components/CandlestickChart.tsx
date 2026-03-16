import { useEffect, useRef, useState } from 'react'
import * as d3 from 'd3'
import { Spin } from 'antd'

interface OHLCData {
  date: string
  open: number
  high: number
  low: number
  close: number
  volume: number
}

interface NewsItem {
  date: string
  title: string
  sentiment?: string
  impactType?: string
}

interface CandlestickChartProps {
  data: OHLCData[]
  news: NewsItem[]
  width?: number
  height?: number
  onDateClick?: (date: string) => void
}

export default function CandlestickChart({ 
  data, 
  news,
  width = 800, 
  height = 400,
  onDateClick 
}: CandlestickChartProps) {
  const svgRef = useRef<SVGSVGElement>(null)
  const [loading, setLoading] = useState(true)
  const [tooltip, setTooltip] = useState<{x: number, y: number, content: string} | null>(null)

  useEffect(() => {
    if (!data || data.length === 0) {
      setLoading(false)
      return
    }
    setLoading(true)
    drawChart()
    setLoading(false)
  }, [data, news])

  const drawChart = () => {
    if (!svgRef.current || data.length === 0) return

    const svg = d3.select(svgRef.current)
    svg.selectAll('*').remove()

    const margin = { top: 20, right: 60, bottom: 30, left: 60 }
    const chartWidth = width - margin.left - margin.right
    const chartHeight = height - margin.top - margin.bottom

    // 创建时间比例尺
    const xScale = d3.scaleTime()
      .domain([
        new Date(data[0].date),
        new Date(data[data.length - 1].date)
      ])
      .range([0, chartWidth])

    // 创建价格比例尺
    const yScale = d3.scaleLinear()
      .domain([
        d3.min(data, d => d.low)! * 0.99,
        d3.max(data, d => d.high)! * 1.01
      ])
      .range([chartHeight, 0])

    const g = svg.append('g')
      .attr('transform', `translate(${margin.left},${margin.top})`)

    // 绘制K线
    const candleWidth = Math.max(1, (chartWidth / data.length) * 0.7)

    // 影线
    g.selectAll('.wick')
      .data(data)
      .enter()
      .append('line')
      .attr('class', 'wick')
      .attr('x1', d => xScale(new Date(d.date)))
      .attr('x2', d => xScale(new Date(d.date)))
      .attr('y1', d => yScale(d.high))
      .attr('y2', d => yScale(d.low))
      .attr('stroke', d => d.close >= d.open ? '#f5222d' : '#52c41a')
      .attr('stroke-width', 1)

    // 蜡烛体
    g.selectAll('.candle')
      .data(data)
      .enter()
      .append('rect')
      .attr('class', 'candle')
      .attr('x', d => xScale(new Date(d.date)) - candleWidth / 2)
      .attr('y', d => yScale(Math.max(d.open, d.close)))
      .attr('width', candleWidth)
      .attr('height', d => Math.max(1, Math.abs(yScale(d.open) - yScale(d.close))))
      .attr('fill', d => d.close >= d.open ? '#f5222d' : '#52c41a')
      .attr('rx', 1)
      .style('cursor', 'pointer')
      .on('click', (_event, d) => {
        onDateClick?.(d.date)
      })
      .on('mouseenter', (event, d) => {
        const rect = (event.target as SVGRectElement).getBoundingClientRect()
        setTooltip({
          x: rect.left + rect.width / 2,
          y: rect.top,
          content: `${d.date}\n开盘: ${d.open}\n收盘: ${d.close}\n最高: ${d.high}\n最低: ${d.low}`
        })
      })
      .on('mouseleave', () => setTooltip(null))

    // X轴
    const xAxis = d3.axisBottom(xScale)
      .ticks(6)
      .tickFormat((d) => d3.timeFormat('%m/%d')(d as Date))

    g.append('g')
      .attr('transform', `translate(0,${chartHeight})`)
      .call(xAxis)
      .selectAll('text')
      .attr('fill', '#666')

    // Y轴
    const yAxis = d3.axisLeft(yScale)
      .ticks(6)
      .tickFormat((d) => (d as number).toFixed(2))

    g.append('g')
      .call(yAxis)
      .selectAll('text')
      .attr('fill', '#666')

    // 网格线
    g.append('g')
      .attr('class', 'grid')
      .attr('opacity', 0.1)
      .call(d3.axisLeft(yScale)
        .ticks(6)
        .tickSize(-chartWidth)
        .tickFormat(() => '')
      )

    // 绘制新闻热点
    const newsMap = new Map(news.map(n => [n.date, n]))
    
    data.forEach((d) => {
      const newsItem = newsMap.get(d.date)
      if (newsItem) {
        const x = xScale(new Date(d.date))
        const y = yScale(d.high) - 10
        
        // 新闻点
        g.append('circle')
          .attr('cx', x)
          .attr('cy', y)
          .attr('r', 6)
          .attr('fill', newsItem.sentiment === 'bullish' ? '#f5222d' : newsItem.sentiment === 'bearish' ? '#52c41a' : '#1890ff')
          .attr('stroke', '#fff')
          .attr('stroke-width', 2)
          .style('cursor', 'pointer')
          .on('mouseenter', () => {
            setTooltip({
              x: x + margin.left,
              y: y + margin.top,
              content: newsItem.title
            })
          })
          .on('mouseleave', () => setTooltip(null))
          .on('click', () => onDateClick?.(d.date))
      }
    })
  }

  if (loading) {
    return <div style={{ width, height, display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Spin /></div>
  }

  if (!data || data.length === 0) {
    return <div style={{ width, height, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#999' }}>暂无数据</div>
  }

  return (
    <div style={{ position: 'relative' }}>
      <svg ref={svgRef} width={width} height={height} />
      {tooltip && (
        <div style={{
          position: 'fixed',
          left: tooltip.x,
          top: tooltip.y - 10,
          transform: 'translate(-50%, -100%)',
          background: 'rgba(0,0,0,0.8)',
          color: '#fff',
          padding: '8px 12px',
          borderRadius: 4,
          fontSize: 12,
          whiteSpace: 'pre-line',
          zIndex: 1000,
          pointerEvents: 'none'
        }}>
          {tooltip.content}
        </div>
      )}
    </div>
  )
}
