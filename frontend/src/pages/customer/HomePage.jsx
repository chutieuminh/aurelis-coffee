import {
  ArrowRight,
  ArrowUpRight,
  Armchair,
  Bean,
  Calendar,
  Clock3,
  Coffee,
  Droplets,
  Flame,
  Hand,
  Hourglass,
  Leaf,
  MapPin,
  Search,
} from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import MagneticButton from '../../components/common/MagneticButton';
import { ensureGsapRegistered, gsap, prefersReducedMotion, ScrollTrigger } from '../../motion/gsapSetup';
import { useSmoothScroll } from '../../motion/SmoothScrollProvider';
import { branchService } from '../../services/branchService';
import { brandingService } from '../../services/brandingService';
import { productService } from '../../services/productService';
import { assetUrl } from '../../utils/assetUrl';
import { categoryLabel, productDescriptionLabel, productLabel } from '../../utils/viLabels';

const fallbackProductImage =
  'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=1000&q=85';
const defaultHeroImage =
  'https://images.unsplash.com/photo-1445116572660-236099ec97a0?auto=format&fit=crop&w=2200&q=90';
const defaultStoryImage =
  'https://images.unsplash.com/photo-1442512595331-e89e73853f31?auto=format&fit=crop&w=1400&q=90';
const defaultCraftImage =
  'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=1400&q=90';
const defaultClosingImage =
  'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=1800&q=85';

const productImage = (path) => assetUrl(path, fallbackProductImage);
const formatPrice = (price) => `${new Intl.NumberFormat('vi-VN').format(Number(price || 0))} ₫`;

const HERO_CHAPTERS = [
  {
    index: '01',
    eyebrow: 'TINH HOA AURELIS',
    title: 'Tuyệt tác từ sự tỉ mỉ',
    detail: 'Ánh nắng dịu, hương rang mộc và nhịp sống chậm rãi buổi sớm.',
  },
  {
    index: '02',
    eyebrow: 'NGHỆ THUẬT CHIẾT XUẤT',
    title: 'Đánh thức từng nốt hương',
    detail: 'Nhiệt độ chuẩn xác 92°C giữ trọn vị ngọt thanh và hậu vị êm.',
  },
  {
    index: '03',
    eyebrow: 'KHÔNG GIAN TĨNH TẠI',
    title: 'Một khoảng lặng cho riêng bạn',
    detail: 'Gỗ trầm, ánh đèn vàng ấm và bản nhạc dịu nhẹ giữa lòng phố.',
  },
];

const MARQUEE_ITEMS = [
  { label: 'SINGLE ORIGIN ARABICA', icon: Bean },
  { label: 'SMALL-BATCH ROAST', icon: Flame },
  { label: 'THE ART OF LINGERING', icon: Hourglass },
  { label: 'SLOW POUR CRAFT', icon: Droplets },
  { label: 'HANDCRAFTED DAILY', icon: Hand },
  { label: 'QUIET SANCTUARY', icon: Armchair },
];

const BRAND_PILLARS = [
  {
    num: '01',
    icon: Coffee,
    title: 'Hạt Cà Phê Thượng Hạng',
    desc: 'Chắt lọc tinh hoa từ những nông trại cao nguyên đạt chuẩn specialty.',
  },
  {
    num: '02',
    icon: Flame,
    title: 'Nghệ Thuật Rang Xay',
    desc: 'Rang mộc theo từng mẻ nhỏ, đánh thức và tôn vinh nốt hương nguyên bản.',
  },
  {
    num: '03',
    icon: Leaf,
    title: 'Chuẩn Mực Tuyệt Đối',
    desc: 'Khắt khe và tinh tế trong từng nguyên liệu sữa, trà và thảo mộc đi kèm.',
  },
  {
    num: '04',
    icon: Clock3,
    title: 'Trải Nghiệm Độc Bản',
    desc: 'Tận hưởng đặc quyền của không gian tĩnh tại và nghệ thuật sống chậm.',
  },
];

