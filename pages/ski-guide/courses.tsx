import { resortProps } from '@/server/resorts';
import type { ResortInfo } from '@/data/public-resorts';
export const getServerSideProps = resortProps;
import SkiGuidePage from '@/components/SkiGuidePage';
export default function Courses({ catalog }: { catalog: ResortInfo[] | null }) {
  return <SkiGuidePage catalog={catalog} initialSection="courses" />;
}
