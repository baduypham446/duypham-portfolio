// Approved V4.1 + V4.2. Keep all existing typography and layout nodes intact.
type Cleanup=()=>void;
const q=(root:ParentNode,id:string)=>root.querySelector<HTMLElement>('[data-node-id="'+id+'"]');
export function setupMotion(root:HTMLElement,mobile:boolean,notify:(message:string)=>void):Cleanup{
 const cleanups:Cleanup[]=[];
 const work=root.querySelector<HTMLElement>(".actual-work");
 const ids=mobile?["135:524","135:529","135:534","135:539","135:544"]:["125:1110","125:1118","95:1200","125:1126","95:1196"];
 const images=mobile?ids.map(id=>"I"+id+";135:486"):["125:1111","125:1119","95:1201","125:1127","95:1197"];
 const cards:HTMLElement[]=[];
 if(work)ids.forEach((id,i)=>{
  const card=q(work,id), image=card&&q(card,images[i]);if(!card||!image)return;
  cards.push(card);card.classList.add("motion-project-card");image.classList.add("motion-project-image");
  const shade=document.createElement("div");shade.className="project-shade";shade.setAttribute("aria-hidden","true");
  const button=document.createElement("button");button.type="button";button.className="project-view";
  button.setAttribute("aria-label","View "+(card.querySelector("p")?.textContent||"project").trim());
  button.innerHTML='<span>VIEW</span><svg viewBox="0 0 28 28" aria-hidden="true"><path d="M4 24 24 4M4 4h20v20" fill="none" stroke="currentColor" stroke-width="2.2"/></svg>';
  image.append(shade,button);
  const click=(event:MouseEvent)=>{event.stopPropagation();notify("Work Detail is not published yet.");};
  const tap=(event:PointerEvent)=>{if(event.pointerType!=="touch"||button.contains(event.target as Node))return;cards.forEach(other=>{if(other!==card)other.classList.remove("is-touch-active");});card.classList.toggle("is-touch-active");};
  button.addEventListener("click",click);card.addEventListener("pointerup",tap);
  cleanups.push(()=>{button.removeEventListener("click",click);card.removeEventListener("pointerup",tap);button.remove();shade.remove();card.classList.remove("motion-project-card","is-touch-active");image.classList.remove("motion-project-image");});
 });
 const outside=(event:PointerEvent)=>{if(event.pointerType==="touch"&&!cards.some(card=>card.contains(event.target as Node)))cards.forEach(card=>{card.classList.remove("is-touch-active");if(card.contains(document.activeElement)&&document.activeElement instanceof HTMLElement)document.activeElement.blur();});};
 document.addEventListener("pointerdown",outside);cleanups.push(()=>document.removeEventListener("pointerdown",outside));
 // V4.2.1: start just before entry, with a short stagger for readable mid-viewport content.
 const groups=mobile?[
  ["135:283","135:549","135:565","135:581","135:597","135:287","135:311"],
  ["135:354","135:357","135:358","135:359","135:613","135:631","135:649","135:667","135:685"],
  ["135:400","135:403","135:404","135:409","135:412"]
 ]:[
  ["95:1351","95:1355","95:1363","95:1371","95:1385","95:1394","95:1418"],
  ["109:396","109:431","109:433","109:443","109:445","109:458","109:555"],
  ["109:835","109:900"]
 ];
 const nodes:HTMLElement[]=[];
 if(!window.matchMedia("(prefers-reduced-motion: reduce)").matches&&"IntersectionObserver"in window){
  const observer=new IntersectionObserver(entries=>{
   for(const entry of entries)if(entry.isIntersecting){
    entry.target.classList.remove("editorial-pending");
    entry.target.classList.add("editorial-enter");
    observer.unobserve(entry.target);
   }
  },{threshold:.01,rootMargin:"0px 0px 8% 0px"});
  for(const ids of groups){
   const candidates=ids.map(id=>q(root,id)).filter((el):el is HTMLElement=>!!el);
   // Never animate a child twice when its wrapper already reveals.
   const targets=candidates.filter(el=>!candidates.some(parent=>parent!==el&&parent.contains(el)));
   targets.forEach((el,i)=>{
    el.style.setProperty("--enter-delay",Math.min(i*80,160)+"ms");
    if(el.getBoundingClientRect().top>=window.innerHeight*.95){
     el.classList.add("editorial-pending");
     observer.observe(el);
    }
    nodes.push(el);
   });
  }
  cleanups.push(()=>{observer.disconnect();nodes.forEach(el=>{el.classList.remove("editorial-enter","editorial-pending");el.style.removeProperty("--enter-delay");});});
 }
 return()=>cleanups.forEach(fn=>fn());
}
