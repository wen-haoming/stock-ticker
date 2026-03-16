import { db } from '../../db'
import { stocks } from '../../db/schema'
import { hkStocks } from '../../utils/hkStocks'

export default defineEventHandler(async (event) => {
  const method = event.method
  
  // GET /api/stocks/seed - 初始化港股数据
  if (method === 'POST' || (method === 'GET' && event.path.includes('seed'))) {
    // 检查是否已有数据
    const existing = await db.select().from(stocks).limit(1)
    if (existing.length > 0) {
      return { message: 'Stock data already exists', count: existing.length }
    }
    
    // 插入港股种子数据
    const inserted = await db.insert(stocks).values(
      hkStocks.map(s => ({
        symbol: s.symbol,
        name: s.name,
        market: s.market,
        marketType: 'HK',
      }))
    ).returning()
    
    return { message: 'HK stocks seeded', count: inserted.length }
  }
  
  // GET /api/stocks - 股票列表
  const query = getQuery(event)
  const search = query.search as string | undefined
  
  let result
  if (search) {
    result = await db.select()
      .from(stocks)
      .where(() => {
        // 模糊搜索
        return undefined // TODO: 实现模糊搜索
      })
      .limit(20)
  } else {
    result = await db.select().from(stocks).limit(50)
  }
  return result
})
