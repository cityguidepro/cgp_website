import TopbarSurface from '@/components/TopbarActions/TopbarSurface';
import Link from 'next/link';
import CommunityTopbarStart from '@/components/TopbarActions/CommunityTopbarStart';
import TopbarActions from '@/components/TopbarActions';
import Footer from '@/components/Footer';
import styles from './index.module.scss';

export type LegalSlug = 'privacy' | 'terms' | 'cookies' | 'content-guidelines' | 'real-estate-disclaimer';
type Section = { title: string; paragraphs?: string[]; items?: string[] };
type Document = { title: string; summary: string; sections: Section[] };

const documents: Record<LegalSlug, Document> = {
  privacy: {
    title: '隐私政策',
    summary: '本政策说明 CityGuidePro 收集哪些信息、为什么使用这些信息，以及您可以如何管理个人资料。',
    sections: [
      { title: '1. 我们收集的信息', items: ['账号信息，例如用户名、特别域名、邮箱、手机号和头像。', '您主动发布的帖子、评论、图片、视频、二手商品、找搭子及房屋信息。', '使用记录，例如登录时间、访问页面、互动操作、设备和浏览器的基础信息。', '与客服、安全审核或举报相关的沟通记录。'] },
      { title: '2. 信息的使用方式', items: ['创建和维护账号，展示个人主页并提供社区功能。', '完成登录验证、内容发布、评论、收藏、关注和通知。', '防止垃圾信息、欺诈、滥用及其他危害平台或用户安全的行为。', '分析服务稳定性并改善产品体验。'] },
      { title: '3. 信息的公开范围', paragraphs: ['个人主页、公开帖子、评论和公开互动可能被任何访问者看到。发布前请避免披露身份证件、金融账号、家庭地址等敏感信息。私密账号资料不会因为创建公开内容而自动公开。'] },
      { title: '4. 信息共享', paragraphs: ['我们不会仅以出售个人信息为目的向第三方提供您的资料。为运行网站，我们可能向云存储、邮件、短信、监控和安全服务供应商提供完成服务所必需的信息；这些服务商应按合同和适用规则处理数据。法律要求、安全事件或保护用户权利时，我们也可能依法披露必要信息。'] },
      { title: '5. 保存、安全和跨境处理', paragraphs: ['信息将在提供服务、履行法律义务、解决争议和防止滥用所需的期限内保存。互联网服务无法保证绝对安全，我们会采用访问控制、加密传输、备份和日志审计等合理措施。生产环境的数据存储位置和跨境安排应在正式上线前进一步明确。'] },
      { title: '6. 您的选择与权利', items: ['在设置页面查看和修改基本资料。', '删除自己发布的内容，或申请更正、导出和删除账号资料。', '管理非必要 Cookie 和通知偏好。', '对内容处理或账号措施提出申诉。'] },
      { title: '7. 联系我们', paragraphs: ['隐私问题、数据请求或安全报告可发送至 privacy@cityguidepro.com。正式上线前应替换为真实、可持续接收请求的联系方式。'] },
    ],
  },
  terms: {
    title: '用户协议',
    summary: '本协议规定您访问和使用 CityGuidePro 网站、账号、社区及分类信息服务时的基本规则。',
    sections: [
      { title: '1. 接受协议', paragraphs: ['创建账号、发布内容或继续使用服务，即表示您同意本协议及其引用的隐私政策、内容发布规范和专项免责声明。若您不同意，请停止使用服务。'] },
      { title: '2. 账号责任', items: ['提供真实、合法且不误导他人的注册信息。', '妥善保管密码并对账号下的操作负责。', '不得冒充他人、买卖账号或绕过封禁措施。', '发现账号被盗用时及时通知平台。'] },
      { title: '3. 用户内容', paragraphs: ['您保留对原创内容享有的权利，并确认有权发布相关文字、图片和视频。为展示、存储、分发和改善服务，您授予平台在提供服务所需范围内使用该内容的许可。删除内容后，我们会依照备份周期和法律要求处理留存副本。'] },
      { title: '4. 禁止行为', items: ['发布违法、欺诈、侵权、仇恨、骚扰、露骨或危害未成年人的内容。', '发送垃圾信息、操纵互动数据、传播恶意程序或尝试未经授权访问系统。', '未经许可批量抓取、复制、出售平台内容或个人资料。', '发布虚假交易、虚假房源、诱导付款或规避平台安全措施的信息。'] },
      { title: '5. 内容处理与账号措施', paragraphs: ['平台可根据规则和安全风险限制展示、移除内容、暂停功能或终止账号。我们将尽可能提供理由和申诉渠道，但在紧急安全、法律要求或防止进一步损害时可能先采取措施。'] },
      { title: '6. 第三方交易与服务', paragraphs: ['用户之间的见面、交易、租赁、房产咨询或专业服务由相关参与者自行判断并承担风险。平台不是交易合同的一方，也不代替律师、会计师、经纪人或其他持牌专业人士提供意见。'] },
      { title: '7. 服务与责任限制', paragraphs: ['服务按现状和可用状态提供。我们会努力保持准确和稳定，但不保证所有内容完整、及时、无错误或始终可用。适用法律不允许排除的责任不受本条限制。'] },
      { title: '8. 变更与联系', paragraphs: ['重大变更将通过页面提示、站内通知或其他合理方式告知。协议问题可联系 legal@cityguidepro.com。正式上线前应由具备相关司法辖区经验的法律专业人士审核适用法律、争议处理和公司主体信息。'] },
    ],
  },
  cookies: {
    title: 'Cookie 与追踪说明',
    summary: '本说明介绍网站用于登录、安全、偏好保存和访问分析的 Cookie 及类似技术。',
    sections: [
      { title: '1. 什么是 Cookie', paragraphs: ['Cookie 是浏览器保存的小型文本数据。类似技术还包括本地存储、像素标签和设备标识符。它们可以帮助网站识别会话、保存选择并了解功能是否正常。'] },
      { title: '2. 我们使用的类别', items: ['必要 Cookie：维持登录、语言、安全验证和基本页面功能。', '偏好 Cookie：保存深色模式、侧边栏状态和显示选择。', '分析 Cookie：汇总页面访问、性能和错误数据，以改善网站。', '营销 Cookie：如未来启用广告或跨站推广，将在部署前更新本说明并提供适当选择。'] },
      { title: '3. 第三方技术', paragraphs: ['地图、视频、分析、监控或社交内容可能由第三方提供，并受其自身政策约束。正式上线前应列出实际使用的供应商、Cookie 名称、用途和保存期限。'] },
      { title: '4. 如何管理', paragraphs: ['您可以通过网站的 Cookie 设置或浏览器设置拒绝和删除非必要 Cookie。阻止必要 Cookie 可能导致无法登录、无法保存语言或部分功能不可用。'] },
      { title: '5. Do Not Track 与更新', paragraphs: ['不同浏览器的 Do Not Track 信号尚无统一标准。我们会根据实际技术和适用要求说明响应方式。Cookie 用途发生重大变化时，本页面将同步更新。'] },
    ],
  },
  'content-guidelines': {
    title: '内容发布规范',
    summary: '这些规则适用于帖子、评论、找搭子、二手物品、房屋信息、个人主页和私信等社区内容。',
    sections: [
      { title: '1. 真实、清晰且相关', items: ['标题和描述应与实际内容一致，不使用虚假价格、伪造身份或误导性封面。', '二手商品应说明成色、缺陷、价格和交付方式。', '找搭子应说明活动主题、时间、地点范围和参与条件。', '房屋信息应说明来源、更新时间、费用和发布者身份。'] },
      { title: '2. 尊重他人与社区安全', items: ['不得骚扰、威胁、跟踪、羞辱或煽动针对个人或群体的仇恨。', '不得发布未成年人的敏感资料或任何剥削、诱导和性化内容。', '不得公开他人的电话、住址、证件、聊天记录等私人信息。', '线下见面和交易建议选择公共场所，并避免提前支付无法追回的款项。'] },
      { title: '3. 禁止内容与行为', items: ['违法商品、欺诈、洗钱、仿冒品、盗窃物品或规避监管的服务。', '垃圾广告、重复灌水、关键词堆砌、钓鱼链接和恶意软件。', '侵犯版权、商标、肖像权或其他第三方权利的内容。', '操纵点赞、评论、关注、举报或搜索排序。'] },
      { title: '4. 商业和专业内容', paragraphs: ['推广服务时应披露商业关系、资质状态和可能影响客观性的利益关系。医疗、法律、金融、税务和地产等专业信息应避免作出未经支持的保证，并提醒用户独立核验。'] },
      { title: '5. 审核、举报与申诉', paragraphs: ['用户可以举报疑似违规内容。平台会综合内容本身、上下文、重复行为、潜在伤害和法律要求采取提醒、降低展示、移除、限制功能或封禁等措施。发布者可通过帮助中心提出申诉。'] },
    ],
  },
  'real-estate-disclaimer': {
    title: '房源信息与演示数据免责声明',
    summary: '在正式数据授权和实时接口完成前，CityGuidePro 地产模块包含用于产品测试的演示信息。',
    sections: [
      { title: '1. 演示数据', paragraphs: ['当前页面中的部分地址、价格、图片、MLS 编号、经纪人资料、社区评分和房源状态可能为模拟或经过改写的数据，仅用于展示产品界面和交互，不代表真实在售或在租房源。'] },
      { title: '2. 信息并非保证', paragraphs: ['即使未来接入第三方或经纪人提供的数据，房源信息也可能延迟、遗漏或发生变化。价格、面积、税费、学区、产权、设施、测量结果和可售状态均应通过发布者、持牌专业人士及相关权威记录独立核验。'] },
      { title: '3. 非专业建议', paragraphs: ['平台内容不构成房地产、法律、贷款、税务、估价、建筑或投资建议。购买、出售或租赁决定可能产生重大财务和法律影响，请根据具体情况咨询适当的持牌专业人士。'] },
      { title: '4. MLS 与商标', paragraphs: ['MLS®、REALTOR® 及相关标识可能是其权利人的注册或认证商标。除非页面明确说明并获得授权，CityGuidePro 与相关协会、房产局或数据提供商不存在认可、赞助或合作关系。正式上线真实 MLS 数据前必须取得相应许可。'] },
      { title: '5. 用户发布的房屋信息', items: ['发布者应有权发布照片和房源资料。', '不得冒充业主、房东、租客或持牌经纪人。', '不得使用虚假低价、押金或紧急理由诱导站外付款。', '平台可要求补充来源、身份或资质证明，并移除无法验证或涉嫌欺诈的内容。'] },
      { title: '6. 独立核验', paragraphs: ['联系发布者前，请核对身份和联系方式；支付费用前，请确认合同、物业权属、房屋状况和收款对象。平台不保管交易资金，也不保证用户之间的交易结果。'] },
    ],
  },
};

