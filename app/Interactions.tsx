"use client";

import { useEffect } from "react";
import stepForm from "./stepForm";

export default function Interactions() {
  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    const motion = !matchMedia("(prefers-reduced-motion: reduce)").matches;

    // Damped spring with mass 1, stiffness 400 and damping 30.
    const frames = Array.from({length: 46}, (_,i) => {
      const t = i / 60;
      const w = Math.sqrt(175);
      return i === 45 ? 0 : Math.exp(-15*t)*(Math.cos(w*t)+15/w*Math.sin(w*t));
    });
    // Elements waiting to reveal stay hidden until they scroll into view.
    const waiting = new Set<HTMLElement>();
    const observer = new IntersectionObserver(entries => {
      for (const {target,isIntersecting} of entries) {
        if (!isIntersecting) continue;
        const distance = Number(target.getAttribute("data-reveal")) || 100;
        (target as HTMLElement).style.opacity = "1";
        waiting.delete(target as HTMLElement);
        target.animate(frames.map(delta => ({
          opacity: Math.min(1,1-delta),
          transform: "perspective(1200px) translateY("+delta*distance+"px)"
        })), {duration:750, easing:"linear"});
        observer.unobserve(target);
      }
    });
    if (motion) {
      document.querySelectorAll<HTMLElement>("[data-reveal]").forEach(node => {
        if (node.getBoundingClientRect().top > window.innerHeight) {
          node.style.opacity = "0";
          waiting.add(node);
        }
        observer.observe(node);
      });

      // Effects that follow the scroll position. p runs from 0 to 1.
      const clamp = (n:number) => Math.min(1, Math.max(0, n));
      const effects: [string, (el:HTMLElement, p:number) => void][] = [
        [".framer-19mf0l7", (el,p) => { el.style.transform = "translateY("+p*132+"px)"; }],
        [".framer-1bbmu8j", (el,p) => { el.style.transform = "translateY("+(40-p*80)+"px)"; }],
        [".framer-18yxod0", (el,p) => { el.style.transform = "scale("+(1+9*clamp((p-.15)/.6))+")"; }],
        [".framer-aozqfj-container", (el,p) => { el.style.transform = "scale("+(.7+.3*clamp(p/.45))+")"; }],
        [".framer-1wbm2dh", (el,p) => {
          const q = clamp(p/.45);
          el.style.opacity = String(q);
          el.style.transform = "perspective(1200px) scale("+(.6+.4*q)+") rotateY("+(-15*(1-q))+"deg)";
        }],
      ];
      // Measure the untransformed parent so an effect cannot shift its own progress.
      const linked = effects.flatMap(([selector,apply]) =>
        Array.from(document.querySelectorAll<HTMLElement>(selector), el => ({el, apply})));
      const onScroll = () => {
        for (const {el,apply} of linked) {
          // Measure a wrapper that really scrolls: display:contents has no box,
          // and a sticky box stops moving once it reaches the top.
          let parent = el.parentElement!;
          while (getComputedStyle(parent).display === "contents" || getComputedStyle(parent).position === "sticky") parent = parent.parentElement!;
          const box = parent.getBoundingClientRect();
          if (box.height) apply(el, clamp((window.innerHeight-box.top)/(window.innerHeight+box.height)));
        }
      };
      window.addEventListener("scroll",onScroll,{passive:true,signal});
      window.addEventListener("resize",onScroll,{signal});
      onScroll();
      const hero = document.querySelector<HTMLElement>(".framer-1i2rlzd");
      if (hero) {
        const update = () => {
          const distance = Math.min(window.scrollY,hero.offsetHeight);
          hero.style.transform = "translate3d(0,"+distance*0.45+"px,0)";
        };
        window.addEventListener("scroll",update,{passive:true,signal});
        update();
      }
    }
    document.querySelectorAll<HTMLButtonElement>(".swc-btn").forEach(button => {
      button.addEventListener("click", () => {
        const label = button.getAttribute("aria-label") || "";
        const rows = document.querySelectorAll<HTMLElement>(".framer-r818jd");
        for (const row of rows) {
          const [first, second] = row.children;
          if (!row.clientWidth || !second) continue;
          const step = second.getBoundingClientRect().left - first.getBoundingClientRect().left;
          const end = row.scrollWidth - row.clientWidth;
          const left = label.startsWith("Next") ? (row.scrollLeft >= end-1 ? 0 : row.scrollLeft+step)
            : (row.scrollLeft <= 1 ? end : row.scrollLeft-step);
          row.scrollTo({left, behavior: motion ? "smooth" : "instant"});
        }
      }, {signal});
    });

    const slides = document.querySelector<HTMLElement>(".framer-1tf9du3 ul");
    const buttons = document.querySelectorAll<HTMLButtonElement>(".framer-1tf9du3 button");
    let current = 0;
    let position = 3;
    slides?.addEventListener("transitionend", e => {
      if (e.target !== slides || position === current + 3) return;
      position = current + 3;
      slides.style.transition = "none";
      slides.style.transform = "translateX(-" + position * 100 + "%)";
      void slides.offsetWidth;
      slides.style.removeProperty("transition");
    }, {signal});
    function show(index:number) {
      if (!slides) return;
      position = Math.max(0, Math.min(11, position + index - current));
      current = (index + 3) % 3;
      slides.querySelectorAll("li > div").forEach((item,i) => item.setAttribute("aria-hidden",String(i !== current+3)));
      slides.style.transform = "translateX(-" + position * 100 + "%)";
      buttons.forEach((b,i) => {
        if (i >= 2) (b.firstElementChild as HTMLElement || b).style.opacity = i-2 === current ? "1" : ".5";
      });
    }
    show(0);
    let startX = 0;
    slides?.addEventListener("pointerdown", e => { startX=e.clientX; }, {signal});
    slides?.addEventListener("pointerup", e => {
      if (Math.abs(startX-e.clientX)>45) show(current+Math.sign(startX-e.clientX));
    }, {signal});
    buttons.forEach((button,i) => button.addEventListener("click", () =>
      show(i < 2 ? current + (i ? 1 : -1) : i-2), {signal}));
    const timer = motion ? window.setInterval(() => {
      if (!slides?.closest("section")?.matches(":hover, :focus-within")) show(current+1);
    }, 5500) : undefined;


    const destinations = new Set<string>();
    const menu = document.createElement("nav");
    menu.className = "phone-menu";
    menu.hidden = true;
    document.querySelectorAll<HTMLAnchorElement>(".framer-cos60k > .ssr-variant:first-child a").forEach(a => {
      if (!a.textContent?.trim() || destinations.has(a.href)) return;
      destinations.add(a.href);
      const link = document.createElement("a");
      link.href = a.href;
      link.textContent = a.textContent;
      menu.append(link);
    });
    document.body.append(menu);
    const triggers = document.querySelectorAll<HTMLElement>('[data-framer-name="Hamburger"]');
    function toggle(open:boolean) {
      menu.hidden = !open;
      triggers.forEach(t => t.setAttribute("aria-expanded", String(open)));
    }
    triggers.forEach(t => {
      t.setAttribute("role","button");
      t.setAttribute("aria-label","Menu");
      t.addEventListener("click", () => {
        menu.style.top = t.getBoundingClientRect().bottom + 15 + "px";
        toggle(menu.hidden);
      }, {signal});
      t.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") t.click(); }, {signal});
    });
    document.addEventListener("keydown", e => {if(e.key === "Escape") toggle(false)}, {signal});
    document.addEventListener("click", e => {
      if (!(e.target as Element).closest('[data-framer-name="Hamburger"]')) toggle(false);
    }, {signal});

    const restoreForms = Array.from(document.querySelectorAll("form"), form => stepForm(form, signal));
    return () => {restoreForms.forEach(restore => restore()); waiting.forEach(node => node.style.opacity = "1"); controller.abort(); observer.disconnect(); clearInterval(timer); menu.remove()};
  }, []);
  return null;
}
