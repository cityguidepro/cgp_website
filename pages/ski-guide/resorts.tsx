import type { GetServerSideProps } from 'next';
import { serverSideTranslations } from 'next-i18next/serverSideTranslations';
import SkiGuidePage from '@/components/SkiGuidePage';
export default function Resorts(){ return <SkiGuidePage initialSection="resorts"/>; }
export const getServerSideProps:GetServerSideProps=async({locale})=>({props:{...(await serverSideTranslations(locale??'en',['common']))}});
