import { nitroApp } from 'nitropack'

// 导入路由
import './routes/stocks/index'
import './routes/stocks/[symbol]/ohlc'
import './routes/news/[symbol]/index'
import './routes/analysis/[symbol]/index'

export default nitroApp
