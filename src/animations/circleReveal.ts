import { createSequentialReveal } from "./sequentialReveal";
// Scroll-linked circle: original Figma diameters and approved V3 bottom-left center.
const clamp = (n:number) => Math.max(0,Math.min(1,n));
const smooth = (n:number) => {n=clamp(n);return n*n*(3-2*n);};
const keys = [[0,0],[.10,.2264],[.28,.408],[.49,.976],[.71,2.609],[.86,4],[1,4]];
const slopes = keys.slice(1).map((k,i)=>(k[1]-keys[i][1])/(k[0]-keys[i][0]));
const tangents=keys.map((_,i)=>i===0?slopes[0]:i===keys.length-1?slopes[slopes.length-1]:(slopes[i-1]*slopes[i]<=0?0:2*slopes[i-1]*slopes[i]/(slopes[i-1]+slopes[i])));
function radiusAt(p:number,diag:number){
  let i=0;while(i<keys.length-2&&p>keys[i+1][0])i++;
  const [x,a]=keys[i],[y,b]=keys[i+1],d=y-x,t=clamp((p-x)/d),t2=t*t,t3=t2*t;
  return ((2*t3-3*t2+1)*a+(t3-2*t2+t)*d*tangents[i]+(-2*t3+3*t2)*b+(t3-t2)*d*tangents[i+1])*diag;
}
export function setupCircleReveal(story:HTMLElement){
  const reduced=window.matchMedia("(prefers-reduced-motion: reduce)");
  const pin=story.querySelector<HTMLElement>(".story-pin")!;
  const base=story.querySelector<HTMLElement>(".about-base")!;
  const spacer=story.querySelector<HTMLElement>(".story-spacer")!;
  const about=story.querySelector<HTMLElement>(".about-preview")!;
  const rings=story.querySelector<SVGSVGElement>(".circle-rings")!;
  const group=rings.querySelector("g")!;
  const reveal=story.querySelector<HTMLElement>(".work-reveal")!;
  const content=story.querySelector<HTMLElement>(".work-reveal-content")!;
  const texts=Array.from(story.querySelectorAll<HTMLElement>('[data-node-id="95:979"],[data-node-id="135:189"]'));
  const text=base.querySelector<HTMLElement>('[data-node-id="95:979"],[data-node-id="135:189"]');
  const sequential=createSequentialReveal(texts);
  let frame=0,disposed=false,measureDirty=true;
  function render(){
    frame=0;if(disposed)return;
    if(reduced.matches){pin.classList.remove("is-active");sequential.dispose();measureDirty=true;return;}
    if(measureDirty){sequential.refresh();measureDirty=false;}
    const w=pin.clientWidth,h=pin.clientHeight,travel=Math.max(1,spacer.offsetHeight);
    if(!w||!h)return;
    const navH=story.closest(".home-shell")?.querySelector<HTMLElement>(".topbar")?.offsetHeight || 0;
    const start=story.getBoundingClientRect().top+window.scrollY+base.offsetHeight-h-navH;
    const highlightTravel=h*.55;
    const circleTravel=Math.max(1,travel-highlightTravel);
    const circleStart=start+highlightTravel;
    // Start as the actual manifesto enters the viewport. Finish before the approved V3 circle begins.
    const textTop=text?text.getBoundingClientRect().top+window.scrollY:story.getBoundingClientRect().top+window.scrollY;
    const highlightStart=Math.min(circleStart-1,textTop-navH-h*.85);
    const tp=clamp((window.scrollY-highlightStart)/Math.max(1,circleStart-highlightStart));
    sequential.paint(tp);
    const p=clamp((window.scrollY-circleStart)/circleTravel),outer=radiusAt(p,Math.hypot(w,h)),inner=outer*101/380;
    pin.classList.toggle("is-active",window.scrollY>=start-1 && p<1);
    const exit=smooth((p-.02)/.33),enter=smooth((p-.60)/.40);
    rings.setAttribute("viewBox","0 0 "+w+" "+h);
    group.setAttribute("transform","translate(0 "+h+") scale("+outer/380+")");
    about.style.opacity=String(1-exit);about.style.transform="translate3d(0,"+(-h*.32*exit)+"px,0)";
    reveal.style.clipPath="circle("+Math.max(0,inner-1)+"px at 0% 100%)";
    content.style.transform="translate3d(0,"+((1-enter)*h*.5)+"px,0)";
  }
  const schedule=()=>{if(!frame)frame=requestAnimationFrame(render);};
  const remeasure=()=>{measureDirty=true;schedule();};
  const resizeObserver=new ResizeObserver(remeasure);resizeObserver.observe(base);resizeObserver.observe(pin);texts.forEach(el=>resizeObserver.observe(el));
  document.fonts?.ready.then(()=>{if(!disposed)remeasure();});
  window.addEventListener("scroll",schedule,{passive:true});window.addEventListener("resize",remeasure,{passive:true});reduced.addEventListener("change",remeasure);render();
  return ()=>{disposed=true;cancelAnimationFrame(frame);resizeObserver.disconnect();window.removeEventListener("scroll",schedule);window.removeEventListener("resize",remeasure);reduced.removeEventListener("change",remeasure);sequential.dispose();};
}
