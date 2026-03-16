import { db } from '../../../db'
import { stocks, ohlc, newsRaw, layer1Results } from '../../../db/schema'
import { eq, desc, and, gte, lte } from 'drizzle-orm'

// MiniMax API 配置
const MINIMAX_API_KEY = process.env.MINIMAX_API_KEY || ''
const MINIMAX_BASE_URL = 'https://api.minimax.chat/v1'

// AI 分析
export default defineEventHandler(async (event) => {
  const symbol = event.context.params?.symbol
  const query = getQuery(event)
  const startDate = query.start as string
  const endDate = query.end as string
  
  if (!symbol || !startDate || !endDate) {
    throw createError({ statusCode: 400, message: 'Symbol, start and end date required' })
  }

  // 获取股票
  const stock = await db.select().from(stocks).where(eq(stocks.symbol, symbol)).get()
  if (!stock) {
    throw createError({ statusCode: 404, message: 'Stock not found' })
  }

  // 获取该日期区间的K线数据
  const ohlcData = await db.select()
    .from(ohlc)
    .where(and(
      eq(ohlc.stockId, stock.id),
      gte(ohlc.date, startDate),
      lte(ohlc.date, endDate)
    ))
    .orderBy(ohlc.date)

  // 获取该日期区间的新闻
  const news = await db.select({
    id: newsRaw.id,
    title: newsRaw.title,
    pubDate: newsRaw.pubDate,
    sentiment: layer1Results.sentimentLabel,
    summary: layer1Results.summary,
  })
  .from(newsRaw)
  .leftJoin(layer1Results, eq(newsRaw.id, layer1Results.newsId))
  .where(and(
    eq(newsRaw.stockId, stock.id),
    gte(newsRaw.pubDate, startDate),
    lte(newsRaw.pubDate, endDate)
  ))
  .orderBy(desc(newsRaw.pubDate))

  // 计算涨跌幅
  if (ohlcData.length < 2) {
    return {
      analysis: '数据不足，无法分析',
      predictions: [],
      similarDays: []
    }
  }

  const firstPrice = ohlcData[0].close
  const lastPrice = ohlcData[ohlcData.length - 1].close
  const changePercent = ((lastPrice - firstPrice) / firstPrice * 100).toFixed(2)

  // 如果有 MiniMax API Key，使用 AI 分析
  if (MINIMAX_API_KEY) {
    try {
      const prompt = `
你是一个专业的股票分析师。请分析以下股票在过去一段时间的走势和相关新闻：

股票: ${stock.name} (${symbol})
分析区间: ${startDate} 至 ${endDate}
涨跌幅: ${changePercent}%

K线数据 (开盘-收盘-最高-最低):
${ohlcData.slice(0, 10).map(d => `${d.date}: ${d.open}-${d.close} (高:${d.high} 低:${d.low})`).join('\n')}

新闻标题:
${news.map(n => `- ${n.pubDate}: ${n.title} (${n.sentiment || '未分析'})`).join('\n')}

请分析:
1. 这段时间涨跌的主要原因是什么？
2. 哪些新闻对股价影响最大？
3. 未来可能的走势如何？

请用简洁的中文回答。
`

      const response = await fetch(`${MINIMAX_BASE_URL}/text/chatcompletion_v2`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${MINIMAX_API_KEY}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: 'abab6.5s-chat',
          messages: [
            { role: 'system', content: '你是一个专业的股票分析师，擅长分析股票走势和相关新闻的影响。' },
            { role: 'user', content: prompt }
          ]
        })
      })

      const result = await response.json()
      
      return {
        analysis: result.choices?.[0]?.message?.content || 'AI分析失败',
        predictions: generatePredictions(ohlcData, news),
        similarDays: []
      }
    } catch (error) {
      console.error('AI analysis error:', error)
    }
  }

  // 如果没有 API Key，使用简单的规则分析
  const bullishNews = news.filter(n => n.sentiment === 'bullish').length
  const bearishNews = news.filter(n => n.sentiment === 'bearish').length
  
  let analysis = `在 ${startDate} 至 ${endDate} 期间，${stock.name} (${symbol}) 涨跌幅度为 ${changePercent}%。`
  
  if (bullishNews > bearishNews) {
    analysis += `期间有 ${bullishNews} 条利好新闻，利空新闻 ${bearishNews} 条，整体偏多。`
  } else if (bearishNews > bullishNews) {
    analysis += `期间有 ${bearishNews} 条利空新闻，利好新闻 ${bullishNews} 条，整体偏空。`
  } else {
    analysis += `利好和利空新闻数量相当，市场处于观望状态。`
  }

  return {
    analysis,
    predictions: generatePredictions(ohlcData, news),
    similarDays: []
  }
})

// 生成简单的预测
function generatePredictions(ohlcData: any[], news: any[]) {
  if (ohlcData.length < 5) return []

  // 简单的技术指标计算
  const recentPrices = ohlcData.slice(-5).map(d => d.close)
  const avgPrice = recentPrices.reduce((a, b) => a + b, 0) / recentPrices.length
  const lastPrice = recentPrices[recentPrices.length - 1]
  const trend = lastPrice > avgPrice ? 'up' : lastPrice < avgPrice ? 'down' : 'neutral'

  // 新闻情绪
  const bullishNews = news.filter(n => n.sentiment === 'bullish').length
  const bearishNews = news.filter(n => n.sentiment === 'bearish').length
  const sentiment = bullishNews > bearishNews ? 'up' : bearishNews > bullishNews ? 'down' : 'neutral'
 bullishNews > bearishNews ? 'up' : bearishNews > bullishNews ? 'down' : 'neutral'

  // 综合判断
  const finalPrediction = trend === sentiment ? trend : (trend === 'neutral' ? sentiment : 'neutral')
  const confidence = 0.5 + (Math.abs(bullishNews - bearishNews) / 10) * 0.3

  return [
    { horizon: 'T+1', prediction: finalPrediction, confidence: Math.min(0.9, confidence) },
    { horizon: 'T+3', prediction: finalPrediction, confidence: Math.min(0.8, confidence - 0.1) },
    { horizon: 'T+5', prediction: finalPrediction, confidence: Math.min(0.7, confidence - 0.2) },
  ]
}