const CRAFT_CHAPTERS = [
  {
    step: '01',
    kicker: 'NGUỒN GỐC TUYỂN CHỌN',
    title: 'Từ những triền đồi sương sớm',
    body: 'Từng hạt Arabica chín mọng được thu hái thủ công tại Cầu Đất và các vùng trồng danh tiếng, sơ chế tỉ mỉ để giữ trọn độ ngọt tự nhiên.',
    note: 'Độ cao 1.500m · Thu hái chín 100%',
  },
  {
    step: '02',
    kicker: 'RANG MỘC TỪNG MẺ NHỎ',
    title: 'Kiên nhẫn canh từng nhịp nhiệt',
    body: 'Nghệ nhân rang xay của Aurelis kiểm soát biểu đồ nhiệt theo từng giây, tạo nên sắc nâu hổ phách cân bằng giữa hương caramel, hạt dẻ và hoa quả chín.',
    note: 'Medium Roast · Nghỉ hạt 7 ngày',
  },
  {
    step: '03',
    kicker: 'CHIẾT XUẤT TẬN TÂM',
    title: 'Khoảnh khắc dừng chân trọn vẹn',
    body: 'Dù là ly Espresso đậm sâu hay Cold Brew ủ lạnh 18 giờ, mỗi tách cà phê đều được trao đi bằng sự trân trọng để bạn thả lỏng giữa ngày dài.',
    note: 'Ủ lạnh 18 giờ · Pha mới mỗi tách',
  },
];

const METRICS = [
  { value: 100, suffix: '%', label: 'Hạt Arabica & Specialty tuyển chọn' },
  { value: 18, suffix: 'h', label: 'Thời gian ủ lạnh Cold Brew thủ công' },
  { value: 92, suffix: '°C', label: 'Nhiệt độ chiết xuất chuẩn cân bằng' },
  { value: 15, suffix: 'h', label: 'Mở cửa mỗi ngày từ 07:00 – 22:00' },
];

function getTastingNote(product) {
  const cat = String(product.category_name || '').toLowerCase();
  if (cat.includes('cold') || cat.includes('ủ lạnh')) return 'Thanh mát · Hậu ngọt';
  if (cat.includes('matcha') || cat.includes('trà')) return 'Hương trà dịu · Êm mượt';
  if (cat.includes('bánh') || cat.includes('bakery') || cat.includes('dessert'))
    return 'Nướng tươi mỗi sáng';
  if (cat.includes('signature') || cat.includes('đặc trưng')) return 'Dấu ấn Aurelis';
  return 'Cân bằng · Hương rang mộc';
}

function SectionHeading({ eyebrow, title, description, to, action }) {
  return (
    <div className="hm-section-heading" data-hm-reveal>
      <div>
        <span className="hm-eyebrow">{eyebrow}</span>
        <h2 className="brand-display">{title}</h2>
        {description && <p>{description}</p>}
      </div>
      {to && (
        <Link className="hm-text-link" to={to}>
          <span>{action}</span>
          <ArrowUpRight size={16} />
        </Link>
      )}
    </div>
  );
}

