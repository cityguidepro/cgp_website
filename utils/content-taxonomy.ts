export const PAL_THEMES = ['咖啡', '电影', '运动', '露营'] as const;
export type PalTheme = (typeof PAL_THEMES)[number];

export const DEMAND_THEMES = ['商家需求', '服务供给', '商业合作', '招聘与项目'] as const;
export type DemandTheme = (typeof DEMAND_THEMES)[number];

export const MARKET_CATEGORIES = {
  汽车: ['轿车', 'SUV', '卡车', '摩托车', '自行车', '汽车配件'],
  家具: ['沙发', '桌椅', '床具床垫', '柜架收纳', '户外家具', '家居饰品'],
  家电: ['厨房电器', '清洁电器', '生活电器', '冰箱洗衣机', '空调暖气'],
  手机通讯: ['iPhone', 'Android 手机', '智能手表', '手机配件', '通讯设备'],
  电脑办公: ['笔记本电脑', '台式电脑', '显示器', '电脑配件', '打印机', '办公用品'],
  摄影影音: ['相机', '镜头', '无人机', '耳机', '音响', '电视投影'],
  游戏娱乐: ['游戏主机', '游戏软件', '桌游', '模型玩具', '乐器'],
  服饰箱包: ['女装', '男装', '鞋靴', '箱包', '手表首饰', '配饰'],
  母婴儿童: ['婴儿用品', '童装童鞋', '儿童家具', '玩具', '安全座椅'],
  运动户外: ['健身器材', '球类运动', '滑雪冰雪', '露营装备', '钓鱼装备'],
  图书文具: ['中文图书', '英文图书', '教材', '文具', '收藏品'],
  工具建材: ['电动工具', '手动工具', '灯具', '装修材料', '园艺用品'],
  其他: ['宠物用品', '票券', '免费赠送', '其他物品'],
} as const;

export type MarketPrimaryCategory = keyof typeof MARKET_CATEGORIES;

export const MARKET_PRIMARY_CATEGORIES = Object.keys(
  MARKET_CATEGORIES,
) as MarketPrimaryCategory[];

export const marketSecondaryCategories = (primary: MarketPrimaryCategory) => [
  '全部',
  ...MARKET_CATEGORIES[primary],
];
