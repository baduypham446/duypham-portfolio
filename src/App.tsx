import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";

gsap.registerPlugin(ScrollTrigger);

const colors = ["#F4F3EB", "#082365", "#A7BBEB", "#D96C43", "#0D49CD", "#E9B950", "#1E2229"];
const projects = [
  ["01", "Family Package", "Healthcare · Long Châu", "blue"],
  ["02", "Payment Hub", "Fintech · FRT Retail", "sand"],
  ["03", "Sacombank SBR", "Banking · Digital product", "navy"],
  ["04", "CGV Cinemas", "Entertainment · Experience", "coral"],
  ["05", "LTD Studio", "Digital product · Studio", "lavender"],
];

function Header({ progress, complete, headerRef }: { progress: number; complete: boolean; headerRef: React.RefObject<HTMLElement | null> }) {
  return <header className="site-header" ref={headerRef}>
    <a className="header-brand" href="#top"><span className="brand-mark">DP<span>©</span></span><span className="brand-name">DUYPHAM<br/>PORTFOLIO</span></a>
    <nav className="header-nav"><a href="#work"><small>01</small> WORK</a><a href="#about"><small>02</small> ABOUT</a><a href="#contact"><small>03</small> CONTACT</a></nav>
    <div className="header-loader">
      {complete ? <span className="loader-complete">SCROLL TO EXPLORE ↘</span> : <><span className="loader-percent">{Math.round(progress)}<small>%</small></span><span className="loader-bars">{["#0D49CD","#0B3EB1","#C5D4F8","#E9B950","#D96C43"].map(c => <i key={c} style={{background:c,transform:"scaleX("+(progress/100)+")"}} />)}</span></>}
    </div>
  </header>;
}

