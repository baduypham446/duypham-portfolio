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
  let frame=0;
  function render(){
    frame=0;if(reduced.matches){pin.classList.remove("is-active");return;}
    const w=pin.clientWidth,h=pin.clientHeight,travel=Math.max(1,spacer.offsetHeight);
    if(!w||!h)return;
    const navH=story.closest(".home-shell")?.querySelector<HTMLElement>(".topbar")?.offsetHeight || 0;
    const start=story.getBoundingClientRect().top+window.scrollY+base.offsetHeight-h-navH;
    const highlightTravel=h*.55;
    const circleTravel=Math.max(1,travel-highlightTravel);
    const circleStart=start+highlightTravel;
    const highlightStart=story.getBoundingClientRect().top+window.scrollY-navH;
    const tp=clamp((window.scrollY-highlightStart)/Math.max(1,circleStart-highlightStart));
    const stops=[[0,35.6],[1/3,63.2],[2/3,96.8],[1,100]];
    const k=Math.min(2,Math.floor(tp*3));
    const [t0,v0]=stops[k],[t1,v1]=stops[k+1];
    const fade=v0+(v1-v0)*clamp((tp-t0)/(t1-t0));
    const dim=.1+.9*smooth((tp-2/3)/(1/3));
    for(const text of story.querySelectorAll<HTMLElement>('[data-node-id="95:979"],[data-node-id="135:189"]')){
      text.style.setProperty("--manifesto-fade",fade+"%");
      text.style.setProperty("--manifesto-dim",String(dim));
    }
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
  const resizeObserver=new ResizeObserver(schedule);resizeObserver.observe(base);resizeObserver.observe(pin);
  window.addEventListener("scroll",schedule,{passive:true});window.addEventListener("resize",schedule,{passive:true});reduced.addEventListener("change",schedule);render();
  return ()=>{cancelAnimationFrame(frame);resizeObserver.disconnect();window.removeEventListener("scroll",schedule);window.removeEventListener("resize",schedule);reduced.removeEventListener("change",schedule);};
}
