/* Generated from CGP Design System: src/components/ChannelTabs.tsx. Do not edit. */
import type { ReactNode } from 'react'

type TabLink = { href: string; children: string; 'aria-current'?: 'page' }
export type ChannelTabsProps = {
  items: readonly (readonly [href: string, label: string])[]
  ariaLabel: string
  activePath: string
  isActive?: (href: string, activePath: string) => boolean
  renderLink?: (props: TabLink, key: string) => ReactNode
}

export function ChannelTabs({items,ariaLabel,activePath,isActive,renderLink}: ChannelTabsProps) {
  return <nav data-channel-tabs="" className="cgp-channel-tabs" aria-label={ariaLabel}>
    {items.map(([href, label]) => {
      const active = isActive?.(href,activePath) ?? href === activePath
      const props: TabLink = {href,children:label,'aria-current':active ? 'page' : undefined}
      return renderLink ? renderLink(props,href) : <a key={href} {...props}/>
    })}
  </nav>
}
