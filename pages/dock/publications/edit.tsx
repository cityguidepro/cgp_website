import { ChangeEvent, FormEvent, useState } from 'react';
import type { GetServerSideProps } from 'next';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { serverSideTranslations } from 'next-i18next/serverSideTranslations';
import { useTranslation } from 'next-i18next';
import {
  ArrowLeft,
  Bell,
  BookOpen,
  Buildings,
  CaretLeft,
  CaretRight,
  GameController,
  HouseLine,
  ImageSquare,
  X,
  PlusCircle,
  ShoppingBag,
  Sliders,
  UserSquare,
  Wrench,
} from '@phosphor-icons/react';
import Logo from '@/components/Logo';
import TopbarActions from '@/components/TopbarActions';
import { article, img } from '@api';
import styles from './edit.module.scss';
import { PillTab, PillTabs } from '@/components/PillTabs';
import { useAtomValue } from 'jotai';
import { userAtom } from '@/utils/store';
import { accountLink } from '@/utils/account-navigation';
import LegalFooterLinks from '@/components/LegalFooterLinks';
import {
  MARKET_CATEGORIES,
  MARKET_PRIMARY_CATEGORIES,
  PAL_THEMES,
  type MarketPrimaryCategory,
  type PalTheme,
} from '@/utils/content-taxonomy';

type PublicationKind = 'post' | 'pal' | 'market' | 'property';

const publicationTypes: { value: PublicationKind; label: string }[] = [
  { value: 'post', label: 'Post' },
  { value: 'pal', label: '找搭子' },
  { value: 'market', label: '二手物品' },
  { value: 'property', label: '房屋信息' },
];

