import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const attr = (id: string) => `[data-node-id="${id}"]`;
const all = (scope: ParentNode, id: string) =>
  Array.from(scope.querySelectorAll<HTMLElement>(attr(id)));
const first = (scope: ParentNode, id: string) =>
  scope.querySelector<HTMLElement>(attr(id));

type SplitRecord = {
  element: HTMLElement;
  original: string;
  previousAria: string | null;
  words: HTMLElement[];
};

function splitWords(element: HTMLElement): SplitRecord {
  const original = element.textContent ?? "";
  const previousAria = element.getAttribute("aria-label");
  const tokens = original.match(/\s+|[^\s]+/g) ?? [original];
  const fragment = document.createDocumentFragment();
  const words: HTMLElement[] = [];

  for (const token of tokens) {
    if (/^\s+$/.test(token)) {
      fragment.append(document.createTextNode(token));
    } else {
      const word = document.createElement("span");
      word.className = "motion-word";
      word.textContent = token;
      fragment.append(word);
      words.push(word);
    }
  }

  element.replaceChildren(fragment);
  element.setAttribute("aria-label", original);
  return { element, original, previousAria, words };
}

function restoreSplit(record: SplitRecord) {
  record.element.textContent = record.original;
  if (record.previousAria === null) record.element.removeAttribute("aria-label");
  else record.element.setAttribute("aria-label", record.previousAria);
}

const scrambleGlyphs = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789!<>[]{}+-=/";

function bindScramble(trigger: HTMLElement, text: HTMLElement): () => void {
  const original = text.textContent ?? "";
  if (!original.trim()) return () => {};
  const previousAria = text.getAttribute("aria-label");
  text.setAttribute("aria-label", original);
  const characters = Array.from(original);
  let raf = 0;
  let touchReset = 0;

  const reset = () => {
    cancelAnimationFrame(raf);
    window.clearTimeout(touchReset);
    text.textContent = original;
  };

  const run = () => {
    cancelAnimationFrame(raf);
    const start = performance.now();
    const duration = 420;

    const tick = (now: number) => {
      const progress = Math.min(1, (now - start) / duration);
      const resolved = Math.floor(progress * characters.length);
      text.textContent = characters.map((character, index) => {
        if (/\s/.test(character) || index < resolved) return character;
        return scrambleGlyphs[Math.floor(Math.random() * scrambleGlyphs.length)];
      }).join("");

      if (progress < 1) raf = requestAnimationFrame(tick);
      else text.textContent = original;
    };

    raf = requestAnimationFrame(tick);
  };

  const onEnter = (event: PointerEvent) => {
    if (event.pointerType !== "touch") run();
  };
  const onLeave = () => reset();
  const onFocus = () => run();
  const onBlur = () => reset();
  const onDown = (event: PointerEvent) => {
    if (event.pointerType === "touch") {
      run();
      touchReset = window.setTimeout(reset, 460);
    }
  };

  trigger.addEventListener("pointerenter", onEnter);
  trigger.addEventListener("pointerleave", onLeave);
  trigger.addEventListener("focusin", onFocus);
  trigger.addEventListener("focusout", onBlur);
  trigger.addEventListener("pointerdown", onDown);

  return () => {
    reset();
    trigger.removeEventListener("pointerenter", onEnter);
    trigger.removeEventListener("pointerleave", onLeave);
    trigger.removeEventListener("focusin", onFocus);
    trigger.removeEventListener("focusout", onBlur);
    trigger.removeEventListener("pointerdown", onDown);
    if (previousAria === null) text.removeAttribute("aria-label");
    else text.setAttribute("aria-label", previousAria);
  };
}

