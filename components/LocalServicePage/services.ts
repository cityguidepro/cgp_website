import {
  AirplaneTilt,
  Car,
  Drop,
  House,
  Lightning,
  PaintBrush,
  Tree,
  Wind,
} from '@/components/icons';
export const services = [
  ['水管维修', Drop],
  ['电工服务', Lightning],
  ['暖气空调', Wind],
  ['房屋装修', House],
  ['油漆粉刷', PaintBrush],
  ['园艺维护', Tree],
  ['汽车服务', Car],
  ['搬家清洁', AirplaneTilt],
] as const;
