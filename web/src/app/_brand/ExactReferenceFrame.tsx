'use client';
import {useEffect,useRef,useState} from 'react';

/** Full reference document gets its own CSS context; parent styles cannot alter it. */
export default function ExactReferenceFrame({name}:{name:'steps'|'catalogue'}) {
 const frame=useRef<HTMLIFrameElement>(null);
 const [height,setHeight]=useState(name==='steps'?600:1200);
 useEffect(()=>{
  let pending=0;
  const send=()=>{pending=0;const element=frame.current;if(element)element.contentWindow?.postMessage({type:'sor7ed-reference-viewport',top:element.getBoundingClientRect().top,height:innerHeight},location.origin);};
  const schedule=()=>{if(!pending)pending=requestAnimationFrame(send);};
  const receive=(event:MessageEvent)=>{
   if(event.source!==frame.current?.contentWindow || event.origin!==location.origin || event.data?.type!=='sor7ed-reference-height')return;
   const value=Number(event.data.height);if(Number.isFinite(value)&&value>0&&value<200000){setHeight(value);schedule();}
  };
  addEventListener('message',receive);addEventListener('scroll',schedule,{passive:true});addEventListener('resize',schedule);schedule();return()=>{removeEventListener('message',receive);removeEventListener('scroll',schedule);removeEventListener('resize',schedule);cancelAnimationFrame(pending);};
 },[]);
 return <iframe ref={frame} data-exact-reference={name} src={`/design-reference/${name}`} title={name==='steps'?'Three small steps — supplied design':'Tools and guides — supplied design'} sandbox="allow-scripts allow-same-origin" style={{display:'block',width:'100%',height,border:0}} />;
}
