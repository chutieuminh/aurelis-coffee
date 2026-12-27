import { ArrowRight, Bean, BookOpen, Calendar, Coffee, Flame, Hand, HeartHandshake, Hourglass } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import MagneticButton from '../../components/common/MagneticButton';
import { ensureGsapRegistered, gsap, prefersReducedMotion } from '../../motion/gsapSetup';
import { useSmoothScroll } from '../../motion/SmoothScrollProvider';
import { brandingService } from '../../services/brandingService';

const defaultHero =
  'https://images.unsplash.com/photo-1442512595331-e89e73853f31?auto=format&fit=crop&w=2200&q=90';
const defaultCraft =
  'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=1400&q=85';

const MARQUEE_WORDS = [
  { label: 'DI SẢN AURELIS', icon: BookOpen },
  { label: 'THE ART OF LINGERING', icon: Hourglass },
  { label: 'SINGLE ORIGIN VIETNAM', icon: Bean },
  { label: 'SMALL-BATCH ROAST', icon: Flame },
  { label: 'PATIENCE & CRAFT', icon: Hand },
  { label: 'FROM VIETNAM, WITH CARE', icon: HeartHandshake },
];

const STORY_VALUES = [
  {
    num: '01',
    icon: Bean,
    title: 'Cội nguồn tinh túy',
    desc: 'Viễn du qua những vùng đất trứ danh, chúng tôi khắt khe chắt lọc từng hạt cà phê mang đậm hơi thở của tự nhiên và thổ nhưỡng.',
  },
  {
    num: '02',
    icon: Flame,
    title: 'Nghệ thuật rang xay',
    desc: 'Đánh thức linh hồn của hạt bằng kỹ thuật kiểm soát nhiệt độ bậc thầy, tôn vinh trọn vẹn nét thanh tao nguyên bản và chiều sâu trong từng nốt hương.',
  },
  {
    num: '03',
    icon: Coffee,
    title: 'Chiết xuất từ tâm',
    desc: 'Mọi thao tác pha chế đều là một nghi thức chuyên tâm tuyệt đối, để khoảnh khắc bạn nâng tách lên luôn là một trải nghiệm vẹn tròn.',
  },
];

