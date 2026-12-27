import { useEffect, useRef, useState } from 'react';
import { ensureGsapRegistered, gsap, prefersReducedMotion } from '../../motion/gsapSetup';
import BrandLogo from './BrandLogo';

const SESSION_KEY = 'aurelis_intro_seen_v1';

export default function Preloader() {
  const [visible, setVisible] = useState(() => {
    if (typeof window === 'undefined') return false;
    if (prefersReducedMotion()) return false;
    try {
      return !window.sessionStorage.getItem(SESSION_KEY);
    } catch {
      return false;
    }
  });

  const rootRef = useRef(null);

  useEffect(() => {
    if (!visible || !rootRef.current) return undefined;
    ensureGsapRegistered();

    try {
      window.sessionStorage.setItem(SESSION_KEY, '1');
    } catch {
      // ignore storage errors
    }

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        onComplete: () => setVisible(false),
      });

      tl.fromTo(
        '.aurelis-preloader-ring',
        { strokeDashoffset: 220, opacity: 0.4 },
        { strokeDashoffset: 0, opacity: 1, duration: 0.72, ease: 'power2.inOut' },
      )
        .fromTo(
          '.aurelis-preloader-logo',
          { opacity: 0, scale: 0.88 },
          { opacity: 1, scale: 1, duration: 0.45, ease: 'power2.out' },
          '-=0.42',
        )
        .fromTo(
          '.aurelis-preloader-wordmark span',
          { yPercent: 115, opacity: 0 },
          { yPercent: 0, opacity: 1, duration: 0.55, stagger: 0.04, ease: 'power3.out' },
          '-=0.3',
        )
        .fromTo(
          '.aurelis-preloader-line-fill',
          { scaleX: 0 },
          { scaleX: 1, duration: 0.52, ease: 'power2.inOut' },
          '-=0.35',
        )
        .to(
          '.aurelis-preloader-inner',
          { y: -24, opacity: 0, duration: 0.38, ease: 'power2.in' },
          '+=0.08',
        )
        .to(
          rootRef.current,
          { yPercent: -100, duration: 0.72, ease: 'power4.inOut' },
          '-=0.18',
        );
    }, rootRef);

    return () => ctx.revert();
  }, [visible]);

  if (!visible) return null;

  return (
    <div ref={rootRef} className="aurelis-preloader" aria-hidden="true">
      <div className="aurelis-preloader-glow" />
      <div className="aurelis-preloader-inner">
        <div className="aurelis-preloader-crest">
          <svg viewBox="0 0 80 80" width="76" height="76" fill="none">
            <circle
              cx="40"
              cy="40"
              r="34"
              stroke="rgba(216, 195, 165, 0.2)"
              strokeWidth="1"
            />
            <circle
              className="aurelis-preloader-ring"
              cx="40"
              cy="40"
              r="34"
              stroke="#D8C3A5"
              strokeWidth="1.25"
              strokeDasharray="220"
              strokeDashoffset="220"
              transform="rotate(-90 40 40)"
            />
          </svg>
          <div className="aurelis-preloader-logo">
            <BrandLogo compact imageOnly />
          </div>
        </div>
        <div className="aurelis-preloader-wordmark brand-display">
          {'AURELIS'.split('').map((char, idx) => (
            <span key={idx}>{char}</span>
          ))}
        </div>
        <div className="aurelis-preloader-tagline">THE ART OF LINGERING</div>
        <div className="aurelis-preloader-line">
          <span className="aurelis-preloader-line-fill" />
        </div>
      </div>
    </div>
  );
}
