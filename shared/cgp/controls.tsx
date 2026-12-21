/* Generated from CGP Design System: packages/ecommerce/src/controls.tsx. Do not edit. */
"use client";
import {Button as HeadlessButton,DialogPanel,Listbox,ListboxButton,ListboxOptions,ListboxOption} from '@headlessui/react';
import {type ComponentProps,type ComponentPropsWithRef,type ReactNode} from 'react';
export type ControlSize='sm'|'md'|'lg';
export type ControlVariant='primary'|'secondary'|'plain';
export type CgpButtonProps=ComponentPropsWithRef<'button'> & {size?:ControlSize;variant?:ControlVariant};
export function CgpButton({size='md',variant='primary',className='',type='button',...props}:CgpButtonProps){return <HeadlessButton {...props} type={type} data-size={size} data-variant={variant} className={`cgp-button ${className}`}/>;}
export function CgpButtonLink({size='md',variant='primary',className='',...props}:ComponentProps<'a'> & {size?:ControlSize;variant?:ControlVariant}){return <a {...props} data-size={size} data-variant={variant} className={`cgp-button ${className}`}/>;}
export function CgpInput({className='',...props}:ComponentProps<'input'>){return <input {...props} className={`cgp-input ${className}`}/>;}
export function CgpTextarea({className='',rows=4,...props}:ComponentProps<'textarea'>){return <textarea {...props} rows={rows} className={`cgp-textarea ${className}`}/>;}
export function CgpNativeSelect({className='',...props}:ComponentProps<'select'>){return <select {...props} className={`cgp-native-select ${className}`}/>;}
export function CgpChoiceInput({className='',...props}:ComponentProps<'input'>){return <input {...props} className={`cgp-choice-input ${className}`}/>;}
export function CgpChoice({label,type,...props}:Omit<ComponentProps<'input'>,'children'|'type'> & {label:ReactNode;type:'checkbox'|'radio'}){return <label className="cgp-choice"><CgpChoiceInput {...props} type={type}/><span>{label}</span></label>;}
export interface CgpSelectOption{value:string;label:string;disabled?:boolean}
export interface CgpSelectProps{id?:string;className?:string;placeholder?:string;label:string;value:string;onChange:(value:string)=>void;options:readonly CgpSelectOption[];disabled?:boolean;name?:string}
function ControlIcon({check=false}:{check?:boolean}){return <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={check?'cgp-dropdown-check':undefined}>{check?<path d="m5 12 4 4L19 6"/>:<path d="m6 9 6 6 6-6"/>}</svg>;}
export function CgpSelect({id,className='',placeholder='请选择',label,value,onChange,options,disabled=false,name}:CgpSelectProps){const selected=options.find(option=>option.value===value);return <Listbox as="div" className={('cgp-dropdown '+className).trim()} value={value} onChange={onChange} disabled={disabled} name={name}><ListboxButton id={id} className="cgp-dropdown-trigger" aria-label={`${label}：${selected?.label??placeholder}`}><span>{selected?.label??placeholder}</span><ControlIcon/></ListboxButton><ListboxOptions className="cgp-dropdown-options" aria-label={label}>{options.map(option=><ListboxOption key={option.value} value={option.value} disabled={option.disabled} className="cgp-dropdown-option"><span>{option.label}</span><ControlIcon check/></ListboxOption>)}</ListboxOptions></Listbox>;}

export function CgpDialogPanel({className='',...props}:ComponentPropsWithRef<'div'>){return <DialogPanel {...props} className={`cgp-dialog-panel ${className}`}/>;}
