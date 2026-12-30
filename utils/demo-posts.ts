export type DemoPostType = 'image' | 'video' | 'text' | 'gallery';

export type DemoPost = {
  id: string;
  type: DemoPostType;
  image?: string;
  mediaType?: 'image' | 'video';
  publicationKind?: 'post' | 'demand' | 'pal' | 'market' | 'property' | 'industry';
  primaryCategory?: string;
  secondaryCategory?: string;
  media?: { url: string; type: 'image' | 'video' }[];
  createTime?: number;
  authorDomain?: string;
  official?: boolean;
  region?: string;
  topicId?: number;
  newsSection?: 'local' | 'commerce';
  rssSource?: { name: string; url: string; publishedAt?: number; translatedSummary?: string };
  authorId?: number;
  authorName?: string;
  authorAvatar?: string;
  title: string;
  description: string;
  tag: string;
  content: string[];
  contact?: { phone?: string; email?: string; wechat?: string };
  price?: number;
  propertyDetails?: Record<string, unknown>;
};

export function postAuthor(post: DemoPost | null, unnamed: string) {
  const isSample = post && demoPosts.some((sample) => sample.id === post.id);
  return {
    authorDomain: post?.authorDomain || (isSample ? 'kathleen' : undefined),
    authorName: post?.authorName || (isSample ? 'Kathleen' : unnamed),
    authorAvatar: post?.authorAvatar || '/placeholder.svg',
  };
}

