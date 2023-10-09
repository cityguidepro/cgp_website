import type { GetServerSideProps, InferGetServerSidePropsType } from 'next';
import { serverSideTranslations } from 'next-i18next/serverSideTranslations';
import { useTranslation } from 'next-i18next';
import Main from '@/components/Layouts/Main';
import PageContent from '@/components/PageContent';
import CardLogin from '@/components/CardLogin';
import styles from '@/styles/auth.module.scss';

type Props = {
  next: string;
};

const Auth: React.FC<Props> = ({ next }) => {
  const { t } = useTranslation('common');
  return (
    <Main>
      <style jsx global>{`
        body {
          background-color: var(--color-intro-bg);
        }
      `}</style>
      <PageContent>
        <div className={styles.login}>
          <CardLogin expand={true} next={next} />
        </div>
      </PageContent>
    </Main>
  );
};

// This gets called on every request
export const getServerSideProps: GetServerSideProps<Props> = async ({
  locale,
  query,
}) => {
  const { next } = query;
  return {
    props: {
      ...(await serverSideTranslations(locale ?? 'en', ['common'])),
      next: (next as string) || '/',
    },
  };
};
export default Auth;
