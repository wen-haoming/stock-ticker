import { db } from '../../db'
import { stocks, newsRaw, layer1Results } from '../../db/schema'
import { eq, desc, and, gte, lte, like, or } from 'drizzle-orm'

export default defineEventHandler(async (event) => {
  const symbol = event.context.params?.symbol
  const query = getQuery(event)
  
  if (!symbol) {
    throw createError({ statusCode: 400, message: 'Symbol required' })
  }

  // 获取股票ID
  const stock = await db.select().from(stocks).where(eq(stocks.symbol, symbol)).get()
  if (!stock) {
    throw createError({ statusCode: 404, message: 'Stock not found' })
  }

  // 构建查询条件
  const conditions = []
  conditions.push(eq(newsRaw.stockId, stock.id))
  
  if (query.start) {
    conditions.push(gte(newsRaw.pubDate, query.start as string))
  }
  if (query.end) {
    conditions.push(lte(newsRaw.pubDate, query.end as string))
  }
  if (query.sentiment) {
    // 需要通过 layer1Results 关联查询
  }
  if (query.impact) {
    // 需要通过 layer1Results 关联查询
  }

  // 查询新闻
  let newsQuery = db.select({
    id: newsRaw.id,
    title: newsRaw.title,
    content: newsRaw.content,
    pubDate: newsRaw.pubDate,
    source: newsRaw.source,
    url: newsRaw.url,
    sentiment: layer1Results.sentimentLabel,
    impactType: layer1Results.impactType,
    summary: layer1Results.summary,
  })
  .from(newsRaw)
  .leftJoin(layer1Results, eq(newsRaw.id, layer1Results.newsId))
  .where(and(...conditions))
  .orderBy(desc(newsRaw.pubDate))

  const limit = parseInt(query.limit as string) || 50
  const news = await newsQuery.limit(limit)

  // 获取有新闻的日期（用于K线图标记）
  const newsDates = [...new Set(news.map(n => n.pubDate?.split(' ')[0]).filter(Boolean))]

  return {
    symbol,
    name: stock.name,
    count: news.length,
    dates: newsDates,
    news
  }
})
