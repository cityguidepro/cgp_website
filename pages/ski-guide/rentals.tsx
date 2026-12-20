import type { GetServerSideProps } from 'next';
import { serverSideTranslations } from 'next-i18next/serverSideTranslations';
import SkiGuidePage from '@/components/SkiGuidePage';
export default function Rent(){ return <SkiGuidePage initialSection="rent"/>; }
export const getServerSideProps:GetServerSideProps=async({locale})=>({props:{...(await serverSideTranslations(locale??'en',['common']))}});
