// Curated examples only. The CMS controls which resorts and official sites appear.
export type Course = readonly [name: string, details: string, path: string];
export const courseExamples: Record<string, Course[]> = {
  'cypress-mountain': [
    ['成人多周班', '双板或单板 · 按个人时间选班', '/downhill-lessons/adult'],
    [
      '儿童与青少年营',
      '半日或全日 · 多周班及假期营',
      '/downhill-lessons/child-youth',
    ],
    ['分级团体课', '成人与儿童 · 单日或多日', '/downhill-lessons/group'],
    ['私人教练课', '各水平 · 可与亲友一起上课', '/downhill-lessons/private'],
  ],
  'grouse-mountain': [
    ['Discovery Day 双板', '7 岁起 · 单日团体课', '/day-lessons-ski'],
    ['Discovery Day 单板', '7 岁起 · 单日团体课', '/day-lessons-snowboard'],
    [
      '成人双板提升班',
      '19 岁起 · Elevation Sessions',
      '/products/adult-clinics-ski',
    ],
    ['私人教练课', '3 岁起 · 双板或单板', '/privatelessons'],
  ],
  'mt-seymour': [
    ['幼儿私教课', '3–6 岁 · 各水平', '/winter/lessons/tot-private-lessons'],
    ['分级团体课', '4 岁起 · 1–3 级', '/winter/lessons/group-lessons'],
    ['家庭私教课', '4 岁起 · 各水平', '/winter/lessons/family-private-lessons'],
    [
      '青少年进阶队',
      '7–15 岁 · 3–5 级 · Development Team',
      '/winter/lessons/development-team',
    ],
  ],
  'whistler-blackcomb': [
    [
      '儿童滑雪课',
      '3–12 岁 · 按年龄和水平分组',
      '/plan-your-trip/ski-and-ride-lessons/category/child',
    ],
    [
      '青少年滑雪课',
      '13–18 岁 · 双板或单板',
      '/plan-your-trip/ski-and-ride-lessons/category/teen',
    ],
    [
      '成人滑雪课',
      '19 岁起 · 按水平分组',
      '/plan-your-trip/ski-and-ride-lessons/category/adult',
    ],
    [
      '私人教练课',
      '按个人目标安排教学',
      '/plan-your-trip/ski-and-ride-lessons/category/private',
    ],
  ],
  'sasquatch-mountain-resort': [
    [
      'Tiny Tots 幼儿双板',
      '3–5 岁 · 1 小时游戏式入门',
      '/services/tiny-tots-ski/',
    ],
    ['分级团体课', '2 小时 · 单次或连续 4 周', '/services/snowboard/'],
    ['私人教练课', '双板或单板 · 个性化指导', '/services/ski/'],
    [
      '多周训练班',
      '每周 1 天 · 入门、进阶或青少年技巧',
      '/services/multi-week-lessons/',
    ],
  ],
};
