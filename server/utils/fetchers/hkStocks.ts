// 港股数据抓取工具
// 数据源: 新浪财经、东方财富

import * as cheerio from 'cheerio'

const SINA_HK_STOCK = 'https://finance.sina.com.cn/stock/'
const SINA_HK_QUOTE = 'https://hq.sinajs.cn/list=hk'

interface HKStockPrice {
  symbol: string
  name: string
  price: number
  change: number
  changePercent: number
  open: number
  high: number
  low: number
  volume: number
  amount: number
  buy: number
  sell: number
}

/**
 * 获取港股实时行情
 * 新浪财经接口
 */
export async function fetchHKStockPrice(symbol: string): Promise<HKStockPrice | null> {
  try {
    // 新浪财经港股实时行情
    const url = `${SINA_HK_QUOTE}=hk${symbol}`
    const response = await fetch(url, {
      headers: {
        'Referer': 'https://finance.sina.com.cn/',
      }
    })
    const text = await response.text()
    
    // 解析: var hq_str_hk00700="腾讯控股,385.600,388.000,380.200,385.600,388.000,380.200,381.000,381.000,385.600,385.600,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,2026-03-16 15:30:00,0,0,0,0,0,0,0,0";
    const match = text.match(/="([^"]+)"/)
    if (!match) return null
    
    const data = match[1].split(',')
    if (data.length < 30) return null
    
    return {
      symbol,
      name: data[0],
      open: parseFloat(data[1]) || 0,
      high: parseFloat(data[2]) || 0,
      low: parseFloat(data[3]) || 0,
      close: parseFloat(data[4]) || 0,
      buy: parseFloat(data[5]) || 0,
      sell: parseFloat(data[6]) || 0,
      volume: parseInt(data[7]) || 0,
      amount: parseFloat(data[8]) || 0,
      price: parseFloat(data[9]) || 0,
      change: parseFloat(data[10]) || 0,
      changePercent: parseFloat(data[11]) || 0,
    }
  } catch (error) {
    console.error(`Fetch HK stock ${symbol} error:`, error)
    return null
  }
}

/**
 * 获取港股历史K线数据
 * 东方财富接口
 */
export async function fetchHKStockHistory(
  symbol: string, 
  startDate: string, 
  endDate: string
): Promise<any[]> {
  try {
    // 东方财富港股K线接口
    const url = `https://push2his.eastmoney.com/api/qt/stock/kline/get`
    const params = new URLSearchParams({
      fields1: 'f1,f2,f3,f4,f5,f6',
      fields2: 'f51,f52,f53,f54,f55,f56,f57,f58,f59,f60,f61',
      klt: '101', // 日K
      fqt: '0',   // 不复权
      secid: `116.${symbol}`, // 港股
      beg: startDate.replace(/-/g, ''),
      end: endDate.replace(/-/g, ''),
    })
    
    const response = await fetch(`${url}?${params}`)
    const json = await response.json()
    
    if (!json.data?.klines) return []
    
    return json.data.klines.map((line: string) => {
      const parts = line.split(',')
      return {
        date: parts[0],
        open: parseFloat(parts[1]),
        close: parseFloat(parts[2]),
        high: parseFloat(parts[3]),
        low: parseFloat(parts[4]),
        volume: parseInt(parts[5]),
        amount: parseFloat(parts[6]),
      }
    })
  } catch (error) {
    console.error(`Fetch HK stock history ${symbol} error:`, error)
    return []
  }
}

/**
 * 搜索港股
 */
export async function searchHKStocks(keyword: string): Promise<any[]> {
  try {
    const url = `https://searchapi.eastmoney.com/api/suggest/get`
    const params = new URLSearchParams({
      input: keyword,
      type: '14', // 港股
      count: '10',
    })
    
    const response = await fetch(`${url}?${params}`)
    const json = await response.json()
    
    if (!json.DATA) return []
    
    return json.DATA.map((item: any) => ({
      symbol: item.CODE,
      name: item.NAME,
      market: item.MARKET,
    }))
  } catch (error) {
    console.error('Search HK stocks error:', error)
    return []
  }
}

/**
 * 获取港股新闻
 */
export async function fetchHKStockNews(symbol: string): Promise<any[]> {
  try {
    // 新浪财经港股新闻
    const url = `${SINA_HK_STOCK}hk/${symbol}.shtml`
    const response = await fetch(url)
    const html = await response.text()
    const $ = cheerio.load(html)
    
    const news: any[] = []
    
    $('.news_list li, .artical-list li').each((_, el) => {
      const title = $(el).find('a').text()
      const href = $(el).find('a').attr('href')
      const time = $(el).find('.time').text()
      
      if (title && href) {
        news.push({
          title: title.trim(),
          url: href,
          pubDate: time || new Date().toISOString(),
          source: '新浪财经',
        })
      }
    })
    
    return news.slice(0, 20)
  } catch (error) {
    console.error(`Fetch HK stock news ${symbol} error:`, error)
    return []
  }
}
