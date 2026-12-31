'use client';
import { PillTab, PillTabs } from '@/components/PillTabs';
import { CgpChoiceInput, CgpInput, CgpSelect, CgpTextarea } from '@/shared/cgp/controls';
import {
  useState,
  type ChangeEvent,
  type FormEvent,
  type ReactNode,
} from 'react';
import {
  MARKET_CATEGORIES,
  MARKET_PRIMARY_CATEGORIES,
  PAL_THEMES,
  DEMAND_THEMES,
  type DemandTheme,
  type MarketPrimaryCategory,
  type PalTheme,
} from '../utils/content-taxonomy';

function parseTags(value: string) {
  const unique = new Map<string, string>();
  for (const part of value.split(/[#＃]/)) {
    const label = part.trim();
    if (label && !unique.has(label.toLowerCase()))
      unique.set(label.toLowerCase(), label);
  }
  return Array.from(unique.values());
}

export type PublicationKind =
  'industry' | 'post' | 'demand' | 'pal' | 'market' | 'property';

export const publicationTypes: { value: PublicationKind; label: string }[] = [
  { value: 'industry', label: '行业资讯' },
  { value: 'post', label: 'Post' },
  { value: 'pal', label: '找搭子' },
  { value: 'demand', label: '发需求' },
  { value: 'market', label: '二手物品' },
  { value: 'property', label: '房屋信息' },
];

export type Identity = {
  user_id: number;
  nickname: string;
  domain: string;
  default_topic?: string;
  default_kind: PublicationKind;
  location?: string;
  permission?: string;
};
type Media = { file?: File; id?: string; url: string; type: 'image' | 'video' };
export type ArticleInput = {
  article_type: 1 | 2;
  content_kind: PublicationKind;
  article_title: string;
  article_content: string;
  tag: string;
  cate_id: number;
  media_ids: string[];
  is_publish: number;
  region?: string;
  official_id?: number;
  article_id?: number;
  primary_category?: string;
  secondary_category?: string;
  price?: number;
  item_condition?: string;
  address?: string;
  contact_name?: string;
  contact_phone?: string;
  contact_email?: string;
  contact_wechat?: string;
  contact_languages?: string[];
  property_details?: Record<string, string>;
  cover_pic_id?: string;
};
export type Initial = Partial<ArticleInput> & {
  id?: number;
  media?: Media[];
  post_status?: number;
};
type Props = {
  guestMode?: boolean;
  defaultKind?: PublicationKind;
  publishingDisabled?: boolean;
  guestInitial?: Initial;
  topics?: { id: number; cate_name: string; topic_key?: string | null }[];
  styles: Record<string, string>;
  t: (s: string) => string;
  cancel: ReactNode;
  upload: (file: File, author: number) => Promise<string>;
  submit: (post: ArticleInput) => Promise<void>;
  types?: (
    kind: PublicationKind,
    set: (k: PublicationKind) => void,
  ) => ReactNode;
  icons?: ReactNode[];
  official?: {
    accounts: Identity[];
    selected: number;
    categories: { id: number; cate_name: string; topic_key?: string | null }[];
    manager: boolean;
    initial?: Initial;
  };
};
export default function PostComposer({
  styles,
  t,
  cancel,
  upload,
  submit,
  types,
  icons,
  official,
  guestMode,
  publishingDisabled,
  defaultKind = 'post',
  guestInitial,
  topics,
}: Props) {
  const initial = official?.initial ?? guestInitial;
  const availableTopics = official?.categories ?? topics;
  const [author, setAuthor] = useState(official?.selected || 0);
  const account = official?.accounts.find((a) => a.user_id === author);
  const [region, setRegion] = useState(
    initial?.region || account?.location || '',
  );
  const [chosenTopic, setCategory] = useState(initial?.cate_id);
  const category = chosenTopic ?? availableTopics?.find((topic) => topic.topic_key === 'local-guide')?.id ?? 1;
  const [preview, setPreview] = useState(false);
  const [busy, setBusy] = useState(false);
  const [publicationKind, setPublicationKind] = useState<PublicationKind>(
    initial?.content_kind || account?.default_kind || defaultKind,
  );
  const [title, setTitle] = useState(initial?.article_title || '');
  const [content, setContent] = useState(initial?.article_content || '');
  const [tags, setTags] = useState(() =>
    parseTags(initial?.tag || account?.default_topic || ''),
  );
  const [tagInput, setTagInput] = useState('');
  const tag = parseTags([...tags, tagInput].join('#')).join(' #');
  function commitTags() {
    setTags(parseTags(tag));
    setTagInput('');
  }
  const [demandTheme, setDemandTheme] = useState<DemandTheme>(
    DEMAND_THEMES.find((theme) => theme === initial?.primary_category) ?? DEMAND_THEMES[0],
  );
  const [palTheme, setPalTheme] = useState<PalTheme>(
    (initial?.content_kind === 'pal' &&
      (initial.primary_category as PalTheme)) ||
      '咖啡',
  );
  const [marketPrimary, setMarketPrimary] = useState<MarketPrimaryCategory>(
    (initial?.content_kind === 'market' &&
      (initial.primary_category as MarketPrimaryCategory)) ||
      '手机通讯',
  );
  const [marketSecondary, setMarketSecondary] = useState(
    initial?.secondary_category || 'iPhone',
  );
  const [price, setPrice] = useState(initial?.price?.toString() || '');
  const [itemCondition, setItemCondition] = useState(
    initial?.item_condition || '几乎全新',
  );
  const [address, setAddress] = useState(initial?.address || '');
  const [contactName, setContactName] = useState(initial?.contact_name || '');
  const [contactPhone, setContactPhone] = useState(
    initial?.contact_phone || '',
  );
  const [contactEmail, setContactEmail] = useState(
    initial?.contact_email || '',
  );
  const [contactWechat, setContactWechat] = useState(
    initial?.contact_wechat || '',
  );
  const [contactLanguages, setContactLanguages] = useState<string[]>(
    initial?.contact_languages || ['普通话'],
  );
  const [propertyDetails, setPropertyDetails] = useState<
    Record<string, string>
  >({
    listingType: '出租',
    propertyType: '公寓',
    city: 'Vancouver',
    address: '',
    price: '',
    bedrooms: '1',
    bathrooms: '1',
    den: '0',
    area: '',
    furnishing: '无家具',
    pets: '需协商',
    parking: '1',
    availableDate: '',
    leaseTerm: '一年',
    utilities: '水',
    contactName: '',
    contactPhone: '',
    contactEmail: '',
    contactWechat: '',
    ...initial?.property_details,
  });
  const setPropertyField = (key: string, value: string) =>
    setPropertyDetails((current) => ({ ...current, [key]: value }));
  const [mediaItems, setMediaItems] = useState<Media[]>(initial?.media || []);
  const [error, setError] = useState('');
  function pick(id: number) {
    const next = official?.accounts.find((a) => a.user_id === id);
    setAuthor(id);
    setTags(parseTags(next?.default_topic || ''));
    setTagInput('');
    setRegion(next?.location || '');
    setPublicationKind(next?.default_kind || 'post');
  }
  const handleMedia = (event: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files || []);
    if (!files.length) return;
    if (mediaItems.length + files.length > 12) {
      setError(t('每篇帖子最多上传 12 个图片或视频'));
      return;
    }
    if (
      guestMode &&
      files.some(
        (file) =>
          file.size > 4 * 1024 * 1024 ||
          !/^image\/(jpeg|png|gif|webp)$/.test(file.type),
      )
    ) {
      setError('请上传 4 MB 以内的 JPG、PNG、GIF 或 WebP 图片');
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
        type: file.type.startsWith('video/')
          ? ('video' as const)
          : ('image' as const),
      })),
    ]);
    event.target.value = '';
    setError('');
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (busy || publishingDisabled) return;
    const draft =
      (event.nativeEvent as SubmitEvent).submitter?.getAttribute('value') ===
      'draft';
    if (official && !account) {
      setError('请选择官方账号');
      return;
    }
    setError('');
    if (Array.from(tag).length > 40) {
      setError('标签总长度不能超过 40 个字符，请精简后再发布');
      return;
    }
    if (!title.trim() || !content.trim() || (!draft && !tag.trim())) {
      setError(t('请填写标题、描述文案和标签'));
      return;
    }
    if (
      !draft &&
      publicationKind === 'market' &&
      (!price ||
        !address.trim() ||
        !contactName.trim() ||
        (!guestMode && !contactPhone.trim()))
    ) {
      setError(
        guestMode
          ? '请填写价格、地址和联系人姓名'
          : '请填写价格、地址、联系人姓名和手机号码',
      );
      return;
    }
    if (
      !draft &&
      publicationKind === 'property' &&
      (!propertyDetails.address.trim() ||
        !propertyDetails.price ||
        !propertyDetails.contactName.trim() ||
        (!guestMode && !propertyDetails.contactPhone.trim()))
    ) {
      setError(
        guestMode
          ? '请填写房屋地址、价格和联系人姓名'
          : '请填写房屋地址、价格、联系人姓名和手机号码',
      );
      return;
    }

    setBusy(true);
    try {
      const mediaIds: string[] = [];
      for (const item of mediaItems) {
        if (item.file) mediaIds.push(await upload(item.file, author));
        else if (item.id) mediaIds.push(item.id);
      }
      await submit({
        ...(official
          ? { official_id: author, article_id: initial?.id, region }
          : {}),
        article_type: content.trim().length > 180 ? 1 : 2,
        content_kind: publicationKind,
        cover_pic_id: mediaIds[0] || undefined,
        media_ids: mediaIds,
        article_title: title.trim(),
        article_content: content
          .trim()
          .split(/\n+/)
          .filter(Boolean)
          .map(
            (paragraph) =>
              `<p>${paragraph
                .replace(/&/g, '&amp;')
                .replace(/</g, '&lt;')
                .replace(/>/g, '&gt;')}</p>`,
          )
          .join(''),
        cate_id: category,
        tag,
        primary_category:
          publicationKind === 'pal'
            ? palTheme
            : publicationKind === 'market'
              ? marketPrimary
              : publicationKind === 'demand'
                ? demandTheme
                : undefined,
        secondary_category:
          publicationKind === 'market' ? marketSecondary : undefined,
        price: publicationKind === 'market' ? Number(price) : undefined,
        item_condition:
          publicationKind === 'market' ? itemCondition : undefined,
        address: publicationKind === 'market' ? address.trim() : undefined,
        contact_name:
          publicationKind === 'market' ? contactName.trim() : undefined,
        contact_phone:
          publicationKind === 'market' && contactPhone.trim()
            ? `+1 ${contactPhone.trim().replace(/^\+?1\s*/, '')}`
            : undefined,
        contact_email:
          publicationKind === 'market'
            ? contactEmail.trim() || undefined
            : undefined,
        contact_wechat:
          publicationKind === 'market'
            ? contactWechat.trim() || undefined
            : undefined,
        contact_languages:
          publicationKind === 'market' ? contactLanguages : undefined,
        property_details:
          publicationKind === 'property' ? propertyDetails : undefined,
        is_publish: draft ? 0 : 1,
      });
    } catch (e) {
      setError(e instanceof Error ? e.message : '保存失败');
    } finally {
      setBusy(false);
    }
  };
  return (
    <form className={styles.form} onSubmit={handleSubmit}>
      {official && (
        <>
          <div className={styles.selectField}>
            <span>{t('发布身份')}</span>
            <CgpSelect
              label={t('发布身份')}
              placeholder={t('请选择')}
              disabled={!!initial?.id || busy}
              value={String(author)}
              onChange={(value) => pick(Number(value))}
              options={[
                { value: '0', label: t('选择已授权的官方账号') },
                ...official.accounts.map((account) => ({
                  value: String(account.user_id), label: `${account.nickname} · @${account.domain}`,
                })),
              ]}
            />
          </div>
          <label>
            地区
            <CgpInput
              value={region}
              maxLength={120}
              onChange={(e) => setRegion(e.target.value)}
            />
          </label>
        </>
      )}
      <fieldset>
        <legend>{t('帖子类型')}</legend>
        <div className={styles.types}>
          {types
            ? types(publicationKind, setPublicationKind)
            : publicationTypes.map((k) => (
                <button
                  type="button"
                  key={k.value}
                  aria-pressed={publicationKind === k.value}
                  onClick={() => setPublicationKind(k.value)}
                >
                  {t(k.label)}
                </button>
              ))}
        </div>
      </fieldset>
      {publicationKind === 'demand' && (
        <fieldset>
          <legend>{t('需求分类')}</legend>
          <div className={styles.types}>
            <PillTabs label={t('需求分类')}>
              {DEMAND_THEMES.map((theme) => (
                <PillTab key={theme} active={demandTheme === theme} onClick={() => setDemandTheme(theme)}>
                  {t(theme)}
                </PillTab>
              ))}
            </PillTabs>
          </div>
        </fieldset>
      )}
      {publicationKind === 'pal' && (
        <div className={styles.selectField}>
          <span>{t('找搭子主题')}</span>
          <CgpSelect
            label={t('找搭子主题')}
            placeholder={t('请选择')}
            value={palTheme}
            onChange={(value) => setPalTheme(value as PalTheme)}
            options={PAL_THEMES.map((value) => ({ value, label: t(value) }))}
          />
        </div>
      )}

      {publicationKind === 'market' && (
        <div className={styles.marketFields}>
          <div className={styles.categoryFields}>
            <div className={styles.selectField}>
              <span>{t('一级分类')}</span>
              <CgpSelect
                label={t('一级分类')}
                placeholder={t('请选择')}
                value={marketPrimary}
                onChange={(value) => {
                  const primary = value as MarketPrimaryCategory;
                  setMarketPrimary(primary);
                  setMarketSecondary(MARKET_CATEGORIES[primary][0]);
                }}
                options={MARKET_PRIMARY_CATEGORIES.map((value) => ({ value, label: t(value) }))}
              />
            </div>
            <div className={styles.selectField}>
              <span>{t('二级分类')}</span>
              <CgpSelect
                label={t('二级分类')}
                placeholder={t('请选择')}
                value={marketSecondary}
                onChange={(value) => setMarketSecondary(value)}
                options={MARKET_CATEGORIES[marketPrimary].map((value) => ({ value, label: t(value) }))}
              />
            </div>
          </div>
          <div className={styles.categoryFields}>
            <label>
              {t('价格')}
              <div className={styles.priceInput}>
                <span>$</span>
                <CgpInput
                  required
                  min="0"
                  step="0.01"
                  type="number"
                  value={price}
                  onChange={(event) => setPrice(event.target.value)}
                  placeholder="0.00"
                />
              </div>
            </label>
            <div className={styles.selectField}>
              <span>{t('新旧程度')}</span>
              <CgpSelect
                label={t('新旧程度')}
                placeholder={t('请选择')}
                value={itemCondition}
                onChange={(value) => setItemCondition(value)}
                options={['全新未使用', '几乎全新', '轻微使用痕迹', '正常使用痕迹', '需要维修'].map((value) => ({ value, label: t(value) }))}
              />
            </div>
          </div>
          <label>
            {t('地址')}
            <CgpInput
              required
              value={address}
              onChange={(event) => setAddress(event.target.value)}
              placeholder="请输入交收地点或所在区域"
            />
          </label>
          <section className={styles.contactFields}>
            <h3>{t('联系方式')}</h3>
            <div className={styles.categoryFields}>
              <label>
                {t('联系人姓名')}
                <CgpInput
                  required
                  value={contactName}
                  onChange={(event) => setContactName(event.target.value)}
                />
              </label>
              <label>
                {guestMode ? '手机号码（选填）' : t('手机号码')}
                <div className={styles.phoneInput}>
                  <span>+1</span>
                  <CgpInput
                    required
                    type="tel"
                    value={contactPhone}
                    onChange={(event) => setContactPhone(event.target.value)}
                    placeholder="604 000 0000"
                  />
                </div>
              </label>
              <label>
                {t('邮箱地址')}
                <CgpInput
                  type="email"
                  value={contactEmail}
                  onChange={(event) => setContactEmail(event.target.value)}
                  placeholder="name@example.com"
                />
              </label>
              <label>
                {t('微信账号')}
                <CgpInput
                  value={contactWechat}
                  onChange={(event) => setContactWechat(event.target.value)}
                />
              </label>
            </div>
            <fieldset className={styles.languages}>
              <legend>{t('沟通语言')}</legend>
              {['普通话', '粤语', '英语'].map((language) => (
                <label key={language}>
                  <CgpChoiceInput
                    type="checkbox"
                    checked={contactLanguages.includes(language)}
                    onChange={() =>
                      setContactLanguages((current) =>
                        current.includes(language)
                          ? current.filter((item) => item !== language)
                          : [...current, language],
                      )
                    }
                  />
                  {t(language)}
                </label>
              ))}
            </fieldset>
          </section>
        </div>
      )}

      {publicationKind === 'property' && (
        <div className={styles.propertyForm}>
          <section className={styles.formSection}>
            <div className={styles.sectionHeading}>
              <span>01</span>
              <div>
                <h3>{t('房源类型')}</h3>
                <p>选择发布用途与物业类型</p>
              </div>
            </div>
            <div className={styles.propertyGrid}>
              <div className={styles.selectField}>
                <span>{t('发布类型')}</span>
                <CgpSelect
                  label={t('发布类型')}
                  placeholder={t('请选择')}
                  value={propertyDetails.listingType}
                  onChange={(value) =>
                    setPropertyField('listingType', value)
                  }
                  options={['出租', '出售', '转租', '合租'].map((value) => ({ value, label: t(value) }))}
                />
              </div>
              <div className={styles.selectField}>
                <span>{t('物业类型')}</span>
                <CgpSelect
                  label={t('物业类型')}
                  placeholder={t('请选择')}
                  value={propertyDetails.propertyType}
                  onChange={(value) =>
                    setPropertyField('propertyType', value)
                  }
                  options={['公寓', '独立屋', '联排别墅', '地下室', '单间', '商业地产'].map((value) => ({ value, label: t(value) }))}
                />
              </div>
            </div>
          </section>
          <section className={styles.formSection}>
            <div className={styles.sectionHeading}>
              <span>02</span>
              <div>
                <h3>{t('位置与价格')}</h3>
                <p>用于地产列表、地图与价格筛选</p>
              </div>
            </div>
            <div className={styles.propertyGrid}>
              <div className={styles.selectField}>
                <span>{t('城市')}</span>
                <CgpSelect
                  label={t('城市')}
                  placeholder={t('请选择')}
                  value={propertyDetails.city}
                  onChange={(value) => setPropertyField('city', value)}
                  options={['Vancouver', 'Richmond', 'Burnaby', 'Surrey', 'Coquitlam', 'North Vancouver', 'West Vancouver', 'Delta', 'Langley'].map((value) => ({ value, label: t(value) }))}
                />
              </div>
              <label>
                {propertyDetails.listingType === '出售' ? t('售价') : t('月租')}
                <div className={styles.priceInput}>
                  <span>$</span>
                  <CgpInput
                    required
                    min="0"
                    type="number"
                    value={propertyDetails.price}
                    onChange={(e) => setPropertyField('price', e.target.value)}
                    placeholder="0"
                  />
                </div>
              </label>
              <label className={styles.fullField}>
                {t('详细地址')}
                <CgpInput
                  required
                  value={propertyDetails.address}
                  onChange={(e) => setPropertyField('address', e.target.value)}
                  placeholder="街道地址、门牌号及邮编"
                />
              </label>
            </div>
          </section>
          <section className={styles.formSection}>
            <div className={styles.sectionHeading}>
              <span>03</span>
              <div>
                <h3>{t('房屋信息')}</h3>
                <p>字段与地产模块的房源卡片保持一致</p>
              </div>
            </div>
            <div className={styles.propertyGridFour}>
              <div className={styles.selectField}>
                <span>{t('卧室')}</span>
                <CgpSelect
                  label={t('卧室')}
                  placeholder={t('请选择')}
                  value={propertyDetails.bedrooms}
                  onChange={(value) => setPropertyField('bedrooms', value)}
                  options={['Studio', '1', '2', '3', '4', '5+'].map((value) => ({ value, label: value }))}
                />
              </div>
              <div className={styles.selectField}>
                <span>{t('卫生间')}</span>
                <CgpSelect
                  label={t('卫生间')}
                  placeholder={t('请选择')}
                  value={propertyDetails.bathrooms}
                  onChange={(value) =>
                    setPropertyField('bathrooms', value)
                  }
                  options={['1', '1.5', '2', '2.5', '3', '4+'].map((value) => ({ value, label: value }))}
                />
              </div>
              <div className={styles.selectField}>
                <span>Den</span>
                <CgpSelect
                  label="Den"
                  placeholder={t('请选择')}
                  value={propertyDetails.den}
                  onChange={(value) => setPropertyField('den', value)}
                  options={['0', '1', '2+'].map((value) => ({ value, label: value }))}
                />
              </div>
              <label>
                {t('面积')}
                <div className={styles.unitInput}>
                  <CgpInput
                    min="0"
                    type="number"
                    value={propertyDetails.area}
                    onChange={(e) => setPropertyField('area', e.target.value)}
                  />
                  <span>sqft</span>
                </div>
              </label>
              <div className={styles.selectField}>
                <span>{t('家具')}</span>
                <CgpSelect
                  label={t('家具')}
                  placeholder={t('请选择')}
                  value={propertyDetails.furnishing}
                  onChange={(value) =>
                    setPropertyField('furnishing', value)
                  }
                  options={['无家具', '部分家具', '家具齐全'].map((value) => ({ value, label: t(value) }))}
                />
              </div>
              <div className={styles.selectField}>
                <span>{t('宠物')}</span>
                <CgpSelect
                  label={t('宠物')}
                  placeholder={t('请选择')}
                  value={propertyDetails.pets}
                  onChange={(value) => setPropertyField('pets', value)}
                  options={['允许', '不允许', '需协商'].map((value) => ({ value, label: t(value) }))}
                />
              </div>
              <div className={styles.selectField}>
                <span>{t('停车位')}</span>
                <CgpSelect
                  label={t('停车位')}
                  placeholder={t('请选择')}
                  value={propertyDetails.parking}
                  onChange={(value) => setPropertyField('parking', value)}
                  options={['0', '1', '2', '3+'].map((value) => ({ value, label: value }))}
                />
              </div>
              <div className={styles.selectField}>
                <span>{t('最短租期')}</span>
                <CgpSelect
                  label={t('最短租期')}
                  placeholder={t('请选择')}
                  value={propertyDetails.leaseTerm}
                  onChange={(value) =>
                    setPropertyField('leaseTerm', value)
                  }
                  options={['短租', '半年', '一年', '一年以上'].map((value) => ({ value, label: t(value) }))}
                />
              </div>
              <label>
                {t('可入住日期')}
                <CgpInput
                  type="date"
                  value={propertyDetails.availableDate}
                  onChange={(e) =>
                    setPropertyField('availableDate', e.target.value)
                  }
                />
              </label>
              <div className={styles.selectField}>
                <span>{t('费用包含')}</span>
                <CgpSelect
                  label={t('费用包含')}
                  placeholder={t('请选择')}
                  value={propertyDetails.utilities}
                  onChange={(value) =>
                    setPropertyField('utilities', value)
                  }
                  options={['不包含', '水', '水、电', '水、电、网', '全部包含'].map((value) => ({ value, label: t(value) }))}
                />
              </div>
            </div>
          </section>
          <section className={styles.formSection}>
            <div className={styles.sectionHeading}>
              <span>04</span>
              <div>
                <h3>{t('联系方式')}</h3>
                <p>仅用于房源咨询</p>
              </div>
            </div>
            <div className={styles.propertyGrid}>
              <label>
                {t('联系人姓名')}
                <CgpInput
                  required
                  value={propertyDetails.contactName}
                  onChange={(e) =>
                    setPropertyField('contactName', e.target.value)
                  }
                />
              </label>
              <label>
                {guestMode ? '手机号码（选填）' : t('手机号码')}
                <div className={styles.phoneInput}>
                  <span>+1</span>
                  <CgpInput
                    required
                    type="tel"
                    value={propertyDetails.contactPhone}
                    onChange={(e) =>
                      setPropertyField('contactPhone', e.target.value)
                    }
                    placeholder="604 000 0000"
                  />
                </div>
              </label>
              <label>
                {t('邮箱地址')}
                <CgpInput
                  type="email"
                  value={propertyDetails.contactEmail}
                  onChange={(e) =>
                    setPropertyField('contactEmail', e.target.value)
                  }
                />
              </label>
              <label>
                {t('微信账号')}
                <CgpInput
                  value={propertyDetails.contactWechat}
                  onChange={(e) =>
                    setPropertyField('contactWechat', e.target.value)
                  }
                />
              </label>
            </div>
          </section>
        </div>
      )}

      <div>
        <span className={styles.label}>
          {guestMode ? '上传图片（可选）' : t('上传图片或视频（可选）')}
        </span>
        <label className={styles.upload}>
          {mediaItems.length ? (
            <div className={styles.mediaGrid}>
              {mediaItems.map((item, index) => (
                <div
                  className={styles.mediaPreview}
                  key={`${item.file?.name || item.id}-${index}`}
                >
                  {item.type === 'video' ? (
                    <video src={item.url} controls />
                  ) : (
                    <img src={item.url} alt={`上传预览 ${index + 1}`} />
                  )}
                  <button
                    type="button"
                    aria-label={t('移除媒体')}
                    onClick={(event) => {
                      event.preventDefault();
                      URL.revokeObjectURL(item.url);
                      setMediaItems((items) =>
                        items.filter((_, itemIndex) => itemIndex !== index),
                      );
                    }}
                  >
                    {icons?.[0] || '×'}
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <>
              {icons?.[1]}
              <strong>{t('选择文件')}</strong>
              <span>
                {guestMode
                  ? '最多 12 张，每张不超过 4 MB'
                  : t('选择多张图片或视频，最多 12 个')}
              </span>
            </>
          )}
          <input
            multiple
            type="file"
            accept={
              guestMode
                ? 'image/jpeg,image/png,image/webp,image/gif'
                : 'image/*,video/*'
            }
            onChange={handleMedia}
          />
        </label>
      </div>

      <label>
        {t('标题')}
        <CgpInput
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          maxLength={80}
          placeholder={t('输入帖子标题')}
        />
      </label>
      <label>
        {t('描述文案')}
        <CgpTextarea
          value={content}
          onChange={(event) => setContent(event.target.value)}
          rows={8}
          placeholder={t('描述内容、时间、地点或物品详情')}
        />
      </label>
      {!!availableTopics?.length && (
        <div className={styles.selectField}>
          <span>{t('主题')}</span>
          <CgpSelect
            label={t('主题')}
            placeholder={t('请选择')}
            value={String(category)}
            onChange={(value) => setCategory(Number(value))}
            options={[
              ...(!availableTopics.some((topic) => topic.id === category)
                ? [{ value: String(category), label: t('原有主题') }]
                : []),
              ...availableTopics.map((topic) => ({ value: String(topic.id), label: topic.cate_name })),
            ]}
          />
        </div>
      )}
      <div>
        <label>
          {official ? '主题标签' : t('标签')}
          <CgpInput
            value={tagInput}
            placeholder="#大温生活 #跨境电商"
            onChange={(event) => setTagInput(event.target.value)}
            onBlur={commitTags}
            onKeyDown={(event) => {
              if (
                event.nativeEvent.isComposing ||
                event.nativeEvent.keyCode === 229
              )
                return;
              if (event.key === 'Enter') {
                event.preventDefault();
                commitTags();
              } else if (
                (event.key === '#' || event.key === '＃') &&
                event.currentTarget.selectionStart === tagInput.length &&
                parseTags(tagInput).length
              ) {
                event.preventDefault();
                commitTags();
                setTagInput('#');
              }
            }}
          />
        </label>
        <small>用 # 分隔多个标签，按回车确认</small>
        {tags.length > 0 && (
          <div className={styles.tagList}>
            {tags.map((label) => (
              <button
                type="button"
                key={label}
                aria-label={'移除标签 ' + label}
                onClick={() =>
                  setTags((previous) =>
                    previous.filter((item) => item !== label),
                  )
                }
              >
                #{label} <span aria-hidden="true">×</span>
              </button>
            ))}
          </div>
        )}
      </div>

      {error && (
        <p role="alert" className={styles.error}>
          {error}
        </p>
      )}
      {preview && (
        <article className={styles.preview}>
          <strong>
            {account?.nickname} · {region}
          </strong>
          <h2>{title}</h2>
          <p style={{ whiteSpace: 'pre-wrap' }}>{content}</p>
          <small>
            #{tag} · {publicationKind}
          </small>
          {mediaItems.map((m, i) =>
            m.type === 'video' ? (
              <video key={i} controls src={m.url} />
            ) : (
              <img key={i} src={m.url} alt="附件" />
            ),
          )}
        </article>
      )}
      <div className={styles.actions}>
        {cancel}
        {official && (
          <>
            <button type="button" onClick={() => setPreview(!preview)}>
              {preview ? '收起预览' : '预览'}
            </button>
            {initial?.post_status !== 1 && (
              <button
                disabled={busy}
                type="submit"
                formNoValidate
                value="draft"
              >
                保存草稿
              </button>
            )}
          </>
        )}
        {(!official ||
          official.manager ||
          account?.permission === 'publisher') && (
          <button
            disabled={busy || publishingDisabled}
            type="submit"
            value="publish"
          >
            {busy
              ? '保存中…'
              : initial?.post_status === 1
                ? '更新帖子'
                : t('立即发布')}
          </button>
        )}
      </div>
    </form>
  );
}
