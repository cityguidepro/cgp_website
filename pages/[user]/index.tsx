import DockLayout from '@/components/Dock/Layout';
import Agent from '@/components/Agent';
import type { GetServerSideProps } from 'next';
import { serverSideTranslations } from 'next-i18next/serverSideTranslations';

export default function User() {
  return (
    <DockLayout>
      <Agent />
    </DockLayout>
  );
}

export const getServerSideProps: GetServerSideProps = async ({ locale }) => ({
  props: {
    ...(await serverSideTranslations(locale ?? 'en', ['common'])),
  },
});
