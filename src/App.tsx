import { useLayoutEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import Hero from "./components/home/Hero";
import About from "./components/home/About";
import Featured from "./components/home/Featured";
import Experience from "./components/home/Experience";
import Testimonials from "./components/home/Testimonials";
import Contact from "./components/home/Contact";
import { MobileHero, MobileAbout, MobileFeatured, MobileExperience, MobileTestimonials, MobileContact } from "./components/home/Mobile";
import { setupOpening } from "./animations/opening";
import { setupCircleReveal } from "./animations/circleReveal";
import { setupMotion } from "./animations/motion";
import "./styles/figma-home.css";
import "./styles/motion.css";

const colors = ["#0D49CD", "#0B3EB1", "#C5D4F8", "#E9B950", "#D96C43"];
const rings = [[380,"#F4F3EB"],[322,"#082365"],[275,"#A7BBEB"],[235,"#D96C43"],[184.5,"#0D49CD"],[145,"#E9B950"],[101,"#1E2229"]] as const;

function Frame({ height, children, className = "" }: { height?: number; children: ReactNode; className?: string }) {
  return <div className={"design-frame " + className} style={height ? {height:"calc(" + height + " * var(--u))"} : undefined}>{children}</div>;
}

function Header({ notify }: { notify: (message: string) => void }) {
  return <header className="topbar" data-node-id="7:16">
    <a className="brand" href="#top" aria-label="Home">DUYPham PORTFLIO ツ</a>
    <a className="nav-work" href="#work"><span className="nav-index">01</span><span className="nav-name">WORK</span></a>
    <button className="nav-gallery" onClick={() => notify("Gallery is not published yet.")}><span className="nav-index">02</span><span className="nav-name">Gallery</span></button>
    <a className="nav-contact" href="#contact"><span className="nav-index">03</span><span className="nav-name">Contact</span></a>
    <div className="location">
      <div className="location-copy"><span className="nav-name">base on hochiminh city</span><small>GMT +7</small></div>
      <div className="loading-bands" aria-hidden="true">{colors.map(color => <i key={color} style={{backgroundColor:color}}/>)}</div>
    </div>
  </header>;
}

function OpeningLoader() {
  return <div className="opening-loader" role="progressbar" aria-label="Portfolio opening animation" aria-valuemin={0} aria-valuemax={100} aria-valuenow={0}>
    <div className="opening-pattern" aria-hidden="true"/>
    <div className="opening-field">
      <div className="opening-wordmark">DUYPham<br/>PORTFLIO ツ</div>
      <div className="opening-number">0%</div>
    </div>
  </div>;
}

function Story({ about, work, mobile }: { about: ReactNode; work: ReactNode; mobile: boolean }) {
  const story = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    if (!story.current) return;
    return setupCircleReveal(story.current);
  }, [mobile]);
  return <>
    <div className="scroll-story" ref={story} aria-label="About and Featured Works transition">
      <div className="about-base">{about}</div>
      <div className="story-pin" aria-hidden="true" inert>
        <div className="about-preview">{about}</div>
        <svg className="circle-rings" preserveAspectRatio="none" aria-hidden="true"><g>{rings.map(([radius, color]) => <circle key={color} r={radius} fill={color}/>)}</g></svg>
        <div className="work-reveal"><div className="work-reveal-content">{work}</div></div>
      </div>
      <div className="story-spacer" aria-hidden="true"/>
    </div>
    <section className="actual-work" id="work" aria-label="Featured Works">{work}</section>
  </>;
}

function useMobile() {
  const [mobile, setMobile] = useState(() => window.matchMedia("(max-width: 900px)").matches);
  useLayoutEffect(() => {
    const mq = window.matchMedia("(max-width: 900px)");
    const update = () => setMobile(mq.matches);
    mq.addEventListener("change", update);
    update();
    return () => mq.removeEventListener("change", update);
  }, []);
  return mobile;
}