function setupScramble(root: HTMLElement): () => void {
  const cleanups: Array<() => void> = [];
  const pair = (triggerId: string, textId: string) => {
    const triggers = all(root, triggerId);
    const texts = all(root, textId);
    triggers.forEach((trigger, index) => {
      const text = texts[index] ?? texts[0];
      if (text) cleanups.push(bindScramble(trigger, text));
    });
  };

  const classPair = (triggerSelector: string, textSelector: string) => {
    const triggers = Array.from(root.querySelectorAll<HTMLElement>(triggerSelector));
    const texts = Array.from(root.querySelectorAll<HTMLElement>(textSelector));
    triggers.forEach((trigger, index) => {
      const text = texts[index] ?? texts[0];
      if (text) cleanups.push(bindScramble(trigger, text));
    });
  };

  classPair(".topbar .brand", ".topbar .brand");
  classPair(".topbar .nav-work", ".topbar .nav-work .nav-name");
  classPair(".topbar .nav-gallery", ".topbar .nav-gallery .nav-name");
  classPair(".topbar .nav-contact", ".topbar .nav-contact .nav-name");

  [
    ["109:566", "109:567"],
    ["109:841", "109:842"],
    ["135:262", "135:263"],
    ["135:404", "135:405"],
    ["109:977", "109:978"],
    ["109:979", "109:981"],
    ["109:982", "109:984"],
    ["109:992", "109:1029"],
    ["109:992", "109:1027"],
    ["109:985", "109:987"],
    ["135:437", "135:438"],
    ["135:440", "135:441"],
    ["135:442", "135:443"],
    ["135:445", "135:446"],
    ["135:447", "135:448"],
    ["135:449", "135:450"],
  ].forEach(([triggerId, textId]) => pair(triggerId, textId));

  return () => cleanups.forEach((cleanup) => cleanup());
}

function observeAmbient(root: HTMLElement, mobile: boolean): () => void {
  const ambientIds = mobile
    ? [
        "135:216", "199:1589", "199:1586", "144:286", "135:312",
        "135:393", "135:287", "135:362", "135:412", "135:451",
      ]
    : [
        "95:995", "199:1580", "199:1583", "95:1211", "104:548",
        "109:929", "210:656", "95:1394", "109:905",
      ];

  const targets = ambientIds.flatMap((id) => all(root, id));
  const wheelIds = mobile
    ? ["129:1482", "146:380", "146:386", "146:392"]
    : ["95:864", "95:868", "95:872", "95:876"];
  const wheels = wheelIds.flatMap((id) => all(root, id));

  wheels.forEach((element, index) => {
    element.classList.add("is-ambient-wheel");
    element.style.setProperty("--wheel-duration", `${32 + index * 4}s`);
    element.style.setProperty("--wheel-delay", `${-index * 2.8}s`);
  });

  const floatIds = mobile
    ? ["135:289", "135:296", "135:301", "135:307", "135:364", "135:371", "135:376", "135:382", "135:414", "135:421", "135:426", "135:432"]
    : ["210:658", "210:665", "210:670", "210:675", "109:406", "109:411", "109:416", "109:423", "109:434", "109:446", "109:451", "109:466", "104:549", "104:554", "104:559", "104:564", "104:571"];
  const floats = floatIds.flatMap((id) => all(root, id));
  floats.forEach((element, index) => {
    element.classList.add("is-ambient-float");
    element.style.setProperty("--float-delay", `${(index % 6) * -0.45}s`);
  });

  if (!("IntersectionObserver" in window)) {
    targets.forEach((element) => element.classList.add("is-ambient-active"));
    floats.forEach((element) => element.classList.add("is-ambient-active"));
    return () => {
      [...targets, ...floats, ...wheels].forEach((element) => {
        element.classList.remove("is-ambient-active", "is-ambient-wheel", "is-ambient-float");
        element.style.removeProperty("--wheel-duration");
        element.style.removeProperty("--wheel-delay");
        element.style.removeProperty("--float-delay");
      });
    };
  }

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      entry.target.classList.toggle("is-ambient-active", entry.isIntersecting);
    });
  }, { rootMargin: "120px 0px" });

  [...targets, ...floats].forEach((element) => observer.observe(element));

  return () => {
    observer.disconnect();
    [...targets, ...floats, ...wheels].forEach((element) => {
      element.classList.remove("is-ambient-active", "is-ambient-wheel", "is-ambient-float");
      element.style.removeProperty("--wheel-duration");
      element.style.removeProperty("--wheel-delay");
      element.style.removeProperty("--float-delay");
    });
  };
}

function revealElements(scope: ParentNode, ids: string[], offset = 26) {
  const seen = new Set<HTMLElement>();
  ids.forEach((id, index) => {
    all(scope, id).forEach((element) => {
      if (seen.has(element)) return;
      seen.add(element);
      gsap.fromTo(
        element,
        { autoAlpha: 0, y: offset },
        {
          autoAlpha: 1,
          y: 0,
          duration: 0.82,
          delay: Math.min(index * 0.035, 0.16),
          ease: "power3.out",
          scrollTrigger: {
            trigger: element,
            start: "top 88%",
            once: true,
          },
        },
      );
    });
  });
}