export default function HomePage() {
  const navigate = useNavigate();
  const { scrollTo } = useSmoothScroll();
  const pageRef = useRef(null);

  const [search, setSearch] = useState('');
  const [heroChapter, setHeroChapter] = useState(0);
  const [activeCategory, setActiveCategory] = useState('ALL');
  const [activeCraftStep, setActiveCraftStep] = useState(0);

  const [products, setProducts] = useState([]);
  const [productsLoading, setProductsLoading] = useState(true);
  const [productsError, setProductsError] = useState(false);

  const [branches, setBranches] = useState([]);
  const [branchesLoading, setBranchesLoading] = useState(true);

  const [heroImage, setHeroImage] = useState(defaultHeroImage);
  const [storyImage, setStoryImage] = useState(defaultStoryImage);
  const [craftImage, setCraftImage] = useState(defaultCraftImage);
  const [closingImage, setClosingImage] = useState(defaultClosingImage);

  useEffect(() => {
    let active = true;

    brandingService
      .getHero()
      .then((url) => {
        if (active && url) setHeroImage(url);
      })
      .catch(() => {});

    brandingService
      .getManagedImage('story')
      .then((url) => {
        if (active && url) setStoryImage(url);
      })
      .catch(() => {});

    brandingService
      .getManagedImage('craft')
      .then((url) => {
        if (active && url) setCraftImage(url);
      })
      .catch(() => {});

    brandingService
      .getManagedImage('closing')
      .then((url) => {
        if (active && url) setClosingImage(url);
      })
      .catch(() => {});

    productService
      .list({ limit: 8, featured: true })
      .then((response) => {
        if (!active) return;
        const list = response.data || [];
        if (list.length >= 4) {
          setProducts(list);
          setProductsLoading(false);
          return;
        }
        productService
          .list({ limit: 8 })
          .then((fallbackRes) => {
            if (active) setProducts(fallbackRes.data || list);
          })
          .catch(() => {
            if (active) setProducts(list);
          })
          .finally(() => {
            if (active) setProductsLoading(false);
          });
      })
      .catch(() => {
        if (active) {
          setProductsError(true);
          setProductsLoading(false);
        }
      });

    branchService
      .list()
      .then((response) => {
        if (active) {
          setBranches((response || []).filter((branch) => branch.status === 'ACTIVE').slice(0, 2));
        }
      })
      .catch(() => {})
      .finally(() => {
        if (active) setBranchesLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  // Auto-cycle hero chapter every 6s
  useEffect(() => {
    const timer = window.setInterval(() => {
      setHeroChapter((prev) => (prev + 1) % HERO_CHAPTERS.length);
    }, 6000);
    return () => window.clearInterval(timer);
  }, []);

  const categories = useMemo(() => {
    const unique = [];
    const seen = new Set();
    products.forEach((p) => {
      if (p.category_name && !seen.has(p.category_name)) {
        seen.add(p.category_name);
        unique.push(p.category_name);
      }
    });
    return unique.slice(0, 4);
  }, [products]);

  const visibleProducts = useMemo(() => {
    const filtered =
      activeCategory === 'ALL'
        ? products
        : products.filter((p) => p.category_name === activeCategory);
    return filtered.slice(0, 4);
  }, [products, activeCategory]);

  // Main GSAP Choreography
  useEffect(() => {
    const root = pageRef.current;
    if (!root || prefersReducedMotion()) return undefined;

    ensureGsapRegistered();

    const ctx = gsap.context(() => {
      // 1. Hero opening timeline
      const heroTl = gsap.timeline({ delay: 0.12 });
      heroTl
        .fromTo(
          '.hm-hero-bg-img',
          { scale: 1.14 },
          { scale: 1.04, duration: 1.65, ease: 'power2.out' },
        )
        .fromTo(
          '.hm-hero-eyebrow',
          { y: 18, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.7 },
          '-=1.25',
        )
        .fromTo(
          '.hm-hero-line-inner',
          { yPercent: 112, opacity: 0 },
          { yPercent: 0, opacity: 1, duration: 0.95, stagger: 0.13, ease: 'power4.out' },
          '-=1.1',
        )
        .fromTo(
          '.hm-hero-sub, .hm-hero-search, .hm-hero-actions',
          { y: 22, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.75, stagger: 0.1 },
          '-=0.65',
        )
        .fromTo(
          '.hm-hero-switcher, .hm-scroll-cue',
          { y: 18, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.7, stagger: 0.08 },
          '-=0.55',
        );

      // Hero parallax on scroll
      gsap.to('.hm-hero-bg-img', {
        yPercent: 14,
        scale: 1.12,
        ease: 'none',
        scrollTrigger: {
          trigger: '.hm-hero',
          start: 'top top',
          end: 'bottom top',
          scrub: true,
        },
      });

      gsap.to('.hm-hero-content', {
        y: -42,
        opacity: 0.25,
        ease: 'none',
        scrollTrigger: {
          trigger: '.hm-hero',
          start: 'top top',
          end: 'bottom top',
          scrub: true,
        },
      });

      // 2. Pillars stagger
      gsap.from('.hm-pillar-card', {
        y: 32,
        opacity: 0,
        duration: 0.8,
        stagger: 0.1,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: '.hm-pillars-grid',
          start: 'top 84%',
          once: true,
        },
      });

      // Generic section heading reveals
      gsap.utils.toArray('[data-hm-reveal]').forEach((el) => {
        gsap.from(el, {
          y: 30,
          opacity: 0,
          duration: 0.85,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: el,
            start: 'top 86%',
            once: true,
          },
        });
      });

      // 4. The Craft — Rotating circular stamp + active chapter tracking
      gsap.to('.hm-craft-seal', {
        rotation: 120,
        ease: 'none',
        scrollTrigger: {
          trigger: '.hm-craft',
          start: 'top bottom',
          end: 'bottom top',
          scrub: 0.6,
        },
      });

      gsap.utils.toArray('.hm-craft-chapter').forEach((chapterEl, idx) => {
        ScrollTrigger.create({
          trigger: chapterEl,
          start: 'top 58%',
          end: 'bottom 42%',
          onEnter: () => setActiveCraftStep(idx),
          onEnterBack: () => setActiveCraftStep(idx),
        });
      });

      // 5. Metrics counter band
      gsap.utils.toArray('.hm-metric-num').forEach((numEl) => {
        const target = Number(numEl.getAttribute('data-target') || 0);
        const suffix = numEl.getAttribute('data-suffix') || '';
        const counter = { val: 0 };

        gsap.to(counter, {
          val: target,
          duration: 1.4,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: '.hm-metrics',
            start: 'top 82%',
            once: true,
          },
          onUpdate: () => {
            numEl.textContent = `${Math.round(counter.val)}${suffix}`;
          },
        });
      });

      // 6. Store image parallax
      gsap.utils.toArray('.hm-store-img').forEach((imgEl) => {
        gsap.fromTo(
          imgEl,
          { yPercent: -7, scale: 1.1 },
          {
            yPercent: 7,
            scale: 1.1,
            ease: 'none',
            scrollTrigger: {
              trigger: imgEl.closest('.hm-store-card'),
              start: 'top bottom',
              end: 'bottom top',
              scrub: true,
            },
          },
        );
      });

      // 7. Closing expanding curtain
      gsap.fromTo(
        '.hm-closing-frame',
        { scale: 0.92, borderRadius: '28px' },
        {
          scale: 1,
          borderRadius: '0px',
          ease: 'none',
          scrollTrigger: {
            trigger: '.hm-closing',
            start: 'top 90%',
            end: 'top 20%',
            scrub: 0.5,
          },
        },
      );
    }, root);

    return () => ctx.revert();
  }, [branches.length]);

  // Animate product cards when list or filter changes
  useEffect(() => {
    if (productsLoading || !visibleProducts.length || prefersReducedMotion()) return undefined;
    ensureGsapRegistered();

    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.hm-product-card',
        { y: 28, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.65,
          stagger: 0.08,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
        },
      );
    }, pageRef);

    return () => ctx.revert();
  }, [productsLoading, activeCategory, visibleProducts.length]);

  const searchMenu = (event) => {
    event.preventDefault();
    const query = search.trim();
    navigate(query ? `/menu?q=${encodeURIComponent(query)}` : '/menu');
  };

  const currentChapter = HERO_CHAPTERS[heroChapter];
  const craftVisuals = [storyImage, craftImage, heroImage];

  return (
    <div ref={pageRef} className="hm-page">
      {/* 1. HERO STAGE */}
      <section className="hm-hero">
        <div className="hm-hero-bg">
          <img
            className="hm-hero-bg-img"
            src={heroImage}
            alt="Ánh nắng dịu trong không gian cà phê Aurelis"
            fetchPriority="high"
          />
          <div className="hm-hero-overlay" />
          <div className="hm-hero-glow" />
          <div className="hm-hero-grain" />
        </div>

        <div className="hm-hero-content">
          <div className="hm-hero-copy">
            <div className="hm-hero-eyebrow">
              <span className="hm-eyebrow-rule" />
              <span>HƯƠNG VỊ CỦA SỰ TINH TẾ · EST. AURELIS</span>
            </div>

            <h1 className="brand-display hm-hero-title">
              <span className="hm-hero-line">
                <span className="hm-hero-line-inner">Lắng đọng thời gian</span>
              </span>
              <span className="hm-hero-line">
                <span className="hm-hero-line-inner">
                  <em>Trọn vẹn dư vị.</em>
                </span>
              </span>
            </h1>

            <p className="hm-hero-sub">
              Chắt lọc tinh hoa từ những hạt cà phê hảo hạng, mỗi tách pha đều là một tác phẩm nghệ
              thuật — mang đến cho bạn khoảng không gian tĩnh tại giữa nhịp sống hối hả.
            </p>

            <form className="hm-hero-search" onSubmit={searchMenu} role="search">
              <Search size={17} aria-hidden="true" />
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Hôm nay bạn muốn tìm hương vị nào?"
                aria-label="Tìm món trong thực đơn"
              />
              <button type="submit" aria-label="Tìm trong thực đơn">
                <span>Tìm</span>
                <ArrowRight size={15} />
              </button>
            </form>

            <div className="hm-hero-actions">
              <MagneticButton>
                <Link to="/menu" className="hm-btn hm-btn-light">
                  <span>Khám phá thực đơn</span>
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

          {/* Interactive 01 / 03 Story Switcher */}
          <aside className="hm-hero-switcher" aria-label="Khoảnh khắc Aurelis">
            <div className="hm-switcher-head">
              <span className="hm-switcher-mark">
                <Coffee size={18} />
              </span>
              <div className="hm-switcher-meta">
                <span>{currentChapter.eyebrow}</span>
                <strong>{currentChapter.title}</strong>
              </div>
              <span className="hm-switcher-count">
                {currentChapter.index} / 0{HERO_CHAPTERS.length}
              </span>
            </div>
            <p className="hm-switcher-detail">{currentChapter.detail}</p>
            <div className="hm-switcher-dots" role="tablist">
              {HERO_CHAPTERS.map((chap, idx) => (
                <button
                  key={chap.index}
                  type="button"
                  role="tab"
                  aria-selected={idx === heroChapter}
                  aria-label={`Xem khoảnh khắc ${chap.index}`}
                  className={`hm-switcher-dot${idx === heroChapter ? ' is-active' : ''}`}
                  onClick={() => setHeroChapter(idx)}
                >
                  <span className="hm-switcher-dot-fill" />
                </button>
              ))}
            </div>
          </aside>
        </div>

        <button
          type="button"
          className="hm-scroll-cue"
          onClick={() => scrollTo('#aurelis-selection', { offset: -72 })}
        >
          <span className="hm-scroll-line" />
          <span>CUỘN ĐỂ KHÁM PHÁ</span>
        </button>
      </section>

      {/* 2. EDITORIAL INFINITE MARQUEE + 4 BRAND PILLARS */}
      <section className="hm-marquee-section" aria-label="Tinh thần Aurelis">
        <div className="hm-marquee" aria-hidden="true">
          <div className="hm-marquee-track">
            {[...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map(({ label, icon: Icon }, idx) => (
              <span className="hm-marquee-item" key={idx}>
                <Icon size={12} />
                <em>{label}</em>
              </span>
            ))}
          </div>
        </div>

        <div className="hm-container">
          <div className="hm-pillars-grid">
            {BRAND_PILLARS.map((pillar) => {
              const Icon = pillar.icon;
              return (
                <article className="hm-pillar-card" key={pillar.num}>
                  <div className="hm-pillar-top">
                    <span className="hm-pillar-icon">
                      <Icon size={18} />
                    </span>
                    <span className="hm-pillar-num">{pillar.num}</span>
                  </div>
                  <h3>{pillar.title}</h3>
                  <p>{pillar.desc}</p>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* 3. AURELIS SELECTION — INTERACTIVE SHOWCASE */}
      <section className="hm-selection" id="aurelis-selection">
        <div className="hm-container">
          <SectionHeading
            eyebrow="AURELIS SELECTION · TUYỂN CHỌN HÔM NAY"
            title="Những điều đáng để nhấp môi."
            description="Mỗi thức uống được hoàn thiện từ nguyên liệu chọn lọc, cân bằng giữa hương rang mộc và hậu vị thanh tao."
            to="/menu"
            action="Xem toàn bộ thực đơn"
          />

          {categories.length > 1 && (
            <div className="hm-filter-bar" role="tablist" aria-label="Lọc nhanh theo danh mục">
              <button
                type="button"
                role="tab"
                aria-selected={activeCategory === 'ALL'}
                className={`hm-filter-pill${activeCategory === 'ALL' ? ' is-active' : ''}`}
                onClick={() => setActiveCategory('ALL')}
              >
                Tất cả tuyển chọn
              </button>
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  role="tab"
                  aria-selected={activeCategory === cat}
                  className={`hm-filter-pill${activeCategory === cat ? ' is-active' : ''}`}
                  onClick={() => setActiveCategory(cat)}
                >
                  {categoryLabel(cat)}
                </button>
              ))}
            </div>
          )}

          {productsLoading ? (
            <div className="hm-product-grid" aria-label="Đang tải món nổi bật">
              {[0, 1, 2, 3].map((item) => (
                <div className="hm-product-skeleton" key={item}>
                  <div className="hm-skel-img" />
                  <span className="hm-skel-line" />
                  <span className="hm-skel-line is-short" />
                </div>
              ))}
            </div>
          ) : productsError ? (
            <div className="hm-empty-state">
              <Coffee size={24} />
              <p>Chưa thể tải thực đơn ngay lúc này.</p>
              <Link to="/menu">
                Mở thực đơn <ArrowRight size={15} />
              </Link>
            </div>
          ) : visibleProducts.length ? (
            <div className="hm-product-grid">
              {visibleProducts.map((product, index) => (
                <Link className="hm-product-card" to={`/menu/${product.id}`} key={product.id}>
                  <div className="hm-product-photo">
                    <img
                      src={productImage(product.image)}
                      alt={productLabel(product.name)}
                      loading="lazy"
                    />
                    <span className="hm-product-index">0{index + 1}</span>
                    <span className="hm-product-note">{getTastingNote(product)}</span>
                    <span className="hm-product-cta">
                      <span>Chi tiết</span>
                      <ArrowUpRight size={15} />
                    </span>
                  </div>
                  <div className="hm-product-info">
                    <span className="hm-product-category">
                      {categoryLabel(product.category_name)}
                    </span>
                    <div className="hm-product-title-row">
                      <h3 className="brand-display">{productLabel(product.name)}</h3>
                      <span className="hm-product-price">{formatPrice(product.base_price)}</span>
                    </div>
                    <p>{productDescriptionLabel(product.description, product.name)}</p>
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <div className="hm-empty-state">
              <Coffee size={24} />
              <p>Thực đơn đặc trưng đang được chuẩn bị.</p>
              <Link to="/menu">
                Khám phá thực đơn <ArrowRight size={15} />
              </Link>
            </div>
          )}
        </div>
      </section>

      {/* 4. THE CRAFT — PINNED SCROLL STORYTELLING */}
      <section className="hm-craft">
        <div className="hm-container hm-craft-grid">
          <div className="hm-craft-sticky">
            <div className="hm-craft-visual-wrap">
              {craftVisuals.map((src, idx) => (
                <img
                  key={idx}
                  src={src}
                  alt={`Nghệ thuật cà phê Aurelis — bước ${idx + 1}`}
                  loading="lazy"
                  className={`hm-craft-img${activeCraftStep === idx ? ' is-active' : ''}`}
                />
              ))}
              <div className="hm-craft-visual-shade" />
              <div className="hm-craft-step-badge">
                <span>QUY TRÌNH AURELIS</span>
                <strong>0{activeCraftStep + 1} / 03</strong>
              </div>
              <div className="hm-craft-seal" aria-hidden="true">
                <svg viewBox="0 0 120 120" width="112" height="112">
                  <defs>
                    <path
                      id="aurelisSealPath"
                      d="M 60, 60 m -44, 0 a 44,44 0 1,1 88,0 a 44,44 0 1,1 -88,0"
                    />
                  </defs>
                  <text fill="#F4EFE7" fontSize="9.2" letterSpacing="3.4">
                    <textPath href="#aurelisSealPath">
                      GOOD COFFEE TAKES TIME · EST. AURELIS ·
                    </textPath>
                  </text>
                </svg>
                <Coffee size={18} className="hm-craft-seal-icon" />
              </div>
            </div>
          </div>

          <div className="hm-craft-story">
            <div className="hm-craft-intro" data-hm-reveal>
              <span className="hm-eyebrow">CÂU CHUYỆN AURELIS</span>
              <h2 className="brand-display">
                Không cần vội.
                <br />
                <em>Hương vị cần thời gian.</em>
              </h2>
              <p>
                Chúng tôi tin một tách cà phê ngon bắt đầu từ sự tôn trọng dành cho từng hạt — chọn
                có chủ đích, rang vừa đủ và pha chế bằng đôi tay kiên nhẫn.
              </p>
            </div>

            <div className="hm-craft-chapters">
              {CRAFT_CHAPTERS.map((chapter, idx) => (
                <article
                  key={chapter.step}
                  className={`hm-craft-chapter${activeCraftStep === idx ? ' is-active' : ''}`}
                  onMouseEnter={() => setActiveCraftStep(idx)}
                >
                  <div className="hm-chapter-index">{chapter.step}</div>
                  <div className="hm-chapter-body">
                    <span className="hm-chapter-kicker">{chapter.kicker}</span>
                    <h3 className="brand-display">{chapter.title}</h3>
                    <p>{chapter.body}</p>
                    <span className="hm-chapter-note">{chapter.note}</span>
                  </div>
                </article>
              ))}
            </div>

            <div className="hm-craft-footer" data-hm-reveal>
              <Link className="hm-story-link" to="/story">
                <span>Tìm hiểu trọn vẹn câu chuyện Aurelis</span>
                <ArrowRight size={16} />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 5. AMBIENT PHILOSOPHY & METRICS BAND */}
      <section className="hm-metrics" aria-label="Dấu ấn chất lượng Aurelis">
        <div className="hm-container">
          <div className="hm-metrics-quote" data-hm-reveal>
            <span className="hm-eyebrow is-light">THE ART OF LINGERING</span>
            <blockquote className="brand-display">
              “Điều đọng lại sau một tách cà phê không chỉ là hương vị — mà là{' '}
              <em>khoảnh khắc bạn thật sự thuộc về hiện tại.</em>”
            </blockquote>
          </div>

          <div className="hm-metrics-grid">
            {METRICS.map((metric, idx) => (
              <div className="hm-metric-item" key={idx}>
                <strong
                  className="brand-display hm-metric-num"
                  data-target={metric.value}
                  data-suffix={metric.suffix}
                >
                  {metric.value}
                  {metric.suffix}
                </strong>
                <span>{metric.label}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 6. SIGNATURE SPACES — ASYMMETRIC PARALLAX GRID */}
      <section className="hm-stores">
        <div className="hm-container">
          <SectionHeading
            eyebrow="YOUR NEIGHBOURHOOD COFFEE HOUSE"
            title="Một góc quen đang chờ bạn."
            description="Ghé thăm không gian Aurelis gần bạn — nơi ánh sáng, hương gỗ và tiếng máy pha hòa làm một nhịp thở êm dịu."
            to="/stores"
            action="Tất cả cửa hàng"
          />

          {branchesLoading ? (
            <div className="hm-store-grid">
              <div className="hm-store-skeleton" />
              <div className="hm-store-skeleton" />
            </div>
          ) : branches.length ? (
            <div className="hm-store-grid">
              {branches.map((branch, index) => (
                <article
                  className={`hm-store-card${index % 2 === 1 ? ' is-offset' : ''}`}
                  key={branch.id}
                >
                  <div className="hm-store-photo">
                    <img
                      className="hm-store-img"
                      src={
                        branch.image
                          ? productImage(branch.image)
                          : index
                            ? 'https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?auto=format&fit=crop&w=1000&q=85'
                            : 'https://images.unsplash.com/photo-1554118811-1e0d58224f24?auto=format&fit=crop&w=1000&q=85'
                      }
                      alt={`Không gian ${branch.name}`}
                      loading="lazy"
                    />
                    <span className="hm-store-badge">
                      <MapPin size={13} /> AURELIS COFFEE HOUSE
                    </span>
                  </div>

                  <div className="hm-store-body">
                    <div className="hm-store-head">
                      <div>
                        <h3 className="brand-display">{branch.name}</h3>
                        <p>{branch.address}</p>
                      </div>
                      <Link
                        className="hm-store-circle-btn"
                        to="/stores"
                        aria-label={`Xem cửa hàng ${branch.name}`}
                      >
                        <ArrowUpRight size={18} />
                      </Link>
                    </div>

                    <div className="hm-store-meta">
                      <span>
                        <Clock3 size={14} /> Mỗi ngày · 07:00 – 22:00
                      </span>
                      <div className="hm-store-links">
                        {branch.phone && (
                          <a href={`tel:${branch.phone}`} className="hm-store-phone">
                            {branch.phone}
                          </a>
                        )}
                        <Link to="/reservation" className="hm-store-reserve">
                          Đặt bàn <ArrowRight size={13} />
                        </Link>
                      </div>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="hm-empty-state">
              <MapPin size={20} />
              <p>Khám phá các không gian Aurelis trên toàn thành phố.</p>
              <Link to="/stores">
                Tìm cửa hàng gần bạn <ArrowRight size={15} />
              </Link>
            </div>
          )}
        </div>
      </section>

      {/* 7. CLOSING INVITATION — EXPANDING CURTAIN */}
      <section className="hm-closing">
        <div className="hm-closing-frame">
          <div
            className="hm-closing-bg"
            style={{ backgroundImage: `url("${closingImage}")` }}
            aria-hidden="true"
          />
          <div className="hm-closing-shade" aria-hidden="true" />
          <div className="hm-closing-content" data-hm-reveal>
            <span className="hm-eyebrow is-light">A LITTLE MOMENT, JUST FOR YOU</span>
            <h2 className="brand-display">
              Hôm nay, bạn muốn
              <br />
              <em>thưởng thức điều gì?</em>
            </h2>
            <p>
              Chọn một hương vị mới để khơi mở cảm hứng. Hoặc trở về với tách cà phê quen thuộc
              những chiều bình yên.
            </p>
            <div className="hm-closing-actions">
              <MagneticButton>
                <Link to="/menu" className="hm-btn hm-btn-light">
                  <span>Đến với thực đơn</span>
                  <ArrowRight size={16} />
                </Link>
              </MagneticButton>
              <MagneticButton>
                <Link to="/reservation" className="hm-btn hm-btn-outline">
                  <Calendar size={15} />
                  <span>Giữ một góc bàn</span>
                </Link>
              </MagneticButton>
            </div>
          </div>
          <span className="hm-closing-wordmark" aria-hidden="true">
            AURELIS · SLOW COFFEE
          </span>
        </div>
      </section>
    </div>
  );
}
