import {parseInline} from '@/lib/guidePost'
/** Safe inline formatting from Notion; never injects publisher HTML. */
export function Inline({text}:{text:string}) {
  return <>{parseInline(text).map((part,i)=>{
    if(part.type==='strong')return <strong key={i}>{part.value}</strong>
    if(part.type==='em')return <em key={i}>{part.value}</em>
    if(part.type==='link')return <a key={i} href={part.href} {...(/^https?:\/\//i.test(part.href)?{target:'_blank',rel:'noopener noreferrer'}:{})}>{part.value}</a>
    return <span key={i}>{part.value}</span>
  })}</>
}
