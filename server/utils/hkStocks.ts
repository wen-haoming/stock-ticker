// 港股股票数据种子
// 常用港股股票列表

export const hkStocks = [
  // 蓝筹股
  { symbol: '00700', name: '腾讯控股', market: '主板' },
  { symbol: '09988', name: '阿里巴巴-SW', market: '主板' },
  { symbol: '00981', name: '中芯国际', market: '主板' },
  { symbol: '02318', name: '中国平安', market: '主板' },
  { symbol: '00939', name: '建设银行', market: '主板' },
  { symbol: '00981', name: '中移动', market: '主板' },
  { symbol: '00001', name: '长和', market: '主板' },
  { symbol: '00005', name: '汇丰控股', market: '主板' },
  { symbol: '00175', name: '吉利汽车', market: '主板' },
  { symbol: '02269', name: '药明生物', market: '主板' },
  
  // 热门科技股
  { symbol: '09618', name: '京东集团-SW', market: '主板' },
  { symbol: '09999', name: '网易-S', market: '主板' },
  { symbol: '09888', name: '百度集团-SW', market: '主板' },
  { symbol: '06618', name: '京东健康', market: '主板' },
  { symbol: '01024', name: '快手-W', market: '主板' },
  { symbol: '09626', name: '哔哩哔哩-W', market: '主板' },
  { symbol: '03690', name: '美团-W', market: '主板' },
  
  // 金融
  { symbol: '02333', name: '汽车之家-S', market: '主板' },
  { symbol: '01359', name: '中国信达', market: '主板' },
  { symbol: '03968', name: '招商银行', market: '主板' },
  
  // 医药
  { symbol: '02219', name: '金斯瑞生物科技', market: '创业板' },
  { symbol: '01548', name: '金斯瑞蓬勃生物', market: '主板' },
  { symbol: '01851', name: '石药集团', market: '主板' },
  
  // 新能源
  { symbol: '09698', name: '理想汽车-W', market: '主板' },
  { symbol: '09868', name: '小鹏汽车-W', market: '主板' },
  { symbol: '02567', name: '蔚来-SW', market: '主板' },
  
  // 房地产
  { symbol: '03333', name: '中国铁建', market: '主板' },
  { symbol: '01171', name: '华能国际', market: '主板' },
  
  // ETF
  { symbol: '02800', name: '盈富基金', market: 'ETF' },
  { symbol: '02828', name: '恒生中国企业', market: 'ETF' },
  { symbol: '03053', name: '南方A50', market: 'ETF' },
]

// 港股市场类型
export const marketTypes = {
  HK: '港股',
  US: '美股',
  CN: 'A股'
}

// 港股代码特点：
// - 5位数字代码
// - 以0开头通常是主板
// - 以8、9开头是创业板
// - 特殊股票有后缀如 -SW, -W 等