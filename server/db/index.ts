import Database from 'better-sqlite3'
import { drizzle } from 'drizzle-orm/better-sqlite3'
import * as schema from './schema'

const sqlite = new Database('hkstock.db')
export const db = drizzle(sqlite, { schema })

// 初始化数据库表
export function initDb() {
  sqlite.exec(`
    CREATE TABLE IF NOT EXISTS stocks (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      symbol TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL,
      market TEXT,
      market_type TEXT DEFAULT 'HK',
      listing_date TEXT,
      last_updated TEXT
    );

    CREATE TABLE IF NOT EXISTS ohlc (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      stock_id INTEGER REFERENCES stocks(id),
      date TEXT NOT NULL,
      open REAL,
      high REAL,
      low REAL,
      close REAL,
      volume INTEGER,
      amount REAL,
      UNIQUE(stock_id, date)
    );

    CREATE TABLE IF NOT EXISTS news_raw (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      stock_id INTEGER REFERENCES stocks(id),
      title TEXT NOT NULL,
      content TEXT,
      pub_date TEXT,
      source TEXT,
      url TEXT,
      created_at TEXT
    );

    CREATE TABLE IF NOT EXISTS layer1_results (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      news_id INTEGER REFERENCES news_raw(id),
      sentiment_label TEXT,
      summary TEXT,
      bullish_reasons TEXT,
      bearish_reasons TEXT,
      impact_type TEXT,
      processed_at TEXT
    );

    CREATE TABLE IF NOT EXISTS predictions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      stock_id INTEGER REFERENCES stocks(id),
      horizon TEXT,
      prediction TEXT,
      confidence REAL,
      created_at TEXT
    );

    CREATE INDEX IF NOT EXISTS idx_ohlc_stock_date ON ohlc(stock_id, date);
    CREATE INDEX IF NOT EXISTS idx_news_stock_date ON news_raw(stock_id, pub_date);
  `)
}

initDb()
