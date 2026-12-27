import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { ensureGsapRegistered, gsap, prefersReducedMotion, ScrollTrigger } from '../../motion/gsapSetup';

export default function PageTransition({ children }) {
  const { pathname, search } = useLocation();
  const containerRef = useRef(null);

  useEffect(() => {
    const el = containerRef.current;
    if (!el || prefersReducedMotion()) return undefined;

    ensureGsapRegistered();

    const ctx = gsap.context(() => {
      gsap.fromTo(
        el,
        { opacity: 0, y: 14 },
        {
          opacity: 1,
          y: 0,
          duration: 0.48,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
        },
      );

      // Automatic scroll-reveal for subpages that opt in or contain standard editorial sections
      const revealEls = el.querySelectorAll('[data-reveal]');
      if (revealEls.length) {
        revealEls.forEach((node) => {
          gsap.fromTo(
            node,
            { opacity: 0, y: 28 },
            {
              opacity: 1,
              y: 0,
              duration: 0.85,
              ease: 'power3.out',
              scrollTrigger: {
                trigger: node,
                start: 'top 86%',
                once: true,
              },
            },
          );
        });
      }
    }, el);

    const refreshTimer = window.setTimeout(() => {
      ScrollTrigger.refresh();
    }, 120);

    return () => {
      window.clearTimeout(refreshTimer);
      ctx.revert();
    };
  }, [pathname, search]);

  return (
    <div key={`${pathname}${search}`} ref={containerRef} className="page-transition-gsap">
      {children}
    </div>
  );
}
