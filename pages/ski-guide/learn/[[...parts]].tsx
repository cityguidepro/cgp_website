import type { GetServerSideProps } from 'next';
import { serverSideTranslations } from 'next-i18next/serverSideTranslations';
import Learn, { type LearnProps } from '@/components/SkiLearn';

export default Learn;
export const getServerSideProps: GetServerSideProps<LearnProps> = async ({
  params,
  req,
  query,
  locale,
  res,
}) => {
  const parts = params?.parts || [];
  if (
    !Array.isArray(parts) ||
    parts.length > 2 ||
    parts.some((p) => !/^[a-z0-9-]+$/.test(p))
  )
    return { notFound: true };
  const i18n = await serverSideTranslations(locale ?? 'en', ['common']);
  const hub =
    process.env.CGP_LEARN_HUB ||
    (process.env.NODE_ENV === 'development' && !process.env.VERCEL
      ? 'http://127.0.0.1:3022'
      : 'https://admin.cityguidepro.ca');
  try {
    let data: NonNullable<LearnProps['data']>;
    const preview =
      process.env.NODE_ENV === 'development' &&
      !process.env.VERCEL &&
      ['127.0.0.1', '::1', '::ffff:127.0.0.1'].includes(
        req.socket.remoteAddress || '',
      ) &&
      /^(localhost|127[.]0[.]0[.]1)(:\d+)?$/.test(req.headers.host || '') &&
      query.preview !== 'off';
    if (
      preview &&
      (await import('fs')).existsSync('../.local/learn-preview.json')
    ) {
      const { details, ...catalog } = JSON.parse(
        await (
          await import('fs/promises')
        ).readFile('../.local/learn-preview.json', 'utf8'),
      );
      data = {
        ...catalog,
        preview: true,
        ...(parts[1] ? { detail: details[parts[1]] } : {}),
      };
      res.setHeader('Cache-Control', 'private, no-store');
      res.setHeader('X-Robots-Tag', 'noindex');
    } else {
      const url = new URL('/api/ski-learn', hub);
      if (parts[1]) url.searchParams.set('article', parts[1]);
      const response = await fetch(url, {
        signal: AbortSignal.timeout(6000),
        redirect: 'error',
      });
      if (!response.ok) throw Error('Unavailable');
      data = await response.json();
    }
    const category = data.categories.find((c) => c.slug === parts[0]);
    if (
      (parts.length && !category) ||
      (parts[1] &&
        (!data.detail ||
          data.detail.category !== category?.id ||
          data.detail.slug !== parts[1]))
    )
      return { notFound: true };
    return { props: { ...i18n, data, chapter: parts[0] || '' } };
  } catch {
    res.statusCode = 503;
    return { props: { ...i18n, data: null, chapter: '' } };
  }
};
