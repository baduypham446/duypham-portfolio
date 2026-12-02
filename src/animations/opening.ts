// Approved V3: 5.30s counter + 120ms hold + 740ms header + 640ms wipe + 920ms hero.
const clamp = (n: number) => Math.max(0, Math.min(1, n));
const easeOut = (n: number) => 1 - Math.pow(1 - clamp(n), 3);
const easeInOut = (n: number) => { n = clamp(n); return n < .5 ? 4*n*n*n : 1-Math.pow(-2*n+2,3)/2; };

export function setupOpening(root: HTMLElement, mobile: boolean, complete: () => void) {
  const header = root.querySelector<HTMLElement>(".topbar")!;
  const loader = root.querySelector<HTMLElement>(".opening-loader")!;
  const field = root.querySelector<HTMLElement>(".opening-field")!;
  const logo = root.querySelector<HTMLElement>(".opening-wordmark")!;
  const count = root.querySelector<HTMLElement>(".opening-number")!;
  const meter = root.querySelector<HTMLElement>(".loading-bands")!;
  const location = root.querySelector<HTMLElement>(".location-copy")!;
  const bands = Array.from(meter.querySelectorAll<HTMLElement>("i"));
  const hero = root.querySelector<HTMLElement>(".hero-section")!;
  const byId = (id: string) => hero.querySelector<HTMLElement>('[data-node-id="' + id + '"]');
  const textIds = mobile ? ["135:147","135:148","135:156","135:157"] : ["95:903","95:904","95:905","95:906"];
  const texts = textIds.map((id, i) => ({ el:byId(id)?.querySelector<HTMLElement>(".opening-text-inner"), delay:[0,.11,.14,.20][i] }));
  const photos = (mobile ? ["135:158"] : ["95:859","95:860","36:154"]).map(byId).filter((x):x is HTMLElement => !!x);
  const rail = byId(mobile ? "129:1482" : "95:862");
  const signature = (mobile ? ["135:149"] : ["146:334","146:341","146:346","146:351"]).map(byId).filter((x):x is HTMLElement => !!x);
  const heroBands = (mobile ? ["135:182","135:183","135:184","135:185","135:186"] : ["95:880","95:883","95:884","95:882","95:881"]).map(byId).filter((x):x is HTMLElement => !!x);
  let frame = 0, done = false, lastCount = -1;
  const previousOverflow = document.body.style.overflow;
  function reset() {
    root.classList.remove("is-opening","header-landed");
    document.body.style.overflow = previousOverflow;
    header.style.removeProperty("transform");
    loader.hidden = true; loader.style.removeProperty("clip-path");
    field.style.removeProperty("opacity"); meter.style.removeProperty("opacity"); location.style.removeProperty("opacity");
    for (const el of [...photos,...signature,...heroBands,...texts.flatMap(t=>t.el?[t.el]:[]),...(rail?[rail]:[])]) {
      el.style.removeProperty("transform"); el.style.removeProperty("clip-path"); el.style.removeProperty("transform-origin");
    }
  }
  function finish() { if (done) return; done = true; cancelAnimationFrame(frame); reset(); complete(); }
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) { finish(); return () => {}; }
  root.classList.add("is-opening"); root.classList.remove("header-landed");
  loader.hidden = false; document.body.style.overflow = "hidden"; window.scrollTo(0,0);
  function draw(ms: number) {
    const p = Math.round(clamp(ms/5300)*100);
    const head = clamp((ms-5420)/740), bg = clamp((ms-6160)/640), reveal = clamp((ms-6800)/920);
    if (p !== lastCount) {
      logo.style.opacity = String(p/100); count.textContent = p + "%"; loader.setAttribute("aria-valuenow",String(p)); lastCount=p;
      for (const band of bands) band.style.transform = "scaleX(" + (.048096+.951904*p/100) + ")";
    }
    const headHeight=header.getBoundingClientRect().height;
    header.style.transform="translate3d(0,"+((1-easeInOut(head))*Math.max(0,window.innerHeight-headHeight))+"px,0)";
    field.style.opacity=String(1-easeOut(head/.68));
    const slot=easeInOut((head-.35)/.65);
    meter.style.opacity=String(1-slot); location.style.opacity=String(slot);
    root.classList.toggle("header-landed",head>=1);
    const wipe=bg>0?headHeight+(window.innerHeight-headHeight)*easeInOut(bg):0;
    loader.style.clipPath="inset("+wipe+"px 0 0 0)";
    if(bg>=1) loader.hidden=true;
    const photo=easeOut(reveal);
    for(const el of photos){el.style.clipPath="inset("+((1-photo)*100)+"% 0 0 0)";el.style.transform="translate3d(0,"+((1-photo)*Math.min(160,el.offsetHeight*.24))+"px,0)";}
    if(rail) rail.style.clipPath="inset("+((1-easeOut((reveal-.04)/.88))*100)+"% 0 0 0)";
    for(const {el,delay} of texts) if(el) el.style.transform="translate3d(0,"+((1-easeOut((reveal-delay)/(1-delay)))*112)+"%,0)";
    heroBands.forEach((el,i)=>{el.style.transformOrigin="left center";el.style.transform="scaleX("+easeOut((reveal-i*.035)/(1-i*.035))+")";});
    signature.forEach((el,i)=>{el.style.transformOrigin="bottom center";el.style.transform="scaleY("+easeOut((reveal-.06-i*.04)/(.94-i*.04))+")";});
  }
  // The approved intro is time-based. Loading is not falsely presented as real network transfer.
  draw(0);
  const origin=performance.now();
  const tick=(now:number)=>{if(done)return;const ms=Math.min(7800,now-origin);draw(ms);if(ms<7800)frame=requestAnimationFrame(tick);else finish();};
  frame=requestAnimationFrame(tick);
  const skip=(event:KeyboardEvent)=>{if(event.key==="Escape")finish();};
  window.addEventListener("keydown",skip);
  return ()=>{cancelAnimationFrame(frame);window.removeEventListener("keydown",skip);reset();};
}
