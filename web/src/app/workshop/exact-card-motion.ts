/** Measurements and motion from the owner's supplied HTML, scoped to its catalogue. */
export function initialiseExactCatalogue(root: HTMLElement) {
  let disposed = false;
  const cards = () => Array.from(root.querySelectorAll<HTMLElement>('.card'));
  const layoutAll = () => {
    if (disposed) return;
    for (const card of cards()) {
      const h = card.querySelector<HTMLElement>('h3'); const w = card.offsetWidth / 100;
      if (!h || !w) continue;
      const active = card.classList.contains('is-on');card.classList.remove('is-on');
      let size=8.6;h.style.transition='none';card.style.setProperty('--h',`${size}cqw`);
      while(size>4.4 && (h.scrollWidth>h.clientWidth+2 || h.offsetHeight>27*w)){size-=.3;card.style.setProperty('--h',`${size}cqw`);}
      const small=Math.min(6.4,size*.78);card.style.setProperty('--hh',`${small}cqw`);
      card.style.setProperty('--subTop',`${(13.4*w+h.scrollHeight+2.2*w)/w}cqw`);
      const was=h.style.fontSize;h.style.fontSize=`${small}cqw`;
      card.style.setProperty('--introTop',`${(13.4*w+h.scrollHeight+2.2*w)/w}cqw`);
      h.style.fontSize=was;void h.offsetHeight;h.style.transition='';if(active)card.classList.add('is-on');
    }
  };
  const resize = new ResizeObserver(layoutAll);resize.observe(root);
  root.addEventListener('catalogue-filter',layoutAll);void document.fonts.ready.then(layoutAll);
  const touch=matchMedia('(hover:none)'), reduced=matchMedia('(prefers-reduced-motion:reduce)');let observer: IntersectionObserver | undefined;
  const motion=()=>{observer?.disconnect();cards().forEach(c=>c.classList.remove('is-on'));if(!touch.matches || reduced.matches)return;observer=new IntersectionObserver(entries=>entries.forEach(e=>e.target.classList.toggle('is-on',e.isIntersecting)),{rootMargin:'-35% 0px -35% 0px'});cards().forEach(c=>observer?.observe(c));};motion();touch.addEventListener('change',motion);reduced.addEventListener('change',motion);
  return ()=>{disposed=true;resize.disconnect();observer?.disconnect();root.removeEventListener('catalogue-filter',layoutAll);touch.removeEventListener('change',motion);reduced.removeEventListener('change',motion);};
}
