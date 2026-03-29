import gsap from "gsap";
import Lenis from "lenis";
import { ScrollTrigger } from "gsap/ScrollTrigger";

export function initSmoothScroll({ reduceMotion = false } = {}) {
  if (reduceMotion) {
    return {
      scrollTo: (target) => {
        const top = typeof target === "number" ? target : 0;
        window.scrollTo({ top, behavior: "auto" });
      },
      destroy: () => {}
    };
  }

  const lenis = new Lenis({
    duration: 1.15,
    lerp: 0.1,
    wheelMultiplier: 0.95,
    smoothWheel: true,
    syncTouch: false
  });
  lenis.on("scroll", ScrollTrigger.update);

  const onTick = (time) => {
    lenis.raf(time * 1000);
  };

  gsap.ticker.lagSmoothing(0);
  gsap.ticker.add(onTick);

  return {
    scrollTo: (target) => {
      lenis.scrollTo(target, {
        duration: 1.1,
        easing: (t) => 1 - Math.pow(1 - t, 3)
      });
    },
    instance: lenis,
    destroy: () => {
      gsap.ticker.remove(onTick);
      lenis.off("scroll", ScrollTrigger.update);
      lenis.destroy();
    }
  };
}
