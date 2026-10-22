export type PublicProfile = {
  domain: string;
  nickname: string;
  avatar: string;
  introduction: string;
  is_pro: number;
};

export const demoProfiles: Record<string, PublicProfile> = {
  kathleen: {
    domain: 'kathleen',
    nickname: 'Kathleen',
    avatar: '/figma/home/avatar.png',
    introduction: '分享大温生活、设计、活动和本地好物。',
    is_pro: 0,
  },
  alex: {
    domain: 'alex',
    nickname: 'Alex',
    avatar: '/figma/pal/avatar-2.png',
    introduction: '喜欢户外、电影和认识新朋友。',
    is_pro: 0,
  },
};

export const getDemoProfile = (domain: string): PublicProfile =>
  demoProfiles[domain.toLowerCase()] ?? {
    domain,
    nickname: domain.charAt(0).toUpperCase() + domain.slice(1),
    avatar: '/placeholder.svg',
    introduction: 'CityGuidePro 社区用户。',
    is_pro: 0,
  };
