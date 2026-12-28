import type { DemoPost } from '@/utils/demo-posts';
export function samplePosts(text: Record<string, string>): DemoPost[] {
  return ['snow', 'trail', 'hike'].map((key, i) => ({
    id: 'xhs-preview-' + key,
    authorName: text.author,
    authorDomain: 'profile/preview',
    authorAvatar: '/demo-avatar-agent.png',
    title: text[key],
    description: text.copy,
    content: [],
    tag: text.source,
    type: i === 1 ? 'video' : 'image',
    image: [
      '/cypress-mountain.jpg',
      '/grouse-mountain.webp',
      '/whistler-blackcomb.webp',
    ][i],
  }));
}
