/* Generated from CGP Design System: src/components/PageHeader.tsx. Do not edit. */
import type {ReactNode} from 'react'

export type PageHeaderProps = {
  title: ReactNode
  eyebrow?: ReactNode
  description?: ReactNode
  children?: ReactNode
  className?: string
  headingLevel?: 1 | 2
}

export function PageHeader({title, eyebrow, description, children, className, headingLevel = 1}: PageHeaderProps) {
  const Heading = headingLevel === 2 ? 'h2' : 'h1'
  return (
    <header className={['cgp-page-header', className].filter(Boolean).join(' ')}>
      {eyebrow && <p className="cgp-page-header__eyebrow">{eyebrow}</p>}
      <Heading className="cgp-page-header__title">{title}</Heading>
      {description && <p className="cgp-page-header__description">{description}</p>}
      {children && <div className="cgp-page-header__controls">{children}</div>}
    </header>
  )
}
