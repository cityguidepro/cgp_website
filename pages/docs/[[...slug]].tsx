import { getStaticPaths as paths, loadReader } from '@/components/Reader/data';
export { default } from '@/components/Reader';

export const getStaticPaths = paths;
export const getStaticProps = loadReader(false);