export default function CreatePost() {
  const router = useRouter();
  const { t } = useTranslation('common');
  const currentUser = useAtomValue(userAtom);
  const loggedIn = Boolean(currentUser?.id);
  const [publicationKind, setPublicationKind] =
    useState<PublicationKind>('post');
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [tag, setTag] = useState('');
  const [palTheme, setPalTheme] = useState<PalTheme>('咖啡');
  const [marketPrimary, setMarketPrimary] =
    useState<MarketPrimaryCategory>('手机通讯');
  const [marketSecondary, setMarketSecondary] = useState('iPhone');
  const [price, setPrice] = useState('');
  const [itemCondition, setItemCondition] = useState('几乎全新');
  const [address, setAddress] = useState('');
  const [contactName, setContactName] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [contactWechat, setContactWechat] = useState('');
  const [contactLanguages, setContactLanguages] = useState<string[]>(['普通话']);
  const [propertyDetails, setPropertyDetails] = useState<Record<string, string>>({
    listingType: '出租', propertyType: '公寓', city: 'Vancouver', address: '',
    price: '', bedrooms: '1', bathrooms: '1', den: '0', area: '',
    furnishing: '无家具', pets: '需协商', parking: '1', availableDate: '',
    leaseTerm: '一年', utilities: '水', contactName: '', contactPhone: '', contactEmail: '', contactWechat: '',
  });
  const setPropertyField = (key: string, value: string) => setPropertyDetails((current) => ({ ...current, [key]: value }));
  const [mediaItems, setMediaItems] = useState<
    { file: File; url: string; type: 'image' | 'video' }[]
  >([]);
  const [error, setError] = useState('');
  const [sidebarExpanded, setSidebarExpanded] = useState(true);

  const handleMedia = (event: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files || []);
    if (!files.length) return;
    if (mediaItems.length + files.length > 12) {
      setError(t('每篇帖子最多上传 12 个图片或视频'));
      return;
    }
    if (files.some((file) => file.size > 20 * 1024 * 1024)) {
      setError(t('单个图片或视频请控制在 20MB 以内'));
      return;
    }
    setMediaItems((items) => [
      ...items,
      ...files.map((file) => ({
        file,
        url: URL.createObjectURL(file),
        type: file.type.startsWith('video/') ? 'video' as const : 'image' as const,
      })),
    ]);
    event.target.value = '';
    setError('');
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (!title.trim() || !content.trim() || !tag.trim()) {
      setError(t('请填写标题、描述文案和标签'));
      return;
    }
    if (publicationKind === 'market' && (!price || !address.trim() || !contactName.trim() || !contactPhone.trim())) {
      setError('请填写价格、地址、联系人姓名和手机号码');
      return;
    }
    if (publicationKind === 'property' && (!propertyDetails.address.trim() || !propertyDetails.price || !propertyDetails.contactName.trim() || !propertyDetails.contactPhone.trim())) {
      setError('请填写房屋地址、价格、联系人姓名和手机号码');
      return;
    }

    try {
      const mediaIds: string[] = [];
      for (const item of mediaItems) {
        const formData = new FormData();
        formData.append('module', 'pic');
        formData.append('file', item.file);
        const upload = await img.uploadImg(formData);
        if (upload.code !== 0) {
          setError(upload.msg || '图片或视频上传失败');
          return;
        }
        mediaIds.push(upload.data.ori_pic_id);
      }

      const response = await article.addArticle({
        article_type: content.trim().length > 180 ? 1 : 2,
        content_kind: publicationKind,
        cover_pic_id: mediaIds[0] || undefined,
        media_ids: mediaIds,
        article_title: title.trim(),
        article_content: content
          .trim()
          .split(/\n+/)
          .filter(Boolean)
          .map((paragraph) => `<p>${paragraph}</p>`)
          .join(''),
        cate_id: 1,
        tag: tag.trim().replace(/^#\s*/, ''),
        primary_category:
          publicationKind === 'pal'
            ? palTheme
            : publicationKind === 'market'
              ? marketPrimary
              : undefined,
        secondary_category:
          publicationKind === 'market' ? marketSecondary : undefined,
        price: publicationKind === 'market' ? Number(price) : undefined,
        item_condition: publicationKind === 'market' ? itemCondition : undefined,
        address: publicationKind === 'market' ? address.trim() : undefined,
        contact_name: publicationKind === 'market' ? contactName.trim() : undefined,
        contact_phone: publicationKind === 'market' ? `+1 ${contactPhone.trim().replace(/^\+?1\s*/, '')}` : undefined,
        contact_email: publicationKind === 'market' ? contactEmail.trim() || undefined : undefined,
        contact_wechat: publicationKind === 'market' ? contactWechat.trim() || undefined : undefined,
        contact_languages: publicationKind === 'market' ? contactLanguages : undefined,
        property_details: publicationKind === 'property' ? propertyDetails : undefined,
        is_publish: 1,
      });
      if (response.code !== 0) {
        setError(response.msg || '帖子发布失败');
        return;
      }
      const destinations: Record<PublicationKind, string> = {
        post: `/post/${response.data.article_id}`,
        pal: '/pal',
        market: '/market',
        property: '/real-estate',
      };
      router.push(destinations[publicationKind]);
    } catch {
      setError('无法连接发布服务，请确认本地后端正在运行');
    }
  };

  return (
    <div className={styles.shell}>
      <header className={styles.topbar}>
        <Link href="/explore">
          <Logo size={30} withTitle color="#173c3d" />
        </Link>
        <TopbarActions />
      </header>

      <aside
        className={`${styles.sidebar} ${
          !sidebarExpanded ? styles.sidebarCollapsed : ''
        }`}
      >
        <nav>
          <Link href="/explore">
            <HouseLine size={22} />
            {t('首页')}
          </Link>
          <Link href="/pal">
            <GameController size={22} />
            {t('找搭子')}
          </Link>
          <Link href="/market">
            <ShoppingBag size={22} />
            {t('二手好物')}
          </Link>
          <Link href="/real-estate">
            <Buildings size={22} />
            {t('地产')}
          </Link>
          <Link href="/local-service">
            <Wrench size={22} />
            {t('本地服务')}
          </Link>
          <Link href="/docs"><BookOpen size={22} />{t('文档')}</Link>
        </nav>
        <Link
          href="/dock/publications/edit"
          className={`${styles.create} ${styles.active}`}
        >
          <PlusCircle size={22} />
          {t('创建帖子')}
        </Link>
        <nav className={styles.accountNav}>
          <Link href={accountLink(loggedIn, '/dock/notifications')}>
            <Bell size={22} />
            {t('通知')}
          </Link>
          <Link href={accountLink(loggedIn, '/dock/settings/profile')}>
            <Sliders size={22} />
            {t('设置')}
          </Link>
          <Link href={accountLink(loggedIn, `/${currentUser?.domain || currentUser?.nickname || 'vincent'}`)}>
            <UserSquare size={22} />
            {t('个人主页')}
          </Link>
        </nav>
        <button
          type="button"
          className={styles.sidebarToggle}
          onClick={() => setSidebarExpanded((value) => !value)}
          aria-label={t(sidebarExpanded ? '折叠侧边栏' : '展开侧边栏')}
        >
          {sidebarExpanded ? <CaretLeft size={16} /> : <CaretRight size={16} />}
        </button>
      </aside>

      <main
        className={`${styles.main} ${
          !sidebarExpanded ? styles.mainCollapsed : ''
        }`}
      >
        <Link href="/explore" className={styles.back}>
          <ArrowLeft size={18} /> {t('返回 Explore')}
        </Link>
        <div className={styles.heading}>
          <h1>{t('创建帖子')}</h1>
          <p>{t('内容会保存到 CityGuidePro 后端，并显示在 Explore 信息流中。')}</p>
        </div>

        <form className={styles.form} onSubmit={handleSubmit}>
          <fieldset>
            <legend>{t('创建类型')}</legend>
            <div className={styles.types}>
              <PillTabs label={t('创建类型')}>
              {publicationTypes.map((item) => (
                <PillTab
                  key={item.value}
                  active={publicationKind === item.value}
                  onClick={() => setPublicationKind(item.value)}
                >
                  {t(item.label)}
                </PillTab>
              ))}
              </PillTabs>
            </div>
          </fieldset>

          {publicationKind === 'pal' && (
            <label>
              {t('找搭子主题')}
              <select
                value={palTheme}
                onChange={(event) => setPalTheme(event.target.value as PalTheme)}
              >
                {PAL_THEMES.map((theme) => (
                  <option value={theme} key={theme}>{t(theme)}</option>
                ))}
              </select>
            </label>
          )}

          {publicationKind === 'market' && (
            <div className={styles.marketFields}>
            <div className={styles.categoryFields}>
              <label>
                {t('一级分类')}
                <select
                  value={marketPrimary}
                  onChange={(event) => {
                    const primary = event.target.value as MarketPrimaryCategory;
                    setMarketPrimary(primary);
                    setMarketSecondary(MARKET_CATEGORIES[primary][0]);
                  }}
                >
                  {MARKET_PRIMARY_CATEGORIES.map((category) => (
                    <option value={category} key={category}>{t(category)}</option>
                  ))}
                </select>
              </label>
              <label>
                {t('二级分类')}
                <select
                  value={marketSecondary}
                  onChange={(event) => setMarketSecondary(event.target.value)}
                >
                  {MARKET_CATEGORIES[marketPrimary].map((category) => (
                    <option value={category} key={category}>{t(category)}</option>
                  ))}
                </select>
              </label>
            </div>
            <div className={styles.categoryFields}>
              <label>{t('价格')}<div className={styles.priceInput}><span>$</span><input required min="0" step="0.01" type="number" value={price} onChange={(event) => setPrice(event.target.value)} placeholder="0.00" /></div></label>
              <label>{t('新旧程度')}<select value={itemCondition} onChange={(event) => setItemCondition(event.target.value)}><option>全新未使用</option><option>几乎全新</option><option>轻微使用痕迹</option><option>正常使用痕迹</option><option>需要维修</option></select></label>
            </div>
            <label>{t('地址')}<input required value={address} onChange={(event) => setAddress(event.target.value)} placeholder="请输入交收地点或所在区域" /></label>
            <section className={styles.contactFields}>
              <h3>{t('联系方式')}</h3>
              <div className={styles.categoryFields}>
                <label>{t('联系人姓名')}<input required value={contactName} onChange={(event) => setContactName(event.target.value)} /></label>
                <label>{t('手机号码')}<div className={styles.phoneInput}><span>+1</span><input required type="tel" value={contactPhone} onChange={(event) => setContactPhone(event.target.value)} placeholder="604 000 0000" /></div></label>
                <label>{t('邮箱地址')}<input type="email" value={contactEmail} onChange={(event) => setContactEmail(event.target.value)} placeholder="name@example.com" /></label>
                <label>{t('微信账号')}<input value={contactWechat} onChange={(event) => setContactWechat(event.target.value)} /></label>
              </div>
              <fieldset className={styles.languages}><legend>{t('沟通语言')}</legend>{['普通话','粤语','英语'].map((language) => <label key={language}><input type="checkbox" checked={contactLanguages.includes(language)} onChange={() => setContactLanguages((current) => current.includes(language) ? current.filter((item) => item !== language) : [...current, language])} />{t(language)}</label>)}</fieldset>
            </section>
            </div>
          )}

          {publicationKind === 'property' && (
            <div className={styles.propertyForm}>
              <section className={styles.formSection}>
                <div className={styles.sectionHeading}><span>01</span><div><h3>{t('房源类型')}</h3><p>选择发布用途与物业类型</p></div></div>
                <div className={styles.propertyGrid}>
                  <label>{t('发布类型')}<select value={propertyDetails.listingType} onChange={(e) => setPropertyField('listingType', e.target.value)}><option>出租</option><option>出售</option><option>转租</option><option>合租</option></select></label>
                  <label>{t('物业类型')}<select value={propertyDetails.propertyType} onChange={(e) => setPropertyField('propertyType', e.target.value)}><option>公寓</option><option>独立屋</option><option>联排别墅</option><option>地下室</option><option>单间</option><option>商业地产</option></select></label>
                </div>
              </section>
              <section className={styles.formSection}>
                <div className={styles.sectionHeading}><span>02</span><div><h3>{t('位置与价格')}</h3><p>用于地产列表、地图与价格筛选</p></div></div>
                <div className={styles.propertyGrid}>
                  <label>{t('城市')}<select value={propertyDetails.city} onChange={(e) => setPropertyField('city', e.target.value)}><option>Vancouver</option><option>Richmond</option><option>Burnaby</option><option>Surrey</option><option>Coquitlam</option><option>North Vancouver</option><option>West Vancouver</option><option>Delta</option><option>Langley</option></select></label>
                  <label>{propertyDetails.listingType === '出售' ? t('售价') : t('月租')}<div className={styles.priceInput}><span>$</span><input required min="0" type="number" value={propertyDetails.price} onChange={(e) => setPropertyField('price', e.target.value)} placeholder="0" /></div></label>
                  <label className={styles.fullField}>{t('详细地址')}<input required value={propertyDetails.address} onChange={(e) => setPropertyField('address', e.target.value)} placeholder="街道地址、门牌号及邮编" /></label>
                </div>
              </section>
              <section className={styles.formSection}>
                <div className={styles.sectionHeading}><span>03</span><div><h3>{t('房屋信息')}</h3><p>字段与地产模块的房源卡片保持一致</p></div></div>
                <div className={styles.propertyGridFour}>
                  <label>{t('卧室')}<select value={propertyDetails.bedrooms} onChange={(e) => setPropertyField('bedrooms', e.target.value)}>{['Studio','1','2','3','4','5+'].map(v=><option key={v}>{v}</option>)}</select></label>
                  <label>{t('卫生间')}<select value={propertyDetails.bathrooms} onChange={(e) => setPropertyField('bathrooms', e.target.value)}>{['1','1.5','2','2.5','3','4+'].map(v=><option key={v}>{v}</option>)}</select></label>
                  <label>Den<select value={propertyDetails.den} onChange={(e) => setPropertyField('den', e.target.value)}>{['0','1','2+'].map(v=><option key={v}>{v}</option>)}</select></label>
                  <label>{t('面积')}<div className={styles.unitInput}><input min="0" type="number" value={propertyDetails.area} onChange={(e) => setPropertyField('area', e.target.value)} /><span>sqft</span></div></label>
                  <label>{t('家具')}<select value={propertyDetails.furnishing} onChange={(e) => setPropertyField('furnishing', e.target.value)}><option>无家具</option><option>部分家具</option><option>家具齐全</option></select></label>
                  <label>{t('宠物')}<select value={propertyDetails.pets} onChange={(e) => setPropertyField('pets', e.target.value)}><option>允许</option><option>不允许</option><option>需协商</option></select></label>
                  <label>{t('停车位')}<select value={propertyDetails.parking} onChange={(e) => setPropertyField('parking', e.target.value)}>{['0','1','2','3+'].map(v=><option key={v}>{v}</option>)}</select></label>
                  <label>{t('最短租期')}<select value={propertyDetails.leaseTerm} onChange={(e) => setPropertyField('leaseTerm', e.target.value)}><option>短租</option><option>半年</option><option>一年</option><option>一年以上</option></select></label>
                  <label>{t('可入住日期')}<input type="date" value={propertyDetails.availableDate} onChange={(e) => setPropertyField('availableDate', e.target.value)} /></label>
                  <label>{t('费用包含')}<select value={propertyDetails.utilities} onChange={(e) => setPropertyField('utilities', e.target.value)}><option>不包含</option><option>水</option><option>水、电</option><option>水、电、网</option><option>全部包含</option></select></label>
                </div>
              </section>
              <section className={styles.formSection}>
                <div className={styles.sectionHeading}><span>04</span><div><h3>{t('联系方式')}</h3><p>仅用于房源咨询</p></div></div>
                <div className={styles.propertyGrid}>
                  <label>{t('联系人姓名')}<input required value={propertyDetails.contactName} onChange={(e) => setPropertyField('contactName', e.target.value)} /></label>
                  <label>{t('手机号码')}<div className={styles.phoneInput}><span>+1</span><input required type="tel" value={propertyDetails.contactPhone} onChange={(e) => setPropertyField('contactPhone', e.target.value)} placeholder="604 000 0000" /></div></label>
                  <label>{t('邮箱地址')}<input type="email" value={propertyDetails.contactEmail} onChange={(e) => setPropertyField('contactEmail', e.target.value)} /></label>
                  <label>{t('微信账号')}<input value={propertyDetails.contactWechat} onChange={(e) => setPropertyField('contactWechat', e.target.value)} /></label>
                </div>
              </section>
            </div>
          )}

          <div>
            <span className={styles.label}>{t('上传图片或视频（可选）')}</span>
            <label className={styles.upload}>
              {mediaItems.length ? (
                <div className={styles.mediaGrid}>
                  {mediaItems.map((item, index) => (
                    <div className={styles.mediaPreview} key={`${item.file.name}-${index}`}>
                      {item.type === 'video' ? <video src={item.url} controls /> : <img src={item.url} alt={`上传预览 ${index + 1}`} />}
                      <button type="button" aria-label={t('移除媒体')} onClick={(event) => {
                        event.preventDefault();
                        URL.revokeObjectURL(item.url);
                        setMediaItems((items) => items.filter((_, itemIndex) => itemIndex !== index));
                      }}><X size={15} /></button>
                    </div>
                  ))}
                </div>
              ) : (
                <>
                  <ImageSquare size={28} />
                  <span>{t('选择多张图片或视频，最多 12 个')}</span>
                </>
              )}
              <input multiple type="file" accept="image/*,video/*" onChange={handleMedia} />
            </label>
          </div>

          <label>
            {t('标题')}
            <input
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              maxLength={80}
              placeholder={t('输入帖子标题')}
            />
          </label>
          <label>
            {t('描述文案')}
            <textarea
              value={content}
              onChange={(event) => setContent(event.target.value)}
              rows={8}
              placeholder={t('描述内容、时间、地点或物品详情')}
            />
          </label>
          <label>
            {t('标签')}
            <input
              value={tag}
              onChange={(event) => setTag(event.target.value)}
              maxLength={24}
              placeholder={t('例如：大温生活')}
            />
          </label>

          {error && <p className={styles.error}>{error}</p>}
          <div className={styles.actions}>
            <Link href="/explore">{t('取消')}</Link>
            <button type="submit">{t('立即发布')}</button>
          </div>
        </form>
        <LegalFooterLinks />
      </main>
    </div>
  );
}

export const getServerSideProps: GetServerSideProps = async ({ locale }) => ({
  props: { ...(await serverSideTranslations(locale ?? 'en', ['common'])) },
});