export default function StoryPage() {
  const { scrollTo } = useSmoothScroll();
  const pageRef = useRef(null);
  const [images, setImages] = useState({});

  useEffect(() => {
    Promise.all(
      ['storyHero', 'storyCraft'].map((slot) =>
        brandingService
          .getManagedImage(slot)
          .then((url) => [slot, url])
          .catch(() => [slot, null]),
      ),
    ).then((entries) => setImages(Object.fromEntries(entries)));
  }, []);

  useEffect(() => {
    const root = pageRef.current;
    if (!root || prefersReducedMotion()) return undefined;
    ensureGsapRegistered();

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ delay: 0.08 });
      tl.fromTo('.st-hero-img', { scale: 1.14 }, { scale: 1.04, duration: 1.5, ease: 'power2.out' })
        .fromTo('.st-hero-eyebrow', { y: 16, opacity: 0 }, { y: 0, opacity: 1, duration: 0.65 }, '-=1.15')
        .fromTo(
          '.st-hero-line-inner',
          { yPercent: 112, opacity: 0 },
          { yPercent: 0, opacity: 1, duration: 0.9, stagger: 0.12, ease: 'power4.out' },
          '-=0.95',
        )
        .fromTo(
          '.st-hero-sub, .st-hero-actions, .st-hero-note',
          { y: 20, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.7, stagger: 0.09 },
          '-=0.58',
        );

      gsap.to('.st-hero-img', {
        yPercent: 14,
        scale: 1.12,
        ease: 'none',
        scrollTrigger: { trigger: '.st-hero', start: 'top top', end: 'bottom top', scrub: true },
      });

      gsap.utils.toArray('[data-st-reveal]').forEach((el) => {
        gsap.from(el, {
          y: 32,
          opacity: 0,
          duration: 0.85,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: { trigger: el, start: 'top 85%', once: true },
        });
      });

      gsap.from('.st-value-card', {
        y: 28,
        opacity: 0,
        duration: 0.75,
        stagger: 0.12,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
        scrollTrigger: { trigger: '.st-values', start: 'top 82%', once: true },
      });

      gsap.to('.st-craft-seal', {
        rotation: 120,
        ease: 'none',
        scrollTrigger: { trigger: '.st-craft', start: 'top bottom', end: 'bottom top', scrub: 0.6 },
      });
    }, root);

    return () => ctx.revert();
  }, []);

  return (
    <div ref={pageRef} className="st-page">
      {/* 1. HERO STAGE */}
      <section className="st-hero">
        <div className="mn-hero-bg">
          <img
            className="st-hero-img mn-hero-bg-img"
            src={images.storyHero || defaultHero}
            alt="Hạt cà phê được rang trong ánh nắng sớm"
            fetchPriority="high"
          />
          <div className="mn-hero-overlay" />
          <div className="mn-hero-glow" />
          <div className="hm-hero-grain" />
        </div>

        <div className="st-hero-content">
          <div className="st-hero-eyebrow mn-hero-eyebrow">
            <span className="hm-eyebrow-rule" />
            <span>DI SẢN AURELIS · EST. 2026</span>
          </div>

          <h1 className="brand-display mn-hero-title">
            <span className="hm-hero-line">
              <span className="st-hero-line-inner">Nghệ thuật</span>
            </span>
            <span className="hm-hero-line">
              <span className="st-hero-line-inner">
                <em>của sự kiên nhẫn.</em>
              </span>
            </span>
          </h1>

          <p className="st-hero-sub mn-hero-sub">
            Chúng tôi tin rằng những tuyệt tác đích thực không bao giờ sinh ra từ sự vội vã. Mỗi
            tách cà phê tại Aurelis là một minh chứng cho sự tỉ mỉ, lòng đam mê và nghệ thuật vinh
            danh những giá trị nguyên bản.
          </p>

          <div className="st-hero-actions hm-hero-actions">
            <MagneticButton>
              <button
                type="button"
                className="hm-btn hm-btn-light"
                onClick={() => scrollTo('#our-belief', { offset: -74 })}
              >
                <span>Khám phá hành trình</span>
                <ArrowRight size={16} />
              </button>
            </MagneticButton>
            <MagneticButton>
              <Link to="/menu" className="hm-btn hm-btn-outline">
                <span>Thưởng thức thực đơn</span>
              </Link>
            </MagneticButton>
          </div>
        </div>

        <span className="st-hero-note">FROM VIETNAM, WITH CARE</span>
      </section>

      {/* 2. EDITORIAL MARQUEE */}
      <div className="hm-marquee" aria-hidden="true">
        <div className="hm-marquee-track">
          {[...MARQUEE_WORDS, ...MARQUEE_WORDS].map(({ label, icon: Icon }, idx) => (
            <span className="hm-marquee-item" key={idx}>
              <Icon size={12} />
              <em>{label}</em>
            </span>
          ))}
        </div>
      </div>

      {/* 3. MANIFESTO / BELIEF */}
      <section className="st-belief" id="our-belief">
        <div className="hm-container st-belief-inner" data-st-reveal>
          <span className="hm-eyebrow">LỜI TỰ TÌNH TỪ AURELIS</span>
          <h2 className="brand-display">
            Nơi thời gian ngừng lại
            <br />
            <em>Nhường chỗ cho tinh hoa.</em>
          </h2>
          <p>
            Aurelis không đơn thuần phục vụ cà phê, chúng tôi kiến tạo những khoảnh khắc vô giá.
            Mọi sự hối hả đều dừng lại sau cánh cửa, chỉ còn lại nghệ thuật thủ công tỉ mỉ và những
            dải hương nguyên bản được đánh thức trọn vẹn bằng cả trái tim.
          </p>
          <div className="st-signature">
            <span />
            <strong>AURELIS · WHERE TIME STANDS STILL</strong>
            <span />
          </div>
        </div>
      </section>

      {/* 4. CRAFT SPLIT SHOWCASE */}
      <section className="st-craft">
        <div className="hm-container st-craft-grid">
          <div className="st-craft-sticky">
            <div className="st-craft-photo">
              <img
                src={images.storyCraft || defaultCraft}
                alt="Một tách cà phê được pha thủ công"
                loading="lazy"
              />
              <div className="hm-craft-visual-shade" />
              <span className="st-craft-caption">THE ART OF LINGERING</span>
              <div className="hm-craft-seal st-craft-seal" aria-hidden="true">
                <svg viewBox="0 0 120 120" width="112" height="112">
                  <defs>
                    <path
                      id="storySealPath"
                      d="M 60, 60 m -44, 0 a 44,44 0 1,1 88,0 a 44,44 0 1,1 -88,0"
                    />
                  </defs>
                  <text fill="#F4EFE7" fontSize="9.2" letterSpacing="3.4">
                    <textPath href="#storySealPath">
                      CRAFTED WITH PATIENCE · AURELIS COFFEE ·
                    </textPath>
                  </text>
                </svg>
                <Coffee size={18} className="hm-craft-seal-icon" />
              </div>
            </div>
          </div>

          <div className="st-craft-copy">
            <div data-st-reveal>
              <span className="hm-eyebrow">HÀNH TRÌNH TINH HOA</span>
              <h2 className="brand-display">
                Tuyệt tác sinh ra
                <br />
                <em>từ sự tỉ mỉ.</em>
              </h2>
            </div>

            <div className="st-values">
              {STORY_VALUES.map((item) => {
                const Icon = item.icon;
                return (
                  <article className="st-value-card" key={item.num}>
                    <div className="st-value-icon">
                      <Icon size={20} strokeWidth={1.6} />
                    </div>
                    <div>
                      <span className="st-value-num">{item.num}</span>
                      <h3 className="brand-display">{item.title}</h3>
                      <p>{item.desc}</p>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* 5. CLOSING PROMISE BAND */}
      <section className="mn-ritual">
        <div className="hm-container mn-ritual-inner" data-st-reveal>
          <span className="hm-eyebrow is-light">OUR PROMISE</span>
          <blockquote className="brand-display">
            “Xa xỉ lớn nhất là sự thảnh thơi,
            <br />
            <em>Trọn vẹn nhất là khoảnh khắc của chính bạn.</em>”
          </blockquote>
          <div className="mn-ritual-actions">
            <MagneticButton>
              <Link to="/stores" className="hm-btn hm-btn-light">
                <span>Ghé thăm chốn dừng chân</span>
                <ArrowRight size={16} />
              </Link>
            </MagneticButton>
            <MagneticButton>
              <Link to="/reservation" className="hm-btn hm-btn-outline">
                <Calendar size={15} />
                <span>Đặt bàn ngay</span>
              </Link>
            </MagneticButton>
          </div>
        </div>
      </section>
    </div>
  );
}