export default function LegalPage({ slug }: { slug: LegalSlug }) {
  const document = documents[slug];
  return <div className={styles.page}>
    <TopbarSurface className={styles.topbar}><CommunityTopbarStart /><TopbarActions /></TopbarSurface>
    <main className={styles.article}>
      <nav className={styles.breadcrumb}><Link href="/">CityGuidePro</Link><span>/</span><span>政策与规则</span></nav>
      <header className={styles.hero}><span>政策与规则</span><h1>{document.title}</h1><p>{document.summary}</p><time>最后更新：2026年8月31日</time></header>
      <aside className={styles.notice}><strong>上线前审核提示</strong><p>本文是面向 MVP 的政策草案，不构成法律意见。正式发布前应补充真实运营主体、地址、联系方式、第三方供应商及数据保存期限，并由法律专业人士审核。</p></aside>
      <article className={styles.content}>{document.sections.map((section) => <section key={section.title}><h2>{section.title}</h2>{section.paragraphs?.map((p) => <p key={p}>{p}</p>)}{section.items && <ul>{section.items.map((item) => <li key={item}>{item}</li>)}</ul>}</section>)}</article>
      <footer className={styles.related}><h2>相关政策</h2><div>{(Object.keys(documents) as LegalSlug[]).filter((item) => item !== slug).map((item) => <Link href={`/legal/${item}`} key={item}>{documents[item].title}</Link>)}</div></footer>
    </main>
    <Footer />
  </div>;
}
