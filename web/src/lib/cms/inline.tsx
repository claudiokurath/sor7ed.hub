/** Limited prose formatting; CMS content is rendered as text, never raw HTML. */
export function CmsInline({text}:{text:string}) {
 return <>{text.split(/(\*\*[^*]+\*\*)/g).map((part,i)=>part.startsWith('**') ? <strong key={i}>{part.slice(2,-2)}</strong> : <span key={i}>{part}</span>)}</>;
}
