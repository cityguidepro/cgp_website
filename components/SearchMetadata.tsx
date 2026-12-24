import Head from 'next/head';
import { useRouter } from 'next/router';
import { canonical } from '@/utils/seo';

const metadata: Record<string, [string, string]> = {
  '/explore': ['城市指南 · CityGuidePro 加拿大华人社区', '发现加拿大本地生活、社区活动与跨境电商资源，浏览本地服务、二手交易和全球贸易服务商目录。'],
  '/local-service': ['本地生活与专业服务 · CGP Local', '浏览大温地区的本地服务、承包商和装修经验，寻找适合的专业服务。'],
  '/directory': ['跨境电商与全球贸易服务商目录 · CGP Global Trade', '按服务类别和覆盖地区查找海外仓、国际物流、本地配送、电商技术与营销服务商。'],
  '/pal': ['找搭子 · CGP Local', '发现本地活动和兴趣伙伴。'],
  '/market': ['二手好物 · CGP Local', '浏览本地社区的二手物品。'],
  '/ski-guide': ['滑雪指南 Ski Guide · CGP Local', '浏览加拿大雪场、装备租赁与滑雪课程。'],
  '/ski-guide/courses': ['滑雪课程 · 滑雪指南', '按雪场与城市查找滑雪课程，前往雪场官网查看课程安排和预订信息。'],
  '/ski-guide/resorts': ['雪场 Resorts · 滑雪指南', '按地区查找加拿大滑雪场。'],
  '/real-estate': ['地产 · CGP Local', '浏览社区地产信息。'],
};
export default function SearchMetadata() {
  const { asPath, locale } = useRouter();
  const path = asPath.split(/[?#]/)[0].replace(/\/+$/, '');
  const url = canonical(path, locale);
  const meta = metadata[path];
  return <Head>
    {url && <link key="canonical" rel="canonical" href={url} />}
    {url && <meta key="og:url" property="og:url" content={url} />}
    {meta && <title>{meta[0]}</title>}
    {meta && <meta key="description" name="description" content={meta[1]} />}
    {/^\/(admin|docs-admin|auth|dashboard|dock|design-system|api)(\/|$)/.test(path) &&
      <meta key="robots" name="robots" content="noindex, nofollow" />}
  </Head>;
}