function revealImage(scope: ParentNode, id: string) {
  all(scope, id).forEach((element) => {
    gsap.fromTo(
      element,
      { autoAlpha: 0, y: 20, clipPath: "inset(100% 0 0 0)" },
      {
        autoAlpha: 1,
        y: 0,
        clipPath: "inset(0% 0 0 0)",
        duration: 1.05,
        ease: "power3.out",
        scrollTrigger: { trigger: element, start: "top 88%", once: true },
      },
    );
  });
}

export function setupMotion(root: HTMLElement, mobile: boolean): () => void {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return () => {};

  const splitRecords: SplitRecord[] = [];
  const scrambleCleanup = setupScramble(root);
  const ambientCleanup = observeAmbient(root, mobile);
  let disposed = false;
  let refreshFrame = 0;

  const context = gsap.context(() => {
    const aboutBase = root.querySelector<HTMLElement>(".about-base");
    const aboutPreview = root.querySelector<HTMLElement>(".about-preview");
    const manifestoId = mobile ? "135:189" : "95:979";
    const manifestoBase = aboutBase ? first(aboutBase, manifestoId) : null;
    const manifestoPreview = aboutPreview ? first(aboutPreview, manifestoId) : null;

    if (manifestoBase) {
      const baseSplit = splitWords(manifestoBase);
      splitRecords.push(baseSplit);
      gsap.set(baseSplit.words, { color: "rgba(255,255,255,0.34)" });
      gsap.to(baseSplit.words, {
        color: "#FFFFFF",
        stagger: 0.035,
        ease: "none",
        scrollTrigger: {
          trigger: manifestoBase,
          start: "top 86%",
          end: "bottom 28%",
          scrub: 0.45,
        },
      });
    }

    if (manifestoPreview && manifestoBase) {
      const previewSplit = splitWords(manifestoPreview);
      splitRecords.push(previewSplit);
      gsap.set(previewSplit.words, { color: "rgba(255,255,255,0.34)" });
      gsap.to(previewSplit.words, {
        color: "#FFFFFF",
        stagger: 0.035,
        ease: "none",
        scrollTrigger: {
          trigger: manifestoBase,
          start: "top 86%",
          end: "bottom 28%",
          scrub: 0.45,
        },
      });
    }

    if (aboutBase) {
      revealImage(aboutBase, mobile ? "135:188" : "129:1227");
    }

    const workScope = root.querySelector<HTMLElement>(".actual-work");
    if (workScope) {
      revealElements(
        workScope,
        mobile
          ? ["135:258", "135:261", "135:262", "135:524", "135:529", "135:534", "135:539", "135:544"]
          : ["95:1178", "125:1110", "125:1118", "95:1200", "125:1126", "95:1196"],
        28,
      );
    }

    const experienceScope = root.querySelector<HTMLElement>('main > section[aria-label="Experience"]');
    if (experienceScope) {
      revealElements(
        experienceScope,
        mobile
          ? ["135:283", "135:549", "135:565", "135:581", "135:597", "135:287", "135:311"]
          : ["95:1353", "95:1356", "95:1364", "95:1372", "95:1386", "95:1394", "95:1418"],
        24,
      );
    }

    const testimonialScope = root.querySelector<HTMLElement>('main > section[aria-label="Testimonials"]');
    if (testimonialScope) {
      revealElements(
        testimonialScope,
        mobile
          ? ["135:354", "135:357", "135:358", "135:362", "135:613", "135:631", "135:649", "135:667", "135:685", "135:386"]
          : ["109:396", "109:400", "109:430", "109:443", "109:445", "109:458", "109:555"],
        22,
      );
      if (mobile) revealImage(testimonialScope, "135:359");
    }

    const contactScope = root.querySelector<HTMLElement>("#contact");
    if (contactScope) {
      revealElements(
        contactScope,
        mobile
          ? ["135:400", "135:403", "135:404", "135:408", "135:412", "135:436"]
          : ["109:836", "109:839", "109:901", "109:976", "104:548"],
        22,
      );
      if (mobile) revealImage(contactScope, "135:409");
      else revealImage(contactScope, "109:902");
    }
  }, root);

  const refresh = () => {
    if (!disposed) ScrollTrigger.refresh();
  };
  refreshFrame = requestAnimationFrame(refresh);
  if (document.fonts?.ready) document.fonts.ready.then(refresh);

  return () => {
    disposed = true;
    cancelAnimationFrame(refreshFrame);
    scrambleCleanup();
    ambientCleanup();
    context.revert();
    splitRecords.forEach(restoreSplit);
    ScrollTrigger.refresh();
  };
}
