export const categories = [
  '仓库',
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
  slug?: string;
  profilesByCategory?: Record<string, Provider>;
  categoryCode?: string;
  subcategoryCodes?: string[];
  serviceCodes?: string[];
  attributes?: Record<string, string>;
  shippingRoutes?: Record<string, string>[];
  serviceGroups?: Record<string, string[]>;
  id?: number;
  incomplete?: boolean;
  pending?: boolean;
  preview?: boolean;
  website?: string;
  links?: Partial<Record<'contact' | 'services' | 'linkedin' | 'instagram' | 'facebook', string>>;
  address?: string;
  reviewedOn?: string;
  suitableFor?: string;
  restrictions?: string;
  minimumOrder?: string;
  turnaround?: string;
  avatar?: string;
  email?: string;
  phone?: string;
  wechat?: string;
  name: string;
  category: Category;
  subcategories?: string[];
  coverage: string;
  languages: string[];
  services: string[];
  intro: string;
};

const zh = ['普通话', '英语'];
const bilingual = ['英语', '法语'];
export const providers: Provider[] = [
  {
    name: '枫桥家庭仓',
    website: 'https://example.com/',
    email: 'warehouse@example.com',
    category: '仓库',
    coverage: '加拿大全境',
    languages: [...zh, '粤语'],
    subcategories: ['家庭仓'],
    services: ['收货清点', '换标', 'FBA 转运'],
    intro: '承接小批量入仓，按 SKU 清点并拍照回传。',
  },
  {
    name: '西岸集运',
    category: '国际物流',
    coverage: '中国至加拿大',
    languages: zh,
    services: ['海运拼箱', '空运', '清关'],
    intro:
      '提供华南集货与温哥华到港清关衔接，可按箱规和预计到仓日期比较运输方案。',
  },
  {
    name: '港湾同城配送',
    category: '本地配送',
    coverage: '大温地区',
    languages: zh,
    services: ['上门取件', '同城配送', '末端派送'],
    intro: '提供大温地区预约取件及门店配送。',
  },
  {
    name: '湖畔履约中心',
    category: '仓库',
    coverage: '加拿大全境',
    languages: zh,
    subcategories: ['海外仓'],
    services: ['一件代发', '换标', '退货检测'],
    intro: '支持独立站订单拣货、打包与退件分级。',
  },
  {
    name: '松林电商工作室',
    category: '电商技术',
    coverage: '远程 · 全国',
    languages: zh,
    services: ['Shopify 建站', '系统集成', '库存同步'],
    intro: '协助配置加拿大独立站、商品目录与多仓库存同步，按店铺规模评估工期。',
  },
  {
    name: '纸屿设计',
    category: '品牌与设计',
    coverage: '远程 · 全国',
    languages: bilingual,
    services: ['品牌视觉', '包装设计', '商品设计'],
    intro: '面向零售品牌提供英法双语包装版式、印前文件和货架展示设计。',
  },
  {
    name: '北辰增长工作室',
    category: '营销运营',
    coverage: '远程 · 全国',
    languages: zh,
    services: ['SEO', '广告投放', '店铺运营'],
    intro:
      '从站内搜索词和商品转化数据入手，制定本地化投放计划，广告预算单独核算。',
  },
  {
    name: '杉影内容社',
    category: '内容制作',
    coverage: '大温地区',
    languages: zh,
    services: ['商品摄影', '短视频', '文案'],
    intro: '支持寄样拍摄与实景演示。白底商品图按交付张数计价，场景搭建另议。',
  },
  {
    name: '衡木财务',
    category: '财税与法律',
    coverage: '安大略省',
    languages: zh,
    services: ['记账', '税务咨询', '平台对账'],
    intro: '协助整理多平台月度结算单和费用明细，按照交易笔数及账户数量报价。',
  },
  {
    name: '山海零售伙伴',
    category: '本地销售',
    coverage: '不列颠哥伦比亚省',
    languages: zh,
    services: ['渠道拓展', '门店试销', '经销'],
    intro: '为消费品牌对接本地门店，安排样品展示、试销与售后反馈收集。',
  },
  {
    name: '东岸返修站',
    category: '售后服务',
    coverage: '魁北克省',
    languages: bilingual,
    services: ['退货处理', '检测', '维修'],
    intro: '提供小家电退件外观记录、基础检测和返修分流。',
  },
  {
    name: '枫湾冷链仓（示例）',
    category: '仓库',
    coverage: '大温地区',
    languages: zh,
    subcategories: ['冷链仓'],
    services: ['温控仓储', '批次盘点'],
    intro: '用于预览冷链仓分类和区域筛选。',
  },
  {
    name: '海港通关工作室（示例）',
    category: '国际物流',
    coverage: '不列颠哥伦比亚省',
    languages: bilingual,
    subcategories: ['清关协助'],
    services: ['单证整理', '运输进度跟踪'],
    intro: '用于预览跨境服务商卡片和沟通语言筛选。',
  },
  {
    name: '街区取送（示例）',
    category: '本地配送',
    coverage: '大多地区',
    languages: zh,
    subcategories: ['同城配送'],
    services: ['预约取件', '大件配送'],
    intro: '用于预览同城配送分类和服务范围筛选。',
  },
];
