export const categories = [
  '海外仓与家庭仓',
  '国际物流',
  '本地配送',
  '电商技术',
  '品牌与设计',
  '营销运营',
  '内容制作',
  '财税与法律',
  '本地销售',
  '售后服务',
] as const;
type Category = (typeof categories)[number];
export type Provider = {
  id?: number;
  website?: string;
  email?: string;
  phone?: string;
  wechat?: string;
  name: string;
  category: Category;
  city: string;
  coverage: string;
  languages: string[];
  services: string[];
  price?: string;
  status: '可接单' | '需先确认' | '暂停接单';
  intro: string;
};

const local = '列治文 Richmond, BC';
const van = '温哥华 Vancouver, BC';
const tor = '多伦多 Toronto, ON';
const zh = ['中文', '英语'];
const bilingual = ['英语', '法语'];
export const providers: Provider[] = [
  {
    name: '枫桥家庭仓',
    category: '海外仓与家庭仓',
    city: local,
    coverage: '加拿大全境',
    languages: zh,
    services: ['收货清点', '换标', 'FBA 转运'],
    price: 'CAD $0.50 / 件',
    status: '可接单',
    intro:
      '承接小批量入仓，按 SKU 清点并拍照回传。参考价为单件换标费，耗材和转运运费另计。',
  },
  {
    name: '西岸集运',
    category: '国际物流',
    city: van,
    coverage: '中国至加拿大',
    languages: zh,
    services: ['海运拼箱', '空运', '清关'],
    status: '可接单',
    intro:
      '提供华南集货与温哥华到港清关衔接，可按箱规和预计到仓日期比较运输方案。',
  },
  {
    name: '港湾同城配送',
    category: '本地配送',
    city: local,
    coverage: '大温地区',
    languages: zh,
    services: ['上门取件', '同城配送', '末端派送'],
    price: 'CAD $12 / 单起',
    status: '需先确认',
    intro:
      '提供大温地区预约取件及门店配送。起步价适用于同区小件，跨区与超重件另计。',
  },
  {
    name: '湖畔履约中心',
    category: '海外仓与家庭仓',
    city: tor,
    coverage: '加拿大全境',
    languages: zh,
    services: ['一件代发', '换标', '退货检测'],
    price: 'CAD $2.50 / 单',
    status: '可接单',
    intro:
      '支持独立站订单拣货、打包与退件分级。参考价为单件订单操作费，不含快递费。',
  },
  {
    name: '松林电商工作室',
    category: '电商技术',
    city: van,
    coverage: '远程 · 全国',
    languages: zh,
    services: ['Shopify 建站', '系统集成', '库存同步'],
    status: '可接单',
    intro: '协助配置加拿大独立站、商品目录与多仓库存同步，按店铺规模评估工期。',
  },
  {
    name: '纸屿设计',
    category: '品牌与设计',
    city: tor,
    coverage: '远程 · 全国',
    languages: bilingual,
    services: ['品牌视觉', '包装设计', '商品设计'],
    status: '可接单',
    intro: '面向零售品牌提供英法双语包装版式、印前文件和货架展示设计。',
  },
  {
    name: '北辰增长工作室',
    category: '营销运营',
    city: van,
    coverage: '远程 · 全国',
    languages: zh,
    services: ['SEO', '广告投放', '店铺运营'],
    status: '需先确认',
    intro:
      '从站内搜索词和商品转化数据入手，制定本地化投放计划，广告预算单独核算。',
  },
  {
    name: '杉影内容社',
    category: '内容制作',
    city: local,
    coverage: '大温地区',
    languages: zh,
    services: ['商品摄影', '短视频', '文案'],
    price: 'CAD $35 / 张起',
    status: '可接单',
    intro: '支持寄样拍摄与实景演示。白底商品图按交付张数计价，场景搭建另议。',
  },
  {
    name: '衡木财务',
    category: '财税与法律',
    city: tor,
    coverage: '安大略省',
    languages: zh,
    services: ['记账', '税务咨询', '平台对账'],
    status: '需先确认',
    intro: '协助整理多平台月度结算单和费用明细，按照交易笔数及账户数量报价。',
  },
  {
    name: '山海零售伙伴',
    category: '本地销售',
    city: van,
    coverage: '不列颠哥伦比亚省',
    languages: zh,
    services: ['渠道拓展', '门店试销', '经销'],
    status: '可接单',
    intro: '为消费品牌对接本地门店，安排样品展示、试销与售后反馈收集。',
  },
  {
    name: '东岸返修站',
    category: '售后服务',
    city: '蒙特利尔 Montréal, QC',
    coverage: '魁北克省',
    languages: bilingual,
    services: ['退货处理', '检测', '维修'],
    status: '暂停接单',
    intro: '提供小家电退件外观记录、基础检测和返修分流，目前暂停接收新批次。',
  },
];
