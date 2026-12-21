/* Generated from CGP Design System: src/components/Button.tsx. Do not edit. */
import type {ReactNode,MouseEventHandler} from 'react'
import {CgpButton,CgpButtonLink} from './controls'

export interface ButtonProps {
 type?: 'button'|'submit'|'reset';children:ReactNode;href?:string;onClick?:MouseEventHandler<HTMLButtonElement>;disabled?:boolean
 size?:'sm'|'md'|'lg';variant?:'primary'|'secondary'|'plain';className?:string
 'aria-label'?:string;'aria-pressed'?:boolean|'true'|'false'|'mixed';title?:string
}
export function Button({type='button',children,href,onClick,disabled=false,size='md',variant='primary',className,...a11y}:ButtonProps){
 const data={'data-size':size,'data-variant':variant}
 return href&&!disabled?<CgpButtonLink href={href} className={className} size={size} variant={variant} {...a11y}>{children}</CgpButtonLink>:<CgpButton type={type} disabled={disabled} onClick={onClick} className={className} size={size} variant={variant} {...data} {...a11y}>{children}</CgpButton>
}
