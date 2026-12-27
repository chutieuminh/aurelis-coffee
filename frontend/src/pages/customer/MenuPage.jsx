import {
  ArrowRight,
  ArrowUpRight,
  Award,
  Bean,
  Calendar,
  Clock3,
  Coffee,
  Croissant,
  Hand,
  Heart,
  Leaf,
  Minus,
  Plus,
  Search,
  ShoppingBag,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import { message } from 'antd';
import { createPortal } from 'react-dom';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import api from '../../api/axiosClient';
import MagneticButton from '../../components/common/MagneticButton';
import { useCart } from '../../context/CartContext';
import { ensureGsapRegistered, gsap, prefersReducedMotion } from '../../motion/gsapSetup';
import { useSmoothScroll } from '../../motion/SmoothScrollProvider';
import { brandingService } from '../../services/brandingService';
import { productService } from '../../services/productService';
import { assetUrl } from '../../utils/assetUrl';
import { categoryLabel, productDescriptionLabel, productLabel } from '../../utils/viLabels';

const fallbackProductImage =
  'https://images.unsplash.com/photo-1511081692775-05d0f180a065?auto=format&fit=crop&w=900&q=85';
const defaultMenuHero =
  'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=2000&q=90';

const asset = (path) => assetUrl(path, fallbackProductImage);
const formatPrice = (value) => `${new Intl.NumberFormat('vi-VN').format(Number(value || 0))} ₫`;

const readFavorites = () => {
  try {
    return JSON.parse(localStorage.getItem('aurelis-menu-favorites') || '[]').map(String);
  } catch {
    return [];
  }
};

function getTastingNote(product) {
  const cat = String(product.category_name || '').toLowerCase();
  if (cat.includes('cold') || cat.includes('ủ lạnh')) return 'Ủ lạnh 18h · Hậu ngọt';
  if (cat.includes('matcha') || cat.includes('trà')) return 'Hương trà dịu · Êm mượt';
  if (cat.includes('bánh') || cat.includes('bakery') || cat.includes('dessert'))
    return 'Nướng tươi mỗi sáng';
  if (cat.includes('signature') || cat.includes('đặc trưng')) return 'Dấu ấn Aurelis';
  return 'Cân bằng · Rang mộc';
}

const MARQUEE_TAGS = [
  { label: 'SIGNATURE COMPOSITIONS', icon: Award },
  { label: 'SINGLE ORIGIN ESPRESSO', icon: Bean },
  { label: '18H COLD BREW', icon: Clock3 },
  { label: 'CEREMONIAL MATCHA', icon: Leaf },
  { label: 'ARTISAN BAKERY', icon: Croissant },
  { label: 'CRAFTED TO ORDER', icon: Hand },
];

export default function MenuPage() {
  const cart = useCart();
  const { scrollTo } = useSmoothScroll();
  const pageRef = useRef(null);
  const dialogRef = useRef(null);

  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [allCategoryCounts, setAllCategoryCounts] = useState({});
  const [cats, setCats] = useState([]);
  const [search, setSearch] = useState(searchParams.get('q') || '');
  const [category, setCategory] = useState(searchParams.get('category') || '');
  const [sort, setSort] = useState('recommended');
  const [favorites, setFavorites] = useState(readFavorites);
  const favoritesOnly = searchParams.get('favorites') === '1';

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [reload, setReload] = useState(0);
  const [heroImage, setHeroImage] = useState(defaultMenuHero);

  const [quickAdd, setQuickAdd] = useState(null);
  const [quickSize, setQuickSize] = useState('');
  const [quickAddons, setQuickAddons] = useState([]);
  const [quickQuantity, setQuickQuantity] = useState(1);
  const [quickLoading, setQuickLoading] = useState(false);

  useEffect(() => {
    api
      .get('/categories')
      .then((r) => setCats(r.data.data || []))
      .catch(() => setCats([]));
  }, []);

  useEffect(() => {
    brandingService
      .getManagedImage('menuHero')
      .then((url) => {
        if (url) setHeroImage(url);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      setLoading(true);
      setError(false);
      setSearchParams(
        (current) => {
          const next = new URLSearchParams(current);
          search.trim() ? next.set('q', search.trim()) : next.delete('q');
          category ? next.set('category', category) : next.delete('category');
          return next;
        },
        { replace: true },
      );
      productService
        .list({ search, category: category || undefined, limit: 48 })
        .then((r) => {
          const rows = r.data || [];
          setProducts(rows);
          if (!category && !search.trim()) {
            const counts = rows.reduce((acc, item) => {
              const cid = String(item.category_id || '');
              acc[cid] = (acc[cid] || 0) + 1;
              return acc;
            }, {});
            setAllCategoryCounts(counts);
          }
        })
        .catch(() => {
          setProducts([]);
          setError(true);
        })
        .finally(() => setLoading(false));
    }, 220);
    return () => clearTimeout(timer);
  }, [search, category, reload, setSearchParams]);

  useEffect(() => {
    localStorage.setItem('aurelis-menu-favorites', JSON.stringify(favorites));
  }, [favorites]);

  const visibleProducts = useMemo(
    () =>
      [...products]
        .filter((product) => !favoritesOnly || favorites.includes(String(product.id)))
        .sort((a, b) => {
          if (sort === 'price-asc') return Number(a.base_price) - Number(b.base_price);
          if (sort === 'price-desc') return Number(b.base_price) - Number(a.base_price);
          if (sort === 'name')
            return productLabel(a.name).localeCompare(productLabel(b.name), 'vi');
          return 0;
        }),
    [products, sort, favoritesOnly, favorites],
  );

  const categoryCounts = useMemo(() => {
    if (Object.keys(allCategoryCounts).length > 0 && !search.trim()) {
      return allCategoryCounts;
    }
    return products.reduce((counts, product) => {
      const id = String(product.category_id || '');
      counts[id] = (counts[id] || 0) + 1;
      return counts;
    }, {});
  }, [allCategoryCounts, products, search]);

  // Hero & Scroll Choreography
  useEffect(() => {
    const root = pageRef.current;
    if (!root || prefersReducedMotion()) return undefined;

    ensureGsapRegistered();
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ delay: 0.08 });
      tl.fromTo(
        '.mn-hero-bg-img',
        { scale: 1.14 },
        { scale: 1.04, duration: 1.45, ease: 'power2.out' },
      )
        .fromTo(
          '.mn-hero-eyebrow',
          { y: 16, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.65 },
          '-=1.15',
        )
        .fromTo(
          '.mn-hero-line-inner',
          { yPercent: 112, opacity: 0 },
          { yPercent: 0, opacity: 1, duration: 0.9, stagger: 0.12, ease: 'power4.out' },
          '-=0.95',
        )
        .fromTo(
          '.mn-hero-sub, .mn-hero-controls, .mn-hero-stat-card',
          { y: 22, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.72, stagger: 0.09 },
          '-=0.6',
        );

      gsap.to('.mn-hero-bg-img', {
        yPercent: 14,
        scale: 1.12,
        ease: 'none',
        scrollTrigger: {
          trigger: '.mn-hero',
          start: 'top top',
          end: 'bottom top',
          scrub: true,
        },
      });

      gsap.from('.mn-ritual-inner', {
        y: 34,
        opacity: 0,
        duration: 0.9,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: '.mn-ritual',
          start: 'top 84%',
          once: true,
        },
      });
    }, root);

    return () => ctx.revert();
  }, []);

  // Stagger product cards on filter/sort/load change
  useEffect(() => {
    if (loading || !visibleProducts.length || prefersReducedMotion()) return undefined;
    ensureGsapRegistered();

    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.mn-card',
        { y: 26, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.6,
          stagger: { each: 0.05, from: 'start' },
          ease: 'power3.out',
          clearProps: 'transform,opacity',
        },
      );
    }, pageRef);

    return () => ctx.revert();
  }, [loading, category, sort, favoritesOnly, visibleProducts.length]);

  // Animate Quick-Add Modal on open
  useEffect(() => {
    if (!quickAdd || !dialogRef.current || prefersReducedMotion()) return undefined;
    ensureGsapRegistered();

    const ctx = gsap.context(() => {
      gsap.fromTo(
        dialogRef.current,
        { y: 28, scale: 0.96, opacity: 0 },
        { y: 0, scale: 1, opacity: 1, duration: 0.36, ease: 'power3.out' },
      );
    });
    return () => ctx.revert();
  }, [quickAdd]);

  const toggleFavorite = (id) =>
    setFavorites((current) =>
      current.includes(String(id))
        ? current.filter((item) => item !== String(id))
        : [...current, String(id)],
    );

  const clearFilters = () => {
    setSearch('');
    setCategory('');
    setSort('recommended');
    setSearchParams(
      (current) => {
        const next = new URLSearchParams(current);
        next.delete('favorites');
        return next;
      },
      { replace: true },
    );
  };

  const toggleFavoritesOnly = () =>
    setSearchParams(
      (current) => {
        const next = new URLSearchParams(current);
        next.get('favorites') === '1' ? next.delete('favorites') : next.set('favorites', '1');
        return next;
      },
      { replace: true },
    );

  const openQuickAdd = async (product) => {
    setQuickAdd(product);
    setQuickLoading(true);
    setQuickSize('');
    setQuickAddons([]);
    setQuickQuantity(1);
    try {
      const detail = await productService.detail(product.id);
      setQuickAdd((current) => (current?.id === product.id ? { ...product, ...detail } : current));
      setQuickSize(detail.sizes?.[0] ? String(detail.sizes[0].id) : '');
    } catch {
      message.error('Chưa tải được các lựa chọn món. Vui lòng thử lại.');
      setQuickAdd(null);
    } finally {
      setQuickLoading(false);
    }
  };

  const quickSelectedSize = quickAdd?.sizes?.find((size) => String(size.id) === quickSize);
  const quickSelectedAddons = (quickAdd?.addons || []).filter((addon) =>
    quickAddons.includes(String(addon.id)),
  );
  const quickUnitPrice =
    Number(quickAdd?.base_price || 0) +
    Number(quickSelectedSize?.extra_price || 0) +
    quickSelectedAddons.reduce((sum, addon) => sum + Number(addon.price || 0), 0);

  const confirmQuickAdd = () => {
    if (!quickAdd) return;
    cart.add(
      {
        id: quickAdd.id,
        name: productLabel(quickAdd.name),
        image: quickAdd.image,
        price: quickUnitPrice,
        sizeId: quickSelectedSize?.id || null,
        sizeName: quickSelectedSize?.size_name || '',
        addonIds: quickSelectedAddons.map((addon) => addon.id),
        addonNames: quickSelectedAddons.map((addon) => addon.name),
      },
      quickQuantity,
    );
    message.success(`${productLabel(quickAdd.name)} đã được thêm vào giỏ`);
    setQuickAdd(null);
  };

  const handleHeroSearchSubmit = (e) => {
    e.preventDefault();
    scrollTo('#menu-collection', { offset: -74 });
  };

  return (
    <div ref={pageRef} className="mn-page">
      {/* 1. EDITORIAL HERO STAGE */}
      <section className="mn-hero">
        <div className="mn-hero-bg">
          <img
            className="mn-hero-bg-img"
            src={heroImage}
            alt="Bộ sưu tập thức uống Aurelis Coffee"
            fetchPriority="high"
          />
          <div className="mn-hero-overlay" />
          <div className="mn-hero-glow" />
          <div className="hm-hero-grain" />
        </div>

        <div className="mn-hero-content">
          <div className="mn-hero-copy">
            <div className="mn-hero-eyebrow">
              <span className="hm-eyebrow-rule" />
              <span>AURELIS · BỘ SƯU TẬP TINH HOA</span>
            </div>

            <h1 className="brand-display mn-hero-title">
              <span className="hm-hero-line">
                <span className="mn-hero-line-inner">Dư vị tinh tế</span>
              </span>
              <span className="hm-hero-line">
                <span className="mn-hero-line-inner">
                  <em>Đặc quyền êm đềm.</em>
                </span>
              </span>
            </h1>

            <p className="mn-hero-sub">
              Chắt lọc từ những vùng trồng danh tiếng, mỗi tuyệt tác tại Aurelis là kết tinh của
              nghệ thuật chế tác và sự kiên nhẫn tuyệt đối — dành riêng cho nhịp sống chậm của bạn.
            </p>

            <div className="mn-hero-controls">
              <form className="hm-hero-search mn-hero-search" onSubmit={handleHeroSearchSubmit}>
                <Search size={17} aria-hidden="true" />
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Tìm cà phê, matcha, cold brew hoặc bánh tươi..."
                  aria-label="Tìm thức uống trong thực đơn"
                />
                {search && (
                  <button
                    type="button"
                    className="mn-search-clear"
                    onClick={() => setSearch('')}
                    aria-label="Xóa từ khóa"
                  >
                    <X size={15} />
                  </button>
                )}
                <button type="submit">
                  <span>Xem món</span>
                  <ArrowRight size={15} />
                </button>
              </form>

              <MagneticButton>
                <button
                  type="button"
                  className="hm-btn hm-btn-outline"
                  onClick={() => scrollTo('#menu-collection', { offset: -74 })}
                >
                  <span>Khám phá bộ sưu tập</span>
                  <ArrowRight size={15} />
                </button>
              </MagneticButton>
            </div>
          </div>

          <aside className="mn-hero-stat-card" aria-label="Tổng quan thực đơn">
            <span className="mn-stat-kicker">CURATED MENU</span>
            <div className="mn-stat-grid">
              <div>
                <strong className="brand-display">{loading ? '—' : visibleProducts.length}</strong>
                <span>Thức uống tuyển chọn</span>
              </div>
              <div>
                <strong className="brand-display">{cats.length || '—'}</strong>
                <span>Dòng hương vị</span>
              </div>
              <div>
                <strong className="brand-display">{favorites.length}</strong>
                <span>Món bạn đã lưu</span>
              </div>
            </div>
            <p className="mn-stat-note">
              Lựa chọn tinh túy nhất · Chiết xuất mới cho từng tách pha.
            </p>
          </aside>
        </div>
      </section>

      {/* 2. EDITORIAL MARQUEE STRIP */}
      <div className="hm-marquee" aria-hidden="true">
        <div className="hm-marquee-track">
          {[...MARQUEE_TAGS, ...MARQUEE_TAGS].map(({ label, icon: Icon }, idx) => (
            <span className="hm-marquee-item" key={idx}>
              <Icon size={12} />
              <em>{label}</em>
            </span>
          ))}
        </div>
      </div>

      {/* 3. MENU COLLECTION & STICKY FILTER BAR */}
      <section className="mn-collection" id="menu-collection">
        <div className="hm-container">
          <div className="mn-collection-head">
            <div>
              <span className="hm-eyebrow">
                {favoritesOnly ? 'BỘ SƯU TẬP CỦA BẠN' : 'DƯ VỊ CỦA THỜI GIAN'}
              </span>
              <h2 className="brand-display">{favoritesOnly ? 'Món yêu thích' : 'Thực đơn Aurelis'}</h2>
              <p>
                {favoritesOnly
                  ? 'Những thức uống bạn đã lưu để thưởng thức bất cứ lúc nào.'
                  : 'Từng thức uống là một dải hương được chắt chiu, dịu dàng đi cùng bạn từ nắng sớm đến chiều muộn.'}
              </p>
            </div>
            <div className="mn-head-meta">
              <span className="mn-count-badge">
                {loading
                  ? 'ĐANG CHUẨN BỊ...'
                  : `${visibleProducts.length} MÓN · ${favorites.length} ĐÃ LƯU`}
              </span>
            </div>
          </div>

          {/* Sticky Editorial Filter Bar */}
          <div className="mn-filter-dock">
            <div className="mn-filter-pills" role="group" aria-label="Danh mục thực đơn">
              <button
                type="button"
                className={`mn-pill${!category && !favoritesOnly ? ' is-active' : ''}`}
                aria-pressed={!category && !favoritesOnly}
                onClick={() => {
                  setCategory('');
                  if (favoritesOnly) toggleFavoritesOnly();
                }}
              >
                <span>Tất cả</span>
              </button>

              {cats.map((c) => (
                <button
                  type="button"
                  key={c.id}
                  className={`mn-pill${category === String(c.id) ? ' is-active' : ''}`}
                  aria-pressed={category === String(c.id)}
                  onClick={() => setCategory(String(c.id))}
                >
                  <span>{categoryLabel(c.name)}</span>
                  {categoryCounts[String(c.id)] > 0 && (
                    <small>{categoryCounts[String(c.id)]}</small>
                  )}
                </button>
              ))}

              <button
                type="button"
                className={`mn-pill mn-pill-fav${favoritesOnly ? ' is-active' : ''}`}
                onClick={toggleFavoritesOnly}
                aria-pressed={favoritesOnly}
                disabled={!favorites.length && !favoritesOnly}
              >
                <Heart size={13} fill={favoritesOnly ? 'currentColor' : 'none'} />
                <span>Đã lưu</span>
                <small>{favorites.length}</small>
              </button>
            </div>

            <div className="mn-filter-tools">
              <label className="mn-inline-search">
                <Search size={15} />
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Lọc nhanh..."
                  aria-label="Lọc nhanh theo tên món"
                />
                {search && (
                  <button type="button" onClick={() => setSearch('')} aria-label="Xóa tìm kiếm">
                    <X size={14} />
                  </button>
                )}
              </label>

              <label className="mn-sort-select">
                <SlidersHorizontal size={14} />
                <select
                  value={sort}
                  onChange={(e) => setSort(e.target.value)}
                  aria-label="Sắp xếp món"
                >
                  <option value="recommended">Gợi ý từ Aurelis</option>
                  <option value="price-asc">Giá thấp đến cao</option>
                  <option value="price-desc">Giá cao đến thấp</option>
                  <option value="name">Tên A–Z</option>
                </select>
              </label>

              {(search || category || favoritesOnly || sort !== 'recommended') && (
                <button type="button" className="mn-clear-btn" onClick={clearFilters}>
                  <span>Đặt lại</span>
                  <X size={13} />
                </button>
              )}
            </div>
          </div>

          {/* Product Grid */}
          {loading ? (
            <div className="mn-grid" aria-label="Đang tải thực đơn">
              {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
                <div className="hm-product-skeleton" key={i}>
                  <div className="hm-skel-img" />
                  <span className="hm-skel-line" />
                  <span className="hm-skel-line is-short" />
                </div>
              ))}
            </div>
          ) : error ? (
            <div className="hm-empty-state">
              <Coffee size={28} />
              <h3>Thực đơn đang được chuẩn bị</h3>
              <p>Vui lòng thử lại sau ít phút.</p>
              <button
                type="button"
                className="mn-empty-btn"
                onClick={() => setReload((value) => value + 1)}
              >
                Tải lại thực đơn
              </button>
            </div>
          ) : visibleProducts.length ? (
            <div className="mn-grid">
              {visibleProducts.map((p, i) => {
                const saved = favorites.includes(String(p.id));
                return (
                  <article className="mn-card" key={p.id}>
                    <div className="mn-card-media">
                      <Link to={`/menu/${p.id}`} className="mn-card-img-link">
                        <img src={asset(p.image)} alt={productLabel(p.name)} loading="lazy" />
                      </Link>

                      <span className="hm-product-index">{String(i + 1).padStart(2, '0')}</span>

                      <button
                        type="button"
                        className={`mn-fav-btn${saved ? ' is-saved' : ''}`}
                        onClick={() => toggleFavorite(p.id)}
                        aria-label={
                          saved ? `Bỏ lưu ${productLabel(p.name)}` : `Lưu ${productLabel(p.name)}`
                        }
                        aria-pressed={saved}
                      >
                        <Heart size={16} fill={saved ? 'currentColor' : 'none'} />
                      </button>

                      <span className="mn-card-note">{getTastingNote(p)}</span>
                    </div>

                    <div className="mn-card-body">
                      <span className="hm-product-category">
                        {categoryLabel(p.category_name) || 'AURELIS SELECTION'}
                      </span>

                      <div className="mn-card-title-row">
                        <Link to={`/menu/${p.id}`}>
                          <h3 className="brand-display">{productLabel(p.name)}</h3>
                        </Link>
                        <strong className="hm-product-price">{formatPrice(p.base_price)}</strong>
                      </div>

                      <p className="mn-card-desc">
                        {productDescriptionLabel(p.description, p.name) ||
                          'Hương vị cân bằng, pha chế thủ công khi bạn đặt.'}
                      </p>

                      <div className="mn-card-actions">
                        <Link className="mn-detail-link" to={`/menu/${p.id}`}>
                          <span>Chi tiết</span>
                          <ArrowUpRight size={15} />
                        </Link>
                        <button
                          type="button"
                          className="mn-quick-btn"
                          onClick={() => openQuickAdd(p)}
                          aria-label={`Thêm ${productLabel(p.name)} vào giỏ`}
                        >
                          <ShoppingBag size={14} />
                          <span>Thêm món</span>
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          ) : (
            <div className="hm-empty-state">
              <Search size={26} />
              <h3>{favoritesOnly ? 'Bạn chưa lưu món nào' : 'Chưa tìm thấy hương vị phù hợp'}</h3>
              <p>
                {favoritesOnly
                  ? 'Chạm vào biểu tượng trái tim ở món bạn yêu thích để lưu lại.'
                  : 'Thử một từ khóa khác hoặc xem toàn bộ bộ sưu tập của Aurelis.'}
              </p>
              {favoritesOnly ? (
                <Link className="mn-empty-btn" to="/menu">
                  Khám phá thực đơn
                </Link>
              ) : (
                <button type="button" className="mn-empty-btn" onClick={clearFilters}>
                  Xem tất cả món
                </button>
              )}
            </div>
          )}
        </div>
      </section>

      {/* 4. EDITORIAL RITUAL BAND */}
      <section className="mn-ritual">
        <div className="hm-container mn-ritual-inner">
          <span className="hm-eyebrow is-light">THE AURELIS RITUAL</span>
          <blockquote className="brand-display">
            “Cà phê ngon không cần vội. Chỉ cần <em>đúng hạt, đúng cách, đúng khoảnh khắc.</em>”
          </blockquote>
          <div className="mn-ritual-actions">
            <MagneticButton>
              <Link to="/story" className="hm-btn hm-btn-light">
                <span>Câu chuyện thương hiệu</span>
                <ArrowRight size={16} />
              </Link>
            </MagneticButton>
            <MagneticButton>
              <Link to="/reservation" className="hm-btn hm-btn-outline">
                <Calendar size={15} />
                <span>Đặt bàn trước</span>
              </Link>
            </MagneticButton>
          </div>
        </div>
      </section>

      {/* 5. ANIMATED QUICK-ADD MODAL */}
      {quickAdd &&
        createPortal(
          <div
            className="mn-modal-backdrop"
            role="presentation"
            onMouseDown={(event) => {
              if (event.target === event.currentTarget) setQuickAdd(null);
            }}
          >
            <section
              ref={dialogRef}
              className="mn-modal-dialog"
              role="dialog"
              aria-modal="true"
              aria-labelledby="quick-add-title"
            >
              <button
                type="button"
                className="mn-modal-close"
                onClick={() => setQuickAdd(null)}
                aria-label="Đóng"
              >
                <X size={18} />
              </button>

              <div className="mn-modal-header">
                <img
                  src={asset(quickAdd.image)}
                  alt={productLabel(quickAdd.name)}
                  className="mn-modal-thumb"
                />
                <div>
                  <span className="hm-eyebrow">AURELIS · TÙY CHỈNH MÓN</span>
                  <h2 className="brand-display" id="quick-add-title">
                    {productLabel(quickAdd.name)}
                  </h2>
                  <p className="mn-modal-price">{formatPrice(quickUnitPrice)}</p>
                </div>
              </div>

              {quickLoading ? (
                <div className="mn-modal-loading">
                  <div className="mn-spinner" />
                  <span>Đang chuẩn bị các lựa chọn hương vị...</span>
                </div>
              ) : (
                <>
                  {quickAdd.sizes?.length > 0 && (
                    <fieldset className="mn-modal-group">
                      <legend>
                        Kích cỡ <small>{quickSelectedSize?.size_name}</small>
                      </legend>
                      <div className="mn-modal-sizes">
                        {quickAdd.sizes.map((size) => (
                          <button
                            type="button"
                            key={size.id}
                            className={quickSize === String(size.id) ? 'is-selected' : ''}
                            onClick={() => setQuickSize(String(size.id))}
                          >
                            <strong>{size.size_name}</strong>
                            <small>
                              {Number(size.extra_price)
                                ? `+ ${formatPrice(size.extra_price)}`
                                : 'Tiêu chuẩn'}
                            </small>
                          </button>
                        ))}
                      </div>
                    </fieldset>
                  )}

                  {quickAdd.addons?.length > 0 && (
                    <fieldset className="mn-modal-group">
                      <legend>
                        Thêm hương vị <small>Tùy chọn</small>
                      </legend>
                      <div className="mn-modal-addons">
                        {quickAdd.addons.map((addon) => {
                          const checked = quickAddons.includes(String(addon.id));
                          return (
                            <label key={addon.id} className={checked ? 'is-selected' : ''}>
                              <input
                                type="checkbox"
                                checked={checked}
                                onChange={() =>
                                  setQuickAddons((current) =>
                                    checked
                                      ? current.filter((id) => id !== String(addon.id))
                                      : [...current, String(addon.id)],
                                  )
                                }
                              />
                              <span>{addon.name}</span>
                              <small>+ {formatPrice(addon.price)}</small>
                            </label>
                          );
                        })}
                      </div>
                    </fieldset>
                  )}

                  <div className="mn-modal-footer">
                    <div className="mn-qty-stepper">
                      <button
                        type="button"
                        onClick={() => setQuickQuantity((value) => Math.max(1, value - 1))}
                        aria-label="Giảm số lượng"
                      >
                        <Minus size={15} />
                      </button>
                      <span>{quickQuantity}</span>
                      <button
                        type="button"
                        onClick={() => setQuickQuantity((value) => Math.min(99, value + 1))}
                        aria-label="Tăng số lượng"
                      >
                        <Plus size={15} />
                      </button>
                    </div>

                    <button type="button" className="mn-modal-confirm" onClick={confirmQuickAdd}>
                      <ShoppingBag size={16} />
                      <span>Thêm vào giỏ</span>
                      <strong>{formatPrice(quickUnitPrice * quickQuantity)}</strong>
                    </button>
                  </div>
                </>
              )}
            </section>
          </div>,
          document.body,
        )}
    </div>
  );
}
