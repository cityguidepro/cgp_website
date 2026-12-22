/* Generated from CGP Design System: src/components/Reader.tsx. Do not edit. */
import {useId, useState, type ReactNode} from 'react'

export function ReaderLayout({directory, children, outline, className}: {
  directory: ReactNode
  children: ReactNode
  outline?: ReactNode
  className?: string
}) {
  return <div className={className ?? 'cgp-reader-layout'}>{directory}{children}{outline}</div>
}

export type ReaderItem = {id: string | number; title: string; href: string; current?: boolean}
type LinkProps = {href:string; className:string; 'aria-current'?: 'page'; children: ReactNode}
type GroupProps = {
  title: string
  items: ReaderItem[]
  children?: ReactNode
  expanded?: boolean
  onToggle?: () => void
  hideTitle?: boolean
  showCount?: boolean
  icon?: ReactNode
  itemIcon?: ReactNode
  renderLink?: (props: LinkProps) => ReactNode
}

export function ReaderGroup({title,items,children,expanded,onToggle,hideTitle,showCount,icon,itemIcon,renderLink}: GroupProps) {
  const id = useId()
  const [open,setOpen] = useState(() => items.some(item => item.current))
  const visible = hideTitle || (expanded ?? open)
  return <section className="cgp-reader-group">
    {!hideTitle && <button type="button" aria-controls={id} aria-expanded={!!visible}
      onClick={onToggle ?? (() => setOpen(value => !value))}>
      {icon}<span>{title}</span>{showCount && <small>{items.length}</small>}
    </button>}
    <div id={id} hidden={!visible}>
      {children}
      {items.map(item => {
        const props: LinkProps = {href:item.href, className:'cgp-reader-link', 'aria-current':item.current?'page':undefined,
          children:<>{itemIcon}<span>{item.title}</span></>}
        return <div key={item.id}>{renderLink ? renderLink(props) : <a {...props}/>}</div>
      })}
    </div>
  </section>
}
