import type {GetServerSideProps} from 'next'
import {serverSideTranslations} from 'next-i18next/serverSideTranslations'
export {default} from '@/components/Xhs'
export const getServerSideProps:GetServerSideProps=async({locale})=>({props:await serverSideTranslations(locale||'cn',['common'])})
