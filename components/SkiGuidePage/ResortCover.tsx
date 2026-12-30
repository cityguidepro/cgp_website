import { useState } from 'react';
import type { ResortInfo } from '@/data/public-resorts';

function commons(src:string, file:string, author:string, license:string, version:string) {
  return {src, author, url:'https://commons.wikimedia.org/wiki/File:'+file,
    license:'CC '+license.toUpperCase()+' '+version,
    terms:'https://creativecommons.org/licenses/'+license+'/'+version+'/'};
}

const photos = new Map([
  ['big-white', commons('https://upload.wikimedia.org/wikipedia/commons/d/d7/Big_white_village.jpg','Big_white_village.jpg','claire rowland · 2005','by','2.0')],
  ['sun-peaks', commons('https://upload.wikimedia.org/wikipedia/commons/1/18/2010_Sun_Peaks_Winter11.jpg','2010_Sun_Peaks_Winter11.jpg','Murray Foubister · 2010','by-sa','2.0')],
  ['cypress-mountain', commons('/cypress-mountain.jpg','Cypress_mtn.jpg','Shaund · 2010','by-sa','4.0')],
  ['grouse-mountain', commons('/grouse-mountain.webp','Grouse_mtn.jpg','Shaund','by-sa','4.0')],
  ['mt-seymour', commons('/mt-seymour.webp','Mt._Seymour_(16501827977).jpg','Jennifer C.','by','2.0')],
  ['whistler-blackcomb', commons('/whistler-blackcomb.webp','BlackcombWizardExpressLift.jpg','BenPoweski','by-sa','3.0')],
  ['sasquatch-mountain-resort', {
    src:'https://sasquatchmountain.ca/newsite/wp-content/uploads/2025/05/smr-winter2025-39-scaled.webp',
    author:'Sasquatch Mountain Resort', url:'https://sasquatchmountain.ca/', license:'', terms:'',
  }],
]);

export default function ResortCover({resort, hero = false}: {resort: Pick<ResortInfo, 'slug'> & Partial<Pick<ResortInfo, 'coverImage'>>; hero?: boolean}) {
  const [failed, setFailed] = useState<string[]>([]);
  const photo = photos.get(resort.slug);
  const source = [resort.coverImage, photo?.src].find(src => src && !failed.includes(src));
  if (!source) return <svg viewBox="0 0 360 144" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
          <circle cx="278" cy="46" r="23" fill="#fff8df"/>
          <path fill="#abc5d6" d="M0 94L63 42 97 76 140 52 224 94 301 59 360 90V144H0Z"/>
          <path fill="#6288a3" d="M12 144L148 27 205 78 239 48 351 144Z"/>
          <path fill="#f7fcff" d="M83 83L148 27 205 78 177 66 167 74 146 51 125 79 124 64ZM205 78L239 48 282 85 246 67 239 78 230 68Z"/>
          <path fill="#31566e" d="M0 77L126 122 178 97 222 113 360 75V144H0Z"/>
          <path fill="#193b51" d="M0 111L108 132 186 120 240 129 360 99V144H0Z"/>
        </svg>;
  const credit = source === photo?.src ? photo : undefined;
  return <>
    <img src={source} alt="" loading={hero ? 'eager' : 'lazy'} referrerPolicy="no-referrer"
      onError={() => setFailed(previous => [...previous, source])}
      title={credit && [credit.author,credit.license].filter(Boolean).join(' · ')}/>
    {hero && credit && <div data-photo-credit>
      <a href={credit.url} target="_blank" rel="noopener noreferrer">{credit.author}</a>
      {credit.terms && <> · <a href={credit.terms} target="_blank" rel="noopener noreferrer">{credit.license}</a></>}
    </div>}
  </>;
}
