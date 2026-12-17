'use client'

import { useEffect, useRef, useState } from 'react'
import { ToolWhatsAppCta } from '@/components/ToolWhatsAppCta'
import styles from './GuideArticle.module.css'

/** Keep the real protocol action reachable on phones; hide it at the ending card. */
export function GuideStickyAction({slug}:{slug:string}) {
  const root = useRef<HTMLDivElement>(null)
  const [endingVisible,setEndingVisible] = useState(false)
  useEffect(()=>{
    const ending=root.current?.closest('main')?.querySelector('[data-guide-ending]') ?? document.querySelector('[data-guide-ending]')
    if(!ending || !('IntersectionObserver' in window)) return
    const observer=new IntersectionObserver(entries=>setEndingVisible(entries[0].isIntersecting))
    observer.observe(ending)
    return ()=>observer.disconnect()
  },[])
  return <div ref={root} className={styles.sticky} hidden={endingVisible}>
    <ToolWhatsAppCta slug={slug} context="article" label="Get the protocol" markSrc="/design-system/assets/tangle.png" compact />
  </div>
}