export default function App() {
  const mobile = useMobile();
  const shell = useRef<HTMLDivElement>(null);
  const hasOpened = useRef(false);
  const [notice, setNotice] = useState("");

  useLayoutEffect(() => {
    const root = shell.current;
    if (!root) return;
    const resize = () => {
      const width = document.documentElement.clientWidth;
      const unit = mobile ? Math.min(width, 540) / 390 : width / 1440;
      const headerBase = mobile ? 116 : 72;
      const heroBase = mobile ? 788 : 744;
      const viewportHeight = window.visualViewport?.height ?? window.innerHeight;
      root.style.setProperty("--u", unit + "px");
      root.style.setProperty("--hero-fit-y", String(Math.max(0.55, Math.min(1.45, (viewportHeight - headerBase * unit) / (heroBase * unit)))));
    };
    resize();
    window.addEventListener("resize", resize, {passive:true});
    window.visualViewport?.addEventListener("resize", resize, {passive:true});
    return () => {
      window.removeEventListener("resize", resize);
      window.visualViewport?.removeEventListener("resize", resize);
    };
  }, [mobile]);

  useLayoutEffect(() => {
    const root = shell.current;
    if (!root) return;
    if (hasOpened.current) {
      root.querySelector<HTMLElement>(".opening-loader")?.setAttribute("hidden","");
      return;
    }
    return setupOpening(root, mobile, () => { hasOpened.current = true; });
  }, [mobile]);

  useLayoutEffect(() => {
    const root = shell.current;
    if (!root) return;
    return setupMotion(root, mobile);
  }, [mobile]);

  // Keep Home interactions functional without inventing unpublished page URLs or private contact details.
  useLayoutEffect(() => {
    const root = shell.current;
    if (!root) return;
    const cleanups: Array<() => void> = [];
    const assign = (node: HTMLElement, action: () => void) => {
      if (node.closest(".story-pin") || node.closest("header") || node.dataset.homeAction) return;
      node.dataset.homeAction = "true";
      node.setAttribute("role","button"); node.tabIndex = 0;
      const click = (event: Event) => { event.preventDefault(); action(); };
      const key = (event: KeyboardEvent) => { if (event.key === "Enter" || event.key === " ") click(event); };
      node.addEventListener("click",click); node.addEventListener("keydown",key);
      cleanups.push(() => { node.removeEventListener("click",click); node.removeEventListener("keydown",key); delete node.dataset.homeAction; node.removeAttribute("role"); node.removeAttribute("tabindex"); });
    };
    for (const p of root.querySelectorAll<HTMLElement>("p")) {
      const text = p.textContent?.trim().toUpperCase();
      if (!p.parentElement || p.closest(".story-pin")) continue;
      if (text === "SEE ALL WORK") assign(p.parentElement, () => {
        const first = root.querySelector<HTMLElement>(".actual-work [data-node-id='129:1208']") || root.querySelector<HTMLElement>(".actual-work [data-node-id='I135:524;135:486']");
        (first || document.getElementById("work"))?.scrollIntoView({behavior:"smooth",block:"start"});
      });
      else if (text === "GET IN TOUCH") assign(p.parentElement, () => {
        if (p.closest("#contact")) setNotice("Contact links will be connected when the Contact page is ready.");
        else document.getElementById("contact")?.scrollIntoView({behavior:"smooth",block:"start"});
      });
      else if (text === "BACK TO TOP") assign(p.parentElement, () => window.scrollTo({top:0,behavior:"smooth"}));
      else if (p.closest("#contact") && text === "WORK") assign(p.parentElement, () => document.getElementById("work")?.scrollIntoView({behavior:"smooth"}));
      else if (p.closest("#contact") && text === "GALLERY") assign(p.parentElement, () => setNotice("Gallery is not published yet."));
    }
    return () => cleanups.forEach(fn=>fn());
  }, [mobile]);

  useLayoutEffect(() => {
    if (!notice) return;
    const t = window.setTimeout(() => setNotice(""), 3500);
    return () => window.clearTimeout(t);
  }, [notice]);

  const about = mobile ? <Frame><MobileAbout/></Frame> : <Frame height={1006}><About/></Frame>;
  const work = mobile ? <Frame><MobileFeatured/></Frame> : <Frame height={1718}><Featured/></Frame>;

  return <div ref={shell} className={"home-shell " + (mobile ? "is-mobile" : "is-desktop")} id="top">
    <OpeningLoader/>
    <Header notify={setNotice}/>
    <main>
      <section className="hero-section" aria-label="Home">
        {mobile ? <Frame><MobileHero/></Frame> : <Frame height={744}><Hero/></Frame>}
      </section>
      <Story about={about} work={work} mobile={mobile}/>
      <section aria-label="Experience">{mobile ? <Frame><MobileExperience/></Frame> : <Frame height={1103}><Experience/></Frame>}</section>
      <section aria-label="Testimonials">{mobile ? <Frame><MobileTestimonials/></Frame> : <Frame height={1183}><Testimonials/></Frame>}</section>
      <section id="contact" aria-label="Contact">{mobile ? <Frame><MobileContact/></Frame> : <Frame height={1010}><Contact/></Frame>}</section>
    </main>
    {notice && <div className="preview-notice" role="status">{notice}<button onClick={() => setNotice("")} aria-label="Dismiss">×</button></div>}
  </div>;
}
