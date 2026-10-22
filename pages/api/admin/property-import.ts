import type { NextApiRequest, NextApiResponse } from 'next';

const authorized = (req: NextApiRequest) =>
  req.cookies['cgp-admin-session'] === process.env.ADMIN_SESSION_TOKEN;

const decode = (value = '') => value
  .replace(/&#x2B;/gi, '+').replace(/&amp;/gi, '&').replace(/&quot;/gi, '"')
  .replace(/&#39;|&#x27;/gi, "'").replace(/&nbsp;/gi, ' ').trim();

const meta = (html: string, property: string) => {
  const escaped = property.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return decode(html.match(new RegExp(`<meta[^>]+(?:property|name)=["']${escaped}["'][^>]+content=["']([^"']*)`, 'i'))?.[1] || '');
};

const textAfter = (text: string, label: string) =>
  text.match(new RegExp(`${label}\\s+([^\\n]+)`, 'i'))?.[1]?.trim() || '';

const feature = (html: string, label: string) => {
  const escaped = label.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const block = html.match(new RegExp(`<div[^>]+class=["'][^"']*carac-title[^"']*["'][^>]*>\\s*${escaped}\\s*</div>[\\s\\S]*?<div[^>]+class=["'][^"']*carac-value[^"']*["'][^>]*>([\\s\\S]*?)</div>`, 'i'))?.[1] || '';
  return decode(block.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' '));
};

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (!authorized(req)) return res.status(401).json({ message: 'Unauthorized' });
  if (req.method !== 'POST') return res.status(405).json({ message: 'Method not allowed' });
  try {
    const url = new URL(String(req.body?.url || ''));
    if (url.protocol !== 'https:' || !['realtylink.org', 'www.realtylink.org'].includes(url.hostname)) {
      return res.status(400).json({ message: '目前仅支持 Realtylink.org 的 HTTPS 房源链接' });
    }
    const response = await fetch(url.toString(), {
      headers: { 'User-Agent': 'CityGuidePro property importer/1.0' },
      signal: AbortSignal.timeout(15000),
    });
    if (!response.ok) return res.status(422).json({ message: `来源页面读取失败 (${response.status})` });
    const html = await response.text();
    const visible = decode(html.replace(/<script[\s\S]*?<\/script>/gi, '').replace(/<style[\s\S]*?<\/style>/gi, '').replace(/<[^>]+>/g, '\n').replace(/\n\s*\n/g, '\n'));
    const address = decode((html.match(/<h2[^>]+class="[^"]*property-summary-header__address[^"]*"[^>]*>([\s\S]*?)<\/h2>/i)?.[1] || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' '));
    const price = html.match(/itemprop="price" content="(\d+)"/i)?.[1] || '';
    const description = decode(html.match(/class="remarks-text"[^>]*>([\s\S]*?)<\/div>/i)?.[1]?.replace(/<[^>]+>/g, ' ') || meta(html, 'description'));
    const mls = decode(html.match(/id="ListingDisplayId"[^>]*>([^<]+)/i)?.[1] || '');
    const coordinates = {
      latitude: html.match(/itemprop="latitude" content="([^"]+)"/i)?.[1] || '',
      longitude: html.match(/itemprop="longitude" content="([^"]+)"/i)?.[1] || '',
    };
    let images: string[] = [];
    const imageJson = html.match(/window\.MosaicPhotoUrls\s*=\s*(\[[^;]+\])/i)?.[1];
    if (imageJson) { try { images = JSON.parse(imageJson); } catch (_) {} }
    if (!images.length && meta(html, 'og:image')) images = [meta(html, 'og:image')];
    images = Array.from(new Set(images.map(item => decode(item)))).slice(0, 12);
    const soldPriceHistory = Array.from(html.matchAll(/<tr>\s*<td>\s*([^<]+)\s*<\/td>\s*<td>\s*([^<]+)\s*<\/td>\s*<\/tr>/gi))
      .map(match => `${decode(match[1])}|${decode(match[2])}`).slice(0, 20);
    const realtorBlock = html.match(/<div class="realtor-card">([\s\S]*?)<\/div>\s*<\/div>\s*<\/div>\s*<\/div>/i)?.[1] || html;
    const realtorName = decode(realtorBlock.match(/class="app-heading realtor-name"[^>]*>([^<]+)/i)?.[1] || '');
    const realtorPhoto = decode(realtorBlock.match(/<img src="([^"]+)"/i)?.[1] || '');
    const realtorPhone = realtorBlock.match(/href="tel:([^"]+)"/i)?.[1] || '';
    const realtorWebsite = decode(realtorBlock.match(/href="(https?:\/\/[^"']+)"[^>]+realtor-card__realtor-details-realtor-contact-realtor-website/i)?.[1] || '');
    const realtorCompany = decode(html.match(/class="office-name"[^>]*>([^<]+)/i)?.[1] || html.match(/broker-info__agency-name[^>]*>[\s\S]*?([^<>]+)<\/h2>/i)?.[1] || '');
    const property = {
      source_url: url.toString(), source_name: 'Realtylink.org', mls,
      title: `独立屋出售 · ${address || 'Rosedale'}`, address, price,
      description, images, ...coordinates,
      bedrooms: visible.match(/(\d+)\s+bedrooms?/i)?.[1] || '',
      bathrooms: visible.match(/(\d+)\s+bathrooms?/i)?.[1] || '',
      half_bathrooms: visible.match(/(\d+)\s+half-bath/i)?.[1] || '',
      rooms: visible.match(/(\d+)\s+rooms?/i)?.[1] || '',
      style: feature(html, 'Style') || textAfter(visible, 'Style'), year_built: feature(html, 'Year Built'),
      floor_area: feature(html, 'Floor Area'), lot_size: feature(html, 'Lot Size'),
      lot_frontage: feature(html, 'Lot Frontage'), appliances: feature(html, 'Appliances'),
      cooling_features: feature(html, 'Cooling Features'), fireplace_features: feature(html, 'Fireplace Features'),
      parking_features: feature(html, 'Parking Features'), parking_spaces: feature(html, 'Parking Spaces'),
      view: feature(html, 'View'), property_taxes: feature(html, 'Property Taxes'),
      sold_price_history: soldPriceHistory, realtor_name: realtorName, realtor_photo: realtorPhoto,
      realtor_phone: realtorPhone, realtor_website: realtorWebsite, realtor_company: realtorCompany,
      realtor_contact_url: new URL(html.match(/href="(\/en\/contact-broker\/[^"']+)"/i)?.[1] || '/', url).toString(),
      imported_at: new Date().toISOString(), verification_status: 'source_linked',
    };
    if (!property.address || !property.price) return res.status(422).json({ message: '没有识别到必要的地址或价格字段' });
    return res.status(200).json({ data: property });
  } catch (error) {
    return res.status(422).json({ message: error instanceof Error ? error.message : '链接解析失败' });
  }
}
