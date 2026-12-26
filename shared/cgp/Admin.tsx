/* Generated from CGP Design System: src/components/Admin.tsx. Do not edit. */
import {useId, type ReactNode} from 'react'
import {Button} from './Button'

export function FormField({label, help, error, children}: {label:string; help?:string; error?:string; children:(props:{id:string; 'aria-describedby'?:string; 'aria-invalid'?:true})=>ReactNode}) {
 const id = useId()
 return <div className="admin-field">
  <label htmlFor={id}>{label}</label>
  {children({id, 'aria-describedby': error || help ? id+'-message' : undefined, 'aria-invalid':error ? true : undefined})}
  {(error || help) && <small id={id+'-message'} data-error={!!error}>{error || help}</small>}
 </div>
}

export function FilterBar({children, onClear}: {children:ReactNode; onClear:()=>void}) {
 return <div className="admin-toolbar cgp-single-edge-controls" role="group" aria-label="筛选条件">{children}<Button variant="secondary" onClick={onClear}>清除筛选</Button></div>
}

export function Pagination({page, total, size, onChange}: {page:number; total:number; size:number; onChange:(page:number,size:number)=>void}) {
 const pages = Math.max(1, Math.ceil(total/size))
 return <nav className="admin-toolbar cgp-single-edge-controls" aria-label="分页">
  <Button size="sm" variant="secondary" disabled={page<=1} onClick={()=>onChange(page-1,size)}>上一页</Button>
  <span role="status">第 {page} / {pages} 页 · 共 {total} 条</span>
  <Button size="sm" variant="secondary" disabled={page>=pages} onClick={()=>onChange(page+1,size)}>下一页</Button>
  <label>每页 <select value={size} onChange={event=>onChange(1,Number(event.target.value))}><option>3</option><option>5</option><option>10</option></select> 条</label>
 </nav>
}

export function EmptyState({title, description, action, icon, className = '', heading = 'strong'}: {
  title: string
  description?: string
  action?: ReactNode
  icon?: ReactNode
  className?: string
  heading?: 'strong' | 'h2'
}) {
  const Heading = heading
  return (
    <div className={('admin-empty ' + className).trim()}>
      {icon}
      <Heading>{title}</Heading>
      {description && <p>{description}</p>}
      {action}
    </div>
  )
}

export function Toast({message, tone='success', onClose}: {message:string; tone?:'success'|'error'; onClose:()=>void}) {
 return <div className="admin-toast" data-tone={tone}>
  <span role={tone==='error'?'alert':'status'}>{message}</span>
  <Button size="sm" variant="plain" aria-label="关闭通知" onClick={onClose}>关闭</Button>
 </div>
}

export type AdminColumn<Row> = {id:string; label:string; cell:(row:Row)=>ReactNode; sortable?:boolean}
export type AdminSort = {id:string; direction:'ascending'|'descending'}

export function DataTable<Row extends {id:string}>({rows,columns,sort,onSort,selected,onSelect,rowLabel,actions,empty}: {
 rows:readonly Row[]; columns:readonly AdminColumn<Row>[]; sort:AdminSort; onSort:(id:string)=>void;
 selected:ReadonlySet<string>; onSelect:(ids:readonly string[],checked:boolean)=>void;
 rowLabel:(row:Row)=>string; actions:(row:Row)=>ReactNode; empty:ReactNode
}) {
 if (!rows.length) return <>{empty}</>
 return <div className="admin-table"><table aria-label="内容列表">
  <thead><tr>
   <th scope="col"><input type="checkbox" aria-label="选择本页全部" checked={rows.every(row=>selected.has(row.id))} onChange={e=>onSelect(rows.map(row=>row.id),e.target.checked)}/></th>
   {columns.map(column=><th key={column.id} scope="col" aria-sort={sort.id===column.id?sort.direction:undefined}>
    {column.sortable?<Button size="sm" variant="plain" onClick={()=>onSort(column.id)}>{column.label}{sort.id===column.id?(sort.direction==='ascending'?' ↑':' ↓'):''}</Button>:column.label}
   </th>)}
   <th scope="col">操作</th>
  </tr></thead>
  <tbody>{rows.map(row=><tr key={row.id}>
   <td><input type="checkbox" aria-label={'选择 '+rowLabel(row)} checked={selected.has(row.id)} onChange={e=>onSelect([row.id],e.target.checked)}/></td>
   {columns.map(column=><td key={column.id}>{column.cell(row)}</td>)}
   <td>{actions(row)}</td>
  </tr>)}</tbody>
 </table></div>
}
