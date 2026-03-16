import { db } from '../../db'
import { stocks, ohlc } from '../../db/schema'
import { eq, and, desc } from 'drizzle-orm'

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

  // 获取OHLC数据
  let dateCondition = undefined
  if (query.start && query.end) {
    dateCondition = and(
      gte(ohlc.date, query.start as string),
      lte(ohlc.date, query.end as string)
    )
  }

  const data = await db.select()
    .from(ohlc)
    .where(and(eq(ohlc.stockId, stock.id), dateCondition))
    .orderBy(desc(ohlc.date))
    .limit(Number(query.limit) || 365)

  return {
    symbol,
    name: stock.name,
    data: data.reverse() // 按时间正序
  }
})
