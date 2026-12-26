import { useEffect, useState } from 'react';
import css from '@/components/ResortDetail/index.module.scss';
export default function useGuideSections(
  keys: readonly string[],
  tab?: string | string[],
) {
  const [active, setActive] = useState(keys[0]);
  useEffect(() => {
    const sections = keys.map((key) => document.getElementById(key)!);
    const target = sections.find(
      (el) => el.id === (location.hash.slice(1) || tab),
    );
    if (target) target.scrollIntoView({ block: 'start' });
    function update() {
      // Match the CSS anchor offset and allow for subpixel scroll rounding.
      const line =
        parseFloat(getComputedStyle(sections[0]).scrollMarginTop) + 1;
      let current = sections[0];
      for (const section of sections) {
        if (section.getBoundingClientRect().top <= line) current = section;
      }
      if (
        window.scrollY + window.innerHeight >=
        document.documentElement.scrollHeight - 2
      ) {
        const chosen = sections.find(
          (el) => el.id === (location.hash.slice(1) || tab),
        );
        current =
          chosen && chosen.getBoundingClientRect().top >= line - 24
            ? chosen
            : sections[sections.length - 1];
      }
      setActive(current.id);
    }
    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('hashchange', update);
    window.addEventListener('resize', update);
    return () => {
      window.removeEventListener('scroll', update);
      window.removeEventListener('hashchange', update);
      window.removeEventListener('resize', update);
    };
  }, [tab, keys]);
  useEffect(() => {
    const link = document.querySelector<HTMLElement>(
      '.' + css.tabs + ' [aria-current]',
    );
    const nav = link?.parentElement;
    if (link && nav)
      nav.scrollLeft +=
        link.getBoundingClientRect().left -
        nav.getBoundingClientRect().left -
        (nav.clientWidth - link.offsetWidth) / 2;
  }, [active]);
  return active;
}
