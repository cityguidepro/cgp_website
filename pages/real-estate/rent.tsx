import type { GetServerSideProps } from 'next';
import { serverSideTranslations } from 'next-i18next/serverSideTranslations';
import RealEstatePage from '@/components/RealEstatePage';
export default function Rent(){ return <RealEstatePage initialSection="rent"/>; }
export const getServerSideProps:GetServerSideProps=async({locale})=>({props:{...(await serverSideTranslations(locale??'en',['common']))}});