export default function App() {
  const [progress, setProgress] = useState(0);
  const [complete, setComplete] = useState(false);
  const headerRef = useRef<HTMLElement>(null);
  const overlayRef = useRef<HTMLDivElement>(null);
  const heroRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) { setProgress(100); return; }
    const start = performance.now();
    let frame = 0;
    const tick = (now: number) => {
      const value = Math.min(100, (now - start) / 5300 * 100);
      setProgress(value);
      if (value < 100) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, []);

  useEffect(() => {
    if (progress < 100 || complete) return;
    const header = headerRef.current, overlay = overlayRef.current;
    if (!header || !overlay) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      gsap.set([header, overlay], {clearProps:"all"}); setComplete(true); return;
    }
    const tl = gsap.timeline({onComplete:() => {setComplete(true); gsap.set(overlay,{display:"none"});}});
    tl.to(header,{y:0,duration:.72,ease:"power3.inOut"})
      .to(overlay,{scaleY:0,transformOrigin:"top center",duration:.64,ease:"power2.inOut"},"-=.08")
      .add(() => {
        gsap.fromTo(heroRef.current?.querySelectorAll(".hero-reveal") || [],{y:42,autoAlpha:0,clipPath:"inset(0 0 100% 0)"},{y:0,autoAlpha:1,clipPath:"inset(0 0 0% 0)",duration:.82,stagger:.1,ease:"power3.out"});
        gsap.fromTo(".hero-art",{y:72,autoAlpha:0,scale:.96},{y:0,autoAlpha:1,scale:1,duration:.9,ease:"power3.out"});
        gsap.fromTo(".hero-color-bands span",{scaleX:0},{scaleX:1,duration:.72,stagger:.07,transformOrigin:"left center",ease:"power2.out"});
      });
    return () => {tl.kill();};
  }, [progress, complete]);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const lenis = new Lenis({lerp:.085,smoothWheel:true});
    lenis.on("scroll", ScrollTrigger.update);
    const tick = (time:number) => lenis.raf(time*1000);
    gsap.ticker.add(tick); gsap.ticker.lagSmoothing(0);
    const ctx = gsap.context(() => {
      gsap.fromTo(".circle-layer",{scale:.02},{scale:15,ease:"none",stagger:{each:.045,from:"start"},scrollTrigger:{trigger:".circle-transition",start:"top top",end:"bottom bottom",scrub:1.1}});
      gsap.fromTo(".feature-inner",{y:90,autoAlpha:0},{y:0,autoAlpha:1,ease:"none",scrollTrigger:{trigger:".circle-transition",start:"65% bottom",end:"bottom bottom",scrub:1}});
      gsap.fromTo(".project-card",{y:54,autoAlpha:0},{y:0,autoAlpha:1,duration:.8,stagger:.12,ease:"power3.out",scrollTrigger:{trigger:".project-grid",start:"top 78%"}});
    });
    return () => {ctx.revert();gsap.ticker.remove(tick);lenis.destroy();};
  }, []);

  return <>
    <Header progress={progress} complete={complete} headerRef={headerRef}/>
    <div className="loading-overlay" ref={overlayRef} aria-hidden="true"><div className="flower-pattern"/><div className="loading-wordmark" style={{opacity:progress/100}}><span>DUYPHAM</span><span>PORTFOLIO <b>©</b></span></div><div className="loading-counter">{Math.round(progress)}<sup>%</sup></div></div>
    <main id="top">
      <section className="hero-section" ref={heroRef}>
        <div className="hero-meta hero-reveal"><span>PRODUCT DESIGNER</span><span>BASED IN VIETNAM · WORKING WORLDWIDE</span></div>
        <div className="hero-main"><div className="hero-copy"><p className="hero-kicker hero-reveal">INDEPENDENT DESIGN PRACTICE <span>— 2026</span></p><h1 className="hero-title hero-reveal">Designing with<br/><em>clarity & character.</em></h1><p className="hero-description hero-reveal">I turn complex problems into thoughtful digital experiences through strategy, systems and craft.</p><a className="hero-link hero-reveal" href="#work">EXPLORE SELECTED WORK <span>↘</span></a></div>
          <div className="hero-art"><div className="art-index">(01)</div><div className="art-circle art-circle-one"/><div className="art-circle art-circle-two"/><div className="art-square"/><div className="art-caption">FORM FOLLOWS<br/>FEELING — DP©</div><div className="art-cross">✳</div></div></div>
        <div className="hero-bottomline hero-reveal"><span>SCROLL TO EXPLORE</span><span>01 / 04 <b>↓</b></span></div><div className="hero-color-bands">{colors.slice(1).map(c=><span key={c} style={{background:c}}/>)}</div>
      </section>
      <section className="about-section" id="about"><div className="section-index"><span>(02)</span><span>ABOUT THE PRACTICE</span></div><div className="about-layout"><h2>Good design makes<br/><em>the complex feel clear.</em></h2><div className="about-copy"><p className="about-lead">I’m Duy — a product designer focused on making digital products more useful, intuitive and human.</p><p>From understanding a problem to shaping a design system, I bring structure and curiosity to every stage of the process.</p><a href="#contact" className="text-link">A LITTLE MORE ABOUT ME <span>↗</span></a></div></div><div className="about-stamp">THINK<br/>CLEAR.<br/><span>MAKE<br/>MATTER.</span></div></section>
      <section className="circle-transition"><div className="transition-sticky"><div className="transition-note"><span>(02 → 03)</span><span>FROM THINKING TO MAKING</span></div><div className="circle-stack">{colors.map((c,i)=><span className="circle-layer" key={c} style={{background:c,zIndex:i+1}}/>)}</div><div className="transition-label">KEEP SCROLLING <span>↓</span></div><div className="feature-inner"><p>(03) — SELECTED PROJECTS</p><h2>FEATURED<br/><em>WORKS©</em></h2><span>STRATEGY / EXPERIENCE / DIGITAL CRAFT</span></div></div></section>
      <section className="work-section" id="work"><div className="work-heading"><div><span>(03)</span><p>SELECTED PROJECTS</p></div><h2>FEATURED WORKS<sup>©</sup></h2></div><div className="project-grid">{projects.map(p=><a className={"project-card project-"+p[3]} href="#contact" key={p[0]}><div className="project-visual"><span className="project-number">({p[0]})</span><span className="project-visual-mark">{p[0]}</span><span className="project-visual-caption">SELECTED CASE STUDY · DP©</span></div><div className="project-info"><div><h3>{p[1]}</h3><p>{p[2]}</p></div><span className="project-arrow">↗</span></div></a>)}</div></section>
      <section className="contact-section" id="contact"><div className="section-index"><span>(04)</span><span>HAVE A GOOD ONE IN MIND?</span></div><h2>Let’s make<br/><em>something matter.</em></h2><a className="contact-link" href="mailto:hello@duypham.design">SAY HELLO <span>↗</span></a><footer><span>DUYPHAM PORTFOLIO © 2026</span><span>DESIGNED WITH INTENTION.</span><a href="#top">BACK TO TOP ↑</a></footer></section>
    </main>
  </>;
}
