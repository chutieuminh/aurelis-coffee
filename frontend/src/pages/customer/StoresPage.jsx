import {
  ArrowRight,
  Calendar,
  Clock3,
  Coffee,
  MapPin,
  Navigation,
  Phone,
  Store,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import MagneticButton from '../../components/common/MagneticButton';
import { ensureGsapRegistered, gsap, prefersReducedMotion } from '../../motion/gsapSetup';
import { useSmoothScroll } from '../../motion/SmoothScrollProvider';
import { branchService } from '../../services/branchService';
import { brandingService } from '../../services/brandingService';
import { assetUrl } from '../../utils/assetUrl';
import { statusLabel } from '../../utils/viLabels';

const photos = [
  'https://images.unsplash.com/photo-1554118811-1e0d58224f24?auto=format&fit=crop&w=1400&q=85',
  'https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?auto=format&fit=crop&w=1400&q=85',
  'https://images.unsplash.com/photo-1445116572660-236099ec97a0?auto=format&fit=crop&w=1400&q=85',
];

export default function StoresPage() {
  const { scrollTo } = useSmoothScroll();
  const pageRef = useRef(null);

  const [stores, setStores] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [heroImage, setHeroImage] = useState(null);

  useEffect(() => {
    brandingService
      .getManagedImage('storesHero')
      .then(setHeroImage)
      .catch(() => {});
  }, []);

  useEffect(() => {
    branchService
      .list()
      .then((data) => setStores((data || []).filter((s) => s.status === 'ACTIVE')))
      .catch(() => setError(true))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    const root = pageRef.current;
    if (!root || prefersReducedMotion()) return undefined;
    ensureGsapRegistered();

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ delay: 0.08 });
      tl.fromTo('.sp-hero-img', { scale: 1.14 }, { scale: 1.04, duration: 1.5, ease: 'power2.out' })
        .fromTo('.sp-hero-eyebrow', { y: 16, opacity: 0 }, { y: 0, opacity: 1, duration: 0.65 }, '-=1.15')
        .fromTo(
          '.sp-hero-line-inner',
          { yPercent: 112, opacity: 0 },
          { yPercent: 0, opacity: 1, duration: 0.9, stagger: 0.12, ease: 'power4.out' },
          '-=0.95',
        )
        .fromTo(
          '.sp-hero-sub, .sp-hero-actions, .sp-hero-pill',
          { y: 20, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.7, stagger: 0.09 },
          '-=0.58',
        );

      gsap.to('.sp-hero-img', {
        yPercent: 14,
        scale: 1.12,
        ease: 'none',
        scrollTrigger: { trigger: '.sp-hero', start: 'top top', end: 'bottom top', scrub: true },
      });

      gsap.utils.toArray('.sp-store-img').forEach((imgEl) => {
        gsap.fromTo(
          imgEl,
          { yPercent: -7, scale: 1.1 },
          {
            yPercent: 7,
            scale: 1.1,
            ease: 'none',
            scrollTrigger: {
              trigger: imgEl.closest('.sp-card'),
              start: 'top bottom',
              end: 'bottom top',
              scrub: true,
            },
          },
        );
      });

      if (root.querySelector('.sp-card')) {
        gsap.from('.sp-card', {
          y: 34,
          opacity: 0,
          duration: 0.8,
          stagger: 0.12,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: { trigger: '.sp-grid', start: 'top 84%', once: true },
        });
      }
    }, root);

    return () => ctx.revert();
  }, [stores.length]);

  return (
    <div ref={pageRef} className="sp-page">
      {/* 1. HERO STAGE */}
      <section className="sp-hero">
        <div className="mn-hero-bg">
          <img
            className="sp-hero-img mn-hero-bg-img"
            src={heroImage || photos[0]}
            alt="Không gian cà phê ấm áp Aurelis"
            fetchPriority="high"
          />
          <div className="mn-hero-overlay" />
          <div className="mn-hero-glow" />
          <div className="hm-hero-grain" />
        </div>

        <div className="st-hero-content">
          <div className="sp-hero-eyebrow mn-hero-eyebrow">
            <span className="hm-eyebrow-rule" />
            <span>A HIDDEN SANCTUARY · AURELIS SPACES</span>
          </div>

          <h1 className="brand-display mn-hero-title">
            <span className="hm-hero-line">
              <span className="sp-hero-line-inner">Nơi thời gian</span>
            </span>
            <span className="hm-hero-line">
              <span className="sp-hero-line-inner">
                <em>dừng bước.</em>
              </span>
            </span>
          </h1>

          <p className="sp-hero-sub mn-hero-sub">
            Giữa nhịp sống hối hả, mỗi không gian Aurelis mở ra một chốn trú ẩn an yên và mướt
            xanh — nơi kiến trúc ấm áp, hương rang mộc và những tâm hồn đồng điệu hòa chung nhịp
            thở.
          </p>

          <div className="sp-hero-actions hm-hero-actions">
            <MagneticButton>
              <button
                type="button"
                className="hm-btn hm-btn-light"
                onClick={() => scrollTo('#our-stores', { offset: -74 })}
              >
                <span>Khám phá chốn dừng chân</span>
                <ArrowRight size={16} />
              </button>
            </MagneticButton>
            <MagneticButton>
              <Link to="/reservation" className="hm-btn hm-btn-outline">
                <Calendar size={15} />
                <span>Đặt bàn trước</span>
              </Link>
            </MagneticButton>
          </div>
        </div>

        <div className="sp-hero-pill">
          <Store size={13} />
          <span>{loading ? 'AURELIS COFFEE HOUSE' : `${stores.length} KHÔNG GIAN ĐANG MỞ CỬA`}</span>
        </div>
      </section>

      {/* 2. STORES LISTING */}
      <section className="sp-content" id="our-stores">
        <div className="hm-container">
          <div className="mn-collection-head">
            <div>
              <span className="hm-eyebrow">GẶP GỠ AURELIS</span>
              <h2 className="brand-display">Không gian của chúng tôi.</h2>
              <p>
                Chỉ cần bạn chọn nơi dừng bước, mọi sự tận tâm và một tách cà phê tuyệt mĩ nhất đã
                luôn sẵn sàng chờ đợi.
              </p>
            </div>
            <span className="mn-count-badge">{stores.length} ĐỊA ĐIỂM</span>
          </div>

          {loading ? (
            <div className="hm-store-grid">
              {[0, 1].map((x) => (
                <div className="hm-store-skeleton" key={x} />
              ))}
            </div>
          ) : error ? (
            <div className="hm-empty-state">
              <MapPin size={26} />
              <h3>Chưa thể tải danh sách cửa hàng</h3>
              <p>Vui lòng thử lại sau ít phút.</p>
              <button
                type="button"
                className="mn-empty-btn"
                onClick={() => window.location.reload()}
              >
                Tải lại
              </button>
            </div>
          ) : stores.length ? (
            <div className="sp-grid">
              {stores.map((s, i) => (
                <article className={`sp-card${i % 2 === 1 ? ' is-offset' : ''}`} key={s.id}>
                  <div className="sp-card-photo">
                    <img
                      className="sp-store-img"
                      src={assetUrl(s.image) || photos[i % photos.length]}
                      alt={`Không gian ${s.name}`}
                      loading="lazy"
                    />
                    <span className="hm-store-badge">
                      <MapPin size={13} /> AURELIS COFFEE HOUSE
                    </span>
                    <span className="sp-status-pill">{statusLabel(s.status)}</span>
                  </div>

                  <div className="sp-card-body">
                    <span className="hm-eyebrow">ĐIỂM ĐẾN {String(i + 1).padStart(2, '0')}</span>
                    <h3 className="brand-display">{s.name}</h3>
                    <p className="sp-address">
                      <MapPin size={15} />
                      <span>{s.address}</span>
                    </p>

                    <div className="sp-meta-row">
                      <span>
                        <Clock3 size={14} />
                        {String(s.opening_time || '07:00').slice(0, 5)} –{' '}
                        {String(s.closing_time || '22:00').slice(0, 5)} mỗi ngày
                      </span>
                      {s.phone && (
                        <a href={`tel:${s.phone}`}>
                          <Phone size={14} />
                          {s.phone}
                        </a>
                      )}
                    </div>

                    <div className="sp-actions">
                      <Link className="sp-btn-primary" to="/reservation">
                        <Calendar size={14} />
                        <span>Đặt bàn</span>
                      </Link>
                      {s.phone && (
                        <a className="sp-btn-ghost" href={`tel:${s.phone}`}>
                          <Phone size={14} />
                          <span>Gọi quán</span>
                        </a>
                      )}
                      <a
                        className="sp-map-link"
                        href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(s.address || s.name)}`}
                        target="_blank"
                        rel="noreferrer"
                      >
                        <span>Chỉ đường</span>
                        <Navigation size={14} />
                      </a>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="hm-empty-state">
              <Coffee size={26} />
              <h3>Những góc Aurelis sẽ sớm gặp bạn</h3>
              <p>Danh sách cửa hàng hiện chưa có sẵn.</p>
            </div>
          )}
        </div>
      </section>

      {/* 3. RESERVATION CTA BAND */}
      <section className="mn-ritual">
        <div className="hm-container mn-ritual-inner">
          <span className="hm-eyebrow is-light">YOUR TABLE, YOUR MOMENT</span>
          <blockquote className="brand-display">
            Để chúng tôi chuẩn bị <em>một chỗ ngồi dành riêng cho bạn.</em>
          </blockquote>
          <div className="mn-ritual-actions">
            <MagneticButton>
              <Link className="hm-btn hm-btn-light" to="/reservation">
                <span>Đặt bàn ngay</span>
                <ArrowRight size={16} />
              </Link>
            </MagneticButton>
          </div>
        </div>
      </section>
    </div>
  );
}
