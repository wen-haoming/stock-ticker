import { sqliteTable, integer, real, text } from 'drizzle-orm/sqlite-core'

// 股票列表
export const stocks = sqliteTable('stocks', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  symbol: text('symbol').notNull().unique(), // 股票代码，如 00700 (港股)
  name: text('name').notNull(), // 股票名称，如 腾讯控股
  market: text('market'), // 主板/创业板/ETF
  marketType: text('market_type').default('HK'), // HK=港股, US=美股, CN=A股
  listingDate: text('listing_date'),
  lastUpdated: text('last_updated'),
})

// 日线行情
export const ohlc = sqliteTable('ohlc', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  stockId: integer('stock_id').references(() => stocks.id),
  date: text('date').notNull(), // YYYY-MM-DD
  open: real('open'),
  high: real('high'),
  low: real('low'),
  close: real('close'),
  volume: integer('volume'),
  amount: real('amount'),
})

// 新闻原始数据
export const newsRaw = sqliteTable('news_raw', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  stockId: integer('stock_id').references(() => stocks.id),
  title: text('title').notNull(),
  content: text('content'),
  pubDate: text('pub_date'),
  source: text('source'),
  url: text('url'),
  createdAt: text('created_at'),
})

// AI 分析结果
export const layer1Results = sqliteTable('layer1_results', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  newsId: integer('news_id').references(() => newsRaw.id),
  sentimentLabel: text('sentiment_label'), // bullish/bearish/neutral
  summary: text('summary'),
  bullishReasons: text('bullish_reasons'),
  bearishReasons: text('bearish_reasons'),
  impactType: text('impact_type'), // earnings/policy/management/competition
  processedAt: text('processed_at'),
})

// 预测结果
export const predictions = sqliteTable('predictions', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  stockId: integer('stock_id').references(() => stocks.id),
  horizon: text('horizon'), // T+1, T+3, T+5
  prediction: text('prediction'), // up/down
  confidence: real('confidence'),
  createdAt: text('created_at'),
})
