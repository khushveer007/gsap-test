import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

export function initHorizontalScene(root, options = {}) {
  if (!root) {
    return () => {};
  }

  const reduceMotion =
    options.reduceMotion ?? window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const scrollTo = options.scrollTo;
  const stage = root.querySelector("[data-stage]");
  const track = root.querySelector("[data-track]");
  const panels = gsap.utils.toArray("[data-panel]", track);
  const progressLinks = gsap.utils.toArray("[data-progress-target]", root);
  const panelLookup = new Map(panels.map((panel, index) => [panel.id, { panel, index }]));
  const mm = gsap.matchMedia();
  const cleanups = [];
  let desktopScene = null;
  const desktopScrub = reduceMotion ? true : 1.1;

  const maxIndex = Math.max(panels.length - 1, 1);

  const setActivePanel = (index, progress = index / maxIndex) => {
    root.style.setProperty("--progress-ratio", `${Math.max(0, Math.min(progress, 1))}`);

    progressLinks.forEach((link, linkIndex) => {
      const isActive = linkIndex === index;
      link.classList.toggle("is-active", isActive);
      link.setAttribute("aria-current", isActive ? "page" : "false");
    });
  };

  const playIntro = () => {
    const introTargets = root.querySelectorAll(
      ".site-chrome__item, .progress-rail, .hero__meta-item, .hero__cta-group > *, .hero__fact"
    );
    const heroWordTargets = root.querySelectorAll(
      ".hero .text-reveal .reveal-word__inner"
    );

    if (!introTargets.length && !heroWordTargets.length) {
      return;
    }

    if (reduceMotion) {
      gsap.set(introTargets, { autoAlpha: 1, y: 0, clearProps: "transform" });
      gsap.set(heroWordTargets, { autoAlpha: 1, yPercent: 0, clearProps: "transform" });
      return;
    }

    gsap.timeline({ defaults: { ease: "power3.out" } })
      .from(".site-chrome__item", {
        y: -24,
        autoAlpha: 0,
        duration: 0.7,
        stagger: 0.08
      })
      .from(
        ".progress-rail",
        {
          x: 24,
          autoAlpha: 0,
          duration: 0.7
        },
        0.15
      )
      .from(
        heroWordTargets,
        {
          yPercent: 108,
          autoAlpha: 0,
          duration: 0.95,
          stagger: 0.022
        },
        0.18
      )
      .from(
        ".hero__meta-item",
        {
          y: 42,
          autoAlpha: 0,
          duration: 0.9,
          stagger: 0.09
        },
        0.2
      )
      .from(
        ".hero__cta-group > *",
        {
          y: 24,
          autoAlpha: 0,
          duration: 0.7,
          stagger: 0.08
        },
        0.45
      )
      .from(
        ".hero__fact",
        {
          y: 18,
          autoAlpha: 0,
          duration: 0.7,
          stagger: 0.08
        },
        0.5
      );
  };

  const wireAnchorNavigation = () => {
    const onClick = (event) => {
      const link = event.target.closest('a[href^="#"]');

      if (!link) {
        return;
      }

      const id = link.getAttribute("href")?.slice(1);
      const target = id ? panelLookup.get(id) : null;

      if (!target || !desktopScene) {
        return;
      }

      event.preventDefault();

      const trigger = desktopScene.scrollTrigger;
      const targetProgress = target.index / maxIndex;
      const top = trigger.start + (trigger.end - trigger.start) * targetProgress;

      if (scrollTo) {
        scrollTo(top);
      } else {
        window.scrollTo({
          top,
          behavior: reduceMotion ? "auto" : "smooth"
        });
      }
    };

    root.addEventListener("click", onClick);
    return () => root.removeEventListener("click", onClick);
  };

  const createDesktopScene = () => {
    root.dataset.layout = "horizontal";
    gsap.set(track, { force3D: true });

    desktopScene = gsap.to(track, {
      x: () => -(track.scrollWidth - window.innerWidth),
      ease: "none",
      force3D: true,
      scrollTrigger: {
        trigger: stage,
        start: "top top",
        end: () => `+=${Math.max(track.scrollWidth - window.innerWidth, window.innerWidth * maxIndex)}`,
        pin: true,
        scrub: desktopScrub,
        anticipatePin: 1,
        invalidateOnRefresh: true,
        onUpdate: (self) => {
          const activeIndex = Math.round(self.progress * maxIndex);
          setActivePanel(activeIndex, self.progress);
        }
      }
    });

    panels.forEach((panel, index) => {
      const wordTargets = panel.querySelectorAll(".text-reveal .reveal-word__inner");
      const textTargets = panel.querySelectorAll(".panel__animate:not(.text-reveal)");
      const surfaceTargets = panel.querySelectorAll(
        ".project__frame, .process-card, .skill-group, .about__surface, .contact-card"
      );

      if (reduceMotion) {
        gsap.set([...textTargets, ...surfaceTargets], {
          autoAlpha: 1,
          y: 0,
          scale: 1
        });
        gsap.set(wordTargets, {
          autoAlpha: 1,
          yPercent: 0
        });
        return;
      }

      if (wordTargets.length) {
        gsap.from(wordTargets, {
          yPercent: 112,
          autoAlpha: 0,
          duration: 0.9,
          stagger: 0.018,
          ease: "power3.out",
          scrollTrigger: {
            containerAnimation: desktopScene,
            trigger: panel,
            start: "left 74%",
            end: "left 34%",
            toggleActions: index === 0 ? "play none none none" : "play none none reverse"
          }
        });
      }

      if (textTargets.length) {
        gsap.from(textTargets, {
          y: 42,
          autoAlpha: 0,
          duration: 0.9,
          stagger: 0.08,
          ease: "power3.out",
          scrollTrigger: {
            containerAnimation: desktopScene,
            trigger: panel,
            start: "left 72%",
            end: "left 34%",
            toggleActions: index === 0 ? "play none none none" : "play none none reverse"
          }
        });
      }

      if (surfaceTargets.length) {
        gsap.from(surfaceTargets, {
          y: 28,
          scale: 0.96,
          autoAlpha: 0,
          duration: 1,
          stagger: 0.06,
          ease: "power2.out",
          scrollTrigger: {
            containerAnimation: desktopScene,
            trigger: panel,
            start: "left 66%",
            end: "left 30%",
            toggleActions: index === 0 ? "play none none none" : "play none none reverse"
          }
        });
      }
    });

    setActivePanel(0, 0);

    return () => {
      desktopScene = null;
    };
  };

  const createMobileScene = () => {
    root.dataset.layout = "stacked";
    setActivePanel(0, 0);

    const triggers = [];

    panels.forEach((panel, index) => {
      const wordTargets = panel.querySelectorAll(".text-reveal .reveal-word__inner");
      const textTargets = panel.querySelectorAll(".panel__animate:not(.text-reveal)");
      const surfaceTargets = panel.querySelectorAll(
        ".project__frame, .process-card, .skill-group, .about__surface, .contact-card"
      );

      if (reduceMotion) {
        gsap.set([...textTargets, ...surfaceTargets], {
          autoAlpha: 1,
          y: 0,
          scale: 1
        });
        gsap.set(wordTargets, {
          autoAlpha: 1,
          yPercent: 0
        });
      } else {
        if (wordTargets.length) {
          gsap.from(wordTargets, {
            yPercent: 112,
            autoAlpha: 0,
            duration: 0.82,
            stagger: 0.016,
            ease: "power3.out",
            scrollTrigger: {
              trigger: panel,
              start: "top 84%",
              toggleActions: "play none none none"
            }
          });
        }

        if (textTargets.length) {
          gsap.from(textTargets, {
            y: 32,
            autoAlpha: 0,
            duration: 0.85,
            stagger: 0.06,
            ease: "power3.out",
            scrollTrigger: {
              trigger: panel,
              start: "top 82%",
              toggleActions: "play none none none"
            }
          });
        }

        if (surfaceTargets.length) {
          gsap.from(surfaceTargets, {
            y: 20,
            scale: 0.97,
            autoAlpha: 0,
            duration: 0.9,
            stagger: 0.04,
            ease: "power2.out",
            scrollTrigger: {
              trigger: panel,
              start: "top 85%",
              toggleActions: "play none none none"
            }
          });
        }
      }

      triggers.push(
        ScrollTrigger.create({
          trigger: panel,
          start: "top center",
          end: "bottom center",
          onToggle: (self) => {
            if (self.isActive) {
              setActivePanel(index, index / maxIndex);
            }
          }
        })
      );
    });

    return () => {
      triggers.forEach((trigger) => trigger.kill());
    };
  };

  cleanups.push(wireAnchorNavigation());
  playIntro();

  mm.add("(min-width: 1024px)", () => createDesktopScene());
  mm.add("(max-width: 1023px)", () => createMobileScene());

  if (document.fonts?.ready) {
    document.fonts.ready.then(() => ScrollTrigger.refresh());
  }

  const onResize = () => ScrollTrigger.refresh();
  window.addEventListener("resize", onResize);
  cleanups.push(() => window.removeEventListener("resize", onResize));

  return () => {
    cleanups.forEach((cleanup) => cleanup());
    mm.revert();
  };
}