export const demoPosts: DemoPost[] = [
  {
    id: 'connected-world',
    type: 'image',
    image: '/figma/home/bathroom.jpg',
    title: '万物互联的时代如何投资？',
    tag: '科技投资',
    description:
      '万物互联的时代，没有人会是一座孤岛。新技术正在重构全球创新版图。',
    content: [
      '从智能家居到城市交通，互联技术正在进入日常生活。最明显的变化不是某一个新设备，而是服务之间开始共享信息。',
      '关注这一趋势时，需要同时观察技术成熟度、用户需求和隐私保护。真正具有长期价值的产品，往往能够解决具体问题。',
    ],
  },
  {
    id: 'ontario-reopening-video',
    type: 'video',
    image: '/figma/home/house.jpg',
    title: '社区生活恢复后，居民最关心哪些变化？',
    tag: '本地新闻',
    description: '公共空间、通勤和本地商业，正在成为社区居民关注的话题。',
    content: [
      '大温居民近期更关注社区公共空间、通勤和本地商业恢复情况。多个社区正在通过小型活动重新连接邻里关系。',
      '这是一条用于产品测试的模拟新闻，展示视频内容在信息流和详情页中的呈现方式。',
    ],
  },
  {
    id: 'corporate-identity',
    type: 'text',
    title: '企业识别系统如何塑造品牌形象？',
    tag: '品牌设计',
    description:
      '企业识别一般指品牌的物理表现，包含标志、标准字、颜色和一系列配套设计。',
    content: [
      '企业识别包括品牌的视觉与行为表达，例如标志、标准字体、颜色、页面布局和沟通语言。',
      '清晰的识别系统能够帮助团队在不同渠道保持一致，并减少每次制作内容时的重复决策。',
    ],
  },
  {
    id: 'ontario-gallery',
    type: 'gallery',
    image: '/figma/home/stats.jpg',
    title: '公共数据与社区生活：数字应该怎么看？',
    tag: '城市生活',
    description: '结合交通、住房和公共服务信息，才能更完整地理解社区变化。',
    content: [
      '公开数据能够帮助居民理解社区变化，但单一数字并不能呈现完整情况。',
      '本条为多图卡片演示内容，用于测试图片画廊、标题、摘要与标签的组合。',
    ],
  },
  {
    id: 'metro-weekend-guide',
    type: 'gallery',
    image: '/figma/home/house.jpg',
    title: '大温周末活动指南：市集、公园与社区展览',
    tag: '大温生活',
    description: '整理适合家庭和朋友同行的周末去处，包含交通提示与预约建议。',
    content: [
      '周末活动可以从社区市集、公园步道和小型展览开始安排。出发前建议查看开放时间、公共交通班次和天气变化。',
      '热门活动可能需要提前预约，带孩子或长者同行时，可以优先选择无障碍设施较完善的地点。',
    ],
  },
  {
    id: 'rental-checklist',
    type: 'image',
    image: '/figma/home/bathroom.jpg',
    title: '在温哥华租房前，值得确认的八项细节',
    tag: '租房指南',
    description: '从租约、押金到水电网络，入住之前逐项确认可以减少后续争议。',
    content: [
      '看房时除了关注面积和采光，也要确认租约期限、费用范围、维修责任和入住检查记录。',
      '所有重要约定都应保留书面记录。涉及法律问题时，应查询政府最新规定或寻求专业意见。',
    ],
  },
  {
    id: 'community-coffee',
    type: 'text',
    title: '新移民社区咖啡聊天活动开放报名',
    tag: '找搭子',
    description: '用轻松的交流认识新朋友，分享在加拿大生活和工作的经验。',
    content: [
      '活动以小组交流为主，参与者可以讨论交通、求职、学习和社区资源等话题。',
      '这是用于界面测试的模拟活动信息，未来可以连接真实的活动发布与报名功能。',
    ],
  },
  {
    id: 'home-renovation-budget',
    type: 'video',
    image: '/figma/home/bathroom.jpg',
    title: '装修预算怎么做？承包商分享常见遗漏项目',
    tag: '本地服务',
    description: '材料、人工、许可和备用资金，完整预算需要覆盖的不只是报价单。',
    content: [
      '装修预算通常由设计、材料、人工、许可和不可预见费用组成。项目开始前明确范围，是控制成本最有效的方法之一。',
      '选择服务商时应核对资质、保险和合同条款，并为关键节点保留验收记录。',
    ],
  },
  {
    id: 'used-furniture-guide',
    type: 'image',
    image: '/figma/home/house.jpg',
    title: '二手家具交易指南：看货、运输和安全付款',
    tag: '二手好物',
    description: '面对面交易前做好尺寸测量和运输安排，也要注意个人信息安全。',
    content: [
      '购买大型家具前，应确认尺寸、楼梯和电梯条件，并提前安排合适的运输工具。',
      '尽量选择公共地点或有人陪同的环境完成交易，不要提前发送不必要的个人资料。',
    ],
  },
  {
    id: 'spring-driving',
    type: 'gallery',
    image: '/figma/home/stats.jpg',
    title: '春季自驾出行前，这些车辆检查不要忽略',
    tag: '加拿大生活',
    description: '轮胎、雨刷、灯光和应急用品，短途旅行前也值得快速检查。',
    content: [
      '季节变化时，轮胎压力、电池状态和雨刷效果可能发生变化。出发前花几分钟检查，可以减少途中出现问题的概率。',
      '前往山区或偏远地区时，还应准备保暖衣物、饮用水和基础应急用品。',
    ],
  },
  {
    id: 'school-neighbourhood',
    type: 'text',
    title: '选社区不只看学校排名，家庭还关注哪些条件？',
    tag: '社区观察',
    description:
      '通勤、托儿、医疗、绿地和日常采购，共同决定社区是否适合长期生活。',
    content: [
      '学校信息只是家庭选择社区时的一个维度。实际生活中，通勤时间、托儿资源和公共空间同样重要。',
      '建议在不同时间段实地走访，并根据家庭未来三到五年的变化评估居住需求。',
    ],
  },
  {
    id: 'tax-document-list',
    type: 'image',
    image: '/figma/home/stats.jpg',
    title: '报税季资料清单：提前整理能省下哪些时间？',
    tag: '税务常识',
    description: '收入、学费、医疗和捐赠记录分类保存，申报时会更加清晰。',
    content: [
      '建立按年度分类的资料夹，可以减少寻找文件的时间。电子文件也应使用清晰的命名规则并做好备份。',
      '本文为一般性演示内容，不构成税务建议；实际申报应参考加拿大税务局最新规定。',
    ],
  },
];

export const demoPostColumns: DemoPost[][] = [
  [demoPosts[0], demoPosts[4], demoPosts[8]],
  [demoPosts[5], demoPosts[1], demoPosts[9]],
  [demoPosts[6], demoPosts[2], demoPosts[10]],
  [demoPosts[7], demoPosts[3], demoPosts[11]],
];

export const getDemoPost = (id?: string | string[]) =>
  demoPosts.find((post) => post.id === id) ?? demoPosts[0];
