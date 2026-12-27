import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Award,
  Check,
  Clock3,
  Coffee,
  Croissant,
  Droplet,
  Flame,
  Heart,
  Leaf,
  Minus,
  Nut,
  Plus,
  ShoppingBag,
  Star,
  Wind,
} from 'lucide-react';
import { message } from 'antd';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import MagneticButton from '../../components/common/MagneticButton';
import { useCart } from '../../context/CartContext';
import { ensureGsapRegistered, gsap, prefersReducedMotion } from '../../motion/gsapSetup';
import { productService } from '../../services/productService';
import { assetUrl } from '../../utils/assetUrl';
import { categoryLabel, productDescriptionLabel, productLabel } from '../../utils/viLabels';

const money = (value) => `${new Intl.NumberFormat('vi-VN').format(Number(value || 0))} ₫`;
const fallbackImage =
  'https://images.unsplash.com/photo-1511081692775-05d0f180a065?auto=format&fit=crop&w=1200&q=85';
const favoritesKey = 'aurelis-menu-favorites';

const getFavorites = () => {
  try {
    return JSON.parse(localStorage.getItem(favoritesKey) || '[]').map(String);
  } catch {
    return [];
  }
};

function getTastingProfile(product) {
  const cat = String(product?.category_name || '').toLowerCase();
  if (cat.includes('cold') || cat.includes('ủ lạnh')) {
    return [
      { icon: Clock3, label: 'Ủ lạnh chậm', value: '18 giờ' },
      { icon: Droplet, label: 'Hương vị', value: 'Thanh · Hậu ngọt' },
      { icon: Coffee, label: 'Phục vụ', value: 'Đá lạnh tinh khiết' },
    ];
  }
  if (cat.includes('matcha') || cat.includes('trà')) {
    return [
      { icon: Leaf, label: 'Nguyên liệu', value: 'Trà tuyển chọn' },
      { icon: Wind, label: 'Hương vị', value: 'Dịu êm · Thơm mát' },
      { icon: Clock3, label: 'Pha chế', value: 'Tươi mới mỗi tách' },
    ];
  }
  if (cat.includes('bánh') || cat.includes('bakery') || cat.includes('dessert')) {
    return [
      { icon: Flame, label: 'Nướng mới', value: 'Mỗi buổi sáng' },
      { icon: Croissant, label: 'Kết cấu', value: 'Mềm ẩm · Thơm bơ' },
      { icon: Coffee, label: 'Gợi ý', value: 'Hợp Espresso & Trà' },
    ];
  }
  return [
    { icon: Flame, label: 'Mức rang', value: 'Medium Roast' },
    { icon: Nut, label: 'Nốt hương', value: 'Caramel · Hạt dẻ' },
    { icon: Clock3, label: 'Chiết xuất', value: 'Pha mới khi đặt' },
  ];
}

export default function ProductDetailPage() {
  const { id } = useParams();
  const cart = useCart();
  const pageRef = useRef(null);
  const priceRef = useRef(null);

  const [product, setProduct] = useState(null);
  const [related, setRelated] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const [sizeId, setSizeId] = useState('');
  const [addonIds, setAddonIds] = useState([]);
  const [quantity, setQuantity] = useState(1);
  const [favorites, setFavorites] = useState(getFavorites);
  const [justAdded, setJustAdded] = useState(false);

  useEffect(() => {
    let alive = true;
    setLoading(true);
    setError(false);
    setProduct(null);
    setSizeId('');
    setAddonIds([]);
    setQuantity(1);
    setJustAdded(false);

    productService
      .detail(id)
      .then((data) => {
        if (!alive) return;
        setProduct(data);
        setSizeId(data.sizes?.[0] ? String(data.sizes[0].id) : '');
        productService
          .list({ category: data.category_id, limit: 4 })
          .then((result) => {
            if (alive) {
              setRelated(
                (result.data || []).filter((item) => String(item.id) !== String(id)).slice(0, 3),
              );
            }
          })
          .catch(() => {});
      })
      .catch(() => {
        if (alive) setError(true);
      })
      .finally(() => {
        if (alive) setLoading(false);
      });

    return () => {
      alive = false;
    };
  }, [id]);

  useEffect(() => {
    localStorage.setItem(favoritesKey, JSON.stringify(favorites));
  }, [favorites]);

  const selectedSize = product?.sizes?.find((size) => String(size.id) === sizeId);
  const selectedAddons = useMemo(
    () => (product?.addons || []).filter((addon) => addonIds.includes(String(addon.id))),
    [product, addonIds],
  );
  const unitPrice =
    Number(product?.base_price || 0) +
    Number(selectedSize?.extra_price || 0) +
    selectedAddons.reduce((sum, addon) => sum + Number(addon.price || 0), 0);

  const image = product ? assetUrl(product.image, fallbackImage) : '';
  const saved = product && favorites.includes(String(product.id));
  const tastingProfile = useMemo(() => getTastingProfile(product), [product]);

  // GSAP Entrance & Scroll Reveals
  useEffect(() => {
    if (loading || !product || !pageRef.current || prefersReducedMotion()) return undefined;
    ensureGsapRegistered();

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ delay: 0.06 });
      tl.fromTo(
        '.pd-gallery-frame',
        { clipPath: 'inset(6% 0% 6% 0% round 22px)', opacity: 0.2 },
        { clipPath: 'inset(0% 0% 0% 0% round 22px)', opacity: 1, duration: 0.95, ease: 'power3.out' },
      )
        .fromTo(
          '.pd-gallery-img',
          { scale: 1.12 },
          { scale: 1, duration: 1.2, ease: 'power2.out' },
          '<',
        )
        .fromTo(
          '.pd-stagger',
          { y: 20, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.65,
            stagger: 0.065,
            ease: 'power3.out',
            clearProps: 'transform,opacity',
          },
          '-=0.72',
        );

      if (pageRef.current.querySelector('.pd-review-card')) {
        gsap.from('.pd-review-card', {
          y: 28,
          opacity: 0,
          duration: 0.75,
          stagger: 0.1,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: '.pd-reviews',
            start: 'top 84%',
            once: true,
          },
        });
      }

      if (pageRef.current.querySelector('.pd-related-card')) {
        gsap.from('.pd-related-card', {
          y: 30,
          opacity: 0,
          duration: 0.75,
          stagger: 0.1,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: '.pd-related',
            start: 'top 84%',
            once: true,
          },
        });
      }
    }, pageRef);

    return () => ctx.revert();
  }, [loading, product?.id, related.length]);

  // Subtle price pop whenever customization changes
  useEffect(() => {
    if (!priceRef.current || prefersReducedMotion()) return;
    ensureGsapRegistered();
    gsap.fromTo(
      priceRef.current,
      { y: -5, opacity: 0.65 },
      { y: 0, opacity: 1, duration: 0.3, ease: 'power2.out' },
    );
  }, [unitPrice]);

  const toggleFavorite = () =>
    setFavorites((current) =>
      saved ? current.filter((item) => item !== String(product.id)) : [...current, String(product.id)],
    );

  const addToCart = () => {
    cart.add(
      {
        id: product.id,
        name: productLabel(product.name),
        image: product.image,
        price: unitPrice,
        sizeId: selectedSize?.id || null,
        sizeName: selectedSize?.size_name || '',
        addonIds: selectedAddons.map((addon) => addon.id),
        addonNames: selectedAddons.map((addon) => addon.name),
      },
      quantity,
    );
    message.success(`${productLabel(product.name)} đã được thêm vào giỏ`);
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 1400);
  };

  if (loading) {
    return (
      <div className="pd-state">
        <span className="hm-eyebrow">AURELIS · CURATED SELECTION</span>
        <div className="mn-spinner" />
        <p>Đang chuẩn bị trải nghiệm hương vị của bạn...</p>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="pd-state">
        <Coffee size={32} />
        <span className="hm-eyebrow">AURELIS · SELECTION</span>
        <h1 className="brand-display">Không tìm thấy sản phẩm</h1>
        <p>Sản phẩm này có thể đã được cập nhật hoặc tạm thời không khả dụng.</p>
        <Link className="mn-empty-btn" to="/menu">
          <ArrowLeft size={15} /> Trở lại thực đơn
        </Link>
      </div>
    );
  }

  return (
    <div ref={pageRef} className="pd-page">
      <div className="hm-container">
        {/* Breadcrumb Row */}
        <div className="pd-top-bar">
          <nav className="pd-breadcrumb" aria-label="Điều hướng">
            <Link to="/">Trang chủ</Link>
            <span>/</span>
            <Link to="/menu">Thực đơn</Link>
            <span>/</span>
            <strong>{productLabel(product.name)}</strong>
          </nav>

          <Link to="/menu" className="pd-back-link">
            <ArrowLeft size={14} />
            <span>Quay lại thực đơn</span>
          </Link>
        </div>

        {/* Main Editorial Split Stage */}
        <section className="pd-stage">
          {/* Left: Sticky Editorial Gallery */}
          <div className="pd-gallery-col">
            <div className="pd-gallery-frame">
              <img className="pd-gallery-img" src={image} alt={productLabel(product.name)} />
              <div className="pd-gallery-shade" />
              <span className="pd-gallery-pill">
                <Award size={12} /> AURELIS · HOUSE SELECTION
              </span>
              <button
                type="button"
                className={`mn-fav-btn pd-fav-btn${saved ? ' is-saved' : ''}`}
                onClick={toggleFavorite}
                aria-label={saved ? 'Bỏ lưu sản phẩm' : 'Lưu sản phẩm'}
                aria-pressed={saved}
              >
                <Heart size={18} fill={saved ? 'currentColor' : 'none'} />
              </button>
            </div>

            <div className="pd-tasting-strip">
              {tastingProfile.map((item, idx) => {
                const Icon = item.icon;
                return (
                  <div className="pd-tasting-item" key={idx}>
                    <span className="pd-tasting-icon">
                      <Icon size={15} />
                    </span>
                    <div>
                      <small>{item.label}</small>
                      <strong>{item.value}</strong>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right: Interactive Customizer */}
          <div className="pd-info-col">
            <div className="pd-stagger pd-info-meta-top">
              <span className="hm-eyebrow">
                {categoryLabel(product.category_name) || 'AURELIS SIGNATURE'}
              </span>
              <span className="pd-sku">MÃ · {product.product_code || `AU-${product.id}`}</span>
            </div>

            <h1 className="brand-display pd-title pd-stagger">{productLabel(product.name)}</h1>

            {Number(product.rating) > 0 && (
              <div className="pd-rating pd-stagger">
                <span className="pd-stars">
                  {Array.from({ length: 5 }, (_, index) => (
                    <Star
                      key={index}
                      size={13}
                      fill={index < Math.round(Number(product.rating)) ? 'currentColor' : 'none'}
                    />
                  ))}
                </span>
                <strong>{Number(product.rating).toFixed(1)}</strong>
                <small>· {product.review_count || product.reviews?.length || 0} đánh giá</small>
              </div>
            )}

            <div className="pd-price-block pd-stagger">
              <strong ref={priceRef} className="brand-display pd-price">
                {money(unitPrice)}
              </strong>
              {unitPrice !== Number(product.base_price) && (
                <span className="pd-price-note">Đã bao gồm tùy chỉnh</span>
              )}
            </div>

            <div className="pd-divider pd-stagger" />

            <p className="pd-desc pd-stagger">
              {productDescriptionLabel(product.description, product.name) ||
                'Một sáng tạo được tuyển chọn từ nguyên liệu tinh túy, cân bằng trong từng tầng hương vị và lưu lại dư vị dịu dàng.'}
            </p>

            {/* Size Options */}
            {product.sizes?.length > 0 && (
              <fieldset className="pd-fieldset pd-stagger">
                <legend>
                  <span>Kích cỡ</span>
                  <small>{selectedSize?.size_name}</small>
                </legend>
                <div className="pd-size-grid">
                  {product.sizes.map((size) => {
                    const active = sizeId === String(size.id);
                    return (
                      <button
                        type="button"
                        key={size.id}
                        className={`pd-size-card${active ? ' is-selected' : ''}`}
                        onClick={() => setSizeId(String(size.id))}
                      >
                        <div>
                          <strong>{size.size_name}</strong>
                          <small>
                            {Number(size.extra_price)
                              ? `+ ${money(size.extra_price)}`
                              : 'Tiêu chuẩn'}
                          </small>
                        </div>
                        <span className="pd-check-dot">{active && <Check size={12} />}</span>
                      </button>
                    );
                  })}
                </div>
              </fieldset>
            )}

            {/* Add-on Options */}
            {product.addons?.length > 0 && (
              <fieldset className="pd-fieldset pd-stagger">
                <legend>
                  <span>Thêm hương vị</span>
                  <small>Tùy chọn</small>
                </legend>
                <div className="pd-addon-grid">
                  {product.addons.map((addon) => {
                    const checked = addonIds.includes(String(addon.id));
                    return (
                      <label key={addon.id} className={`pd-addon-chip${checked ? ' is-selected' : ''}`}>
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() =>
                            setAddonIds((current) =>
                              checked
                                ? current.filter((item) => item !== String(addon.id))
                                : [...current, String(addon.id)],
                            )
                          }
                        />
                        <span>{addon.name}</span>
                        <small>+ {money(addon.price)}</small>
                      </label>
                    );
                  })}
                </div>
              </fieldset>
            )}

            {/* Purchase Row */}
            <div className="pd-purchase pd-stagger">
              <div className="mn-qty-stepper pd-qty">
                <button
                  type="button"
                  onClick={() => setQuantity((value) => Math.max(1, value - 1))}
                  aria-label="Giảm số lượng"
                >
                  <Minus size={15} />
                </button>
                <span>{quantity}</span>
                <button
                  type="button"
                  onClick={() => setQuantity((value) => Math.min(99, value + 1))}
                  aria-label="Tăng số lượng"
                >
                  <Plus size={15} />
                </button>
              </div>

              <MagneticButton className="pd-add-wrap" strength={0.14}>
                <button
                  type="button"
                  className={`pd-add-btn${justAdded ? ' is-added' : ''}`}
                  onClick={addToCart}
                >
                  {justAdded ? <Check size={17} /> : <ShoppingBag size={17} />}
                  <span>{justAdded ? 'Đã thêm vào giỏ' : 'Thêm vào giỏ'}</span>
                  <strong>{money(unitPrice * quantity)}</strong>
                </button>
              </MagneticButton>
            </div>

            <div className="pd-promises pd-stagger">
              <span>
                <Check size={14} /> Tuyển chọn nguyên liệu thượng hạng
              </span>
              <span>
                <Check size={14} /> Pha chế tươi mới ngay khi đặt
              </span>
            </div>
          </div>
        </section>

        {/* Customer Reviews */}
        {product.reviews?.length > 0 && (
          <section className="pd-reviews">
            <div className="hm-section-heading">
              <div>
                <span className="hm-eyebrow">LỜI THƯƠNG MẾN</span>
                <h2 className="brand-display">Cảm nhận khách hàng.</h2>
              </div>
            </div>

            <div className="pd-review-grid">
              {product.reviews.slice(0, 3).map((review) => (
                <article className="pd-review-card" key={review.id}>
                  <div className="pd-review-stars">
                    {Array.from({ length: 5 }, (_, index) => (
                      <Star
                        key={index}
                        size={12}
                        fill={index < review.rating ? 'currentColor' : 'none'}
                      />
                    ))}
                  </div>
                  <p>“{review.comment}”</p>
                  <span className="pd-review-author">{review.customer_name}</span>
                </article>
              ))}
            </div>
          </section>
        )}

        {/* Related Products */}
        {related.length > 0 && (
          <section className="pd-related">
            <div className="hm-section-heading">
              <div>
                <span className="hm-eyebrow">CÙNG BỘ SƯU TẬP</span>
                <h2 className="brand-display">Có thể bạn sẽ yêu thích.</h2>
              </div>
              <Link className="hm-text-link" to="/menu">
                <span>Khám phá thực đơn</span>
                <ArrowUpRight size={16} />
              </Link>
            </div>

            <div className="pd-related-grid">
              {related.map((item, idx) => (
                <Link to={`/menu/${item.id}`} className="hm-product-card pd-related-card" key={item.id}>
                  <div className="hm-product-photo">
                    <img
                      src={assetUrl(item.image, fallbackImage)}
                      alt={productLabel(item.name)}
                      loading="lazy"
                    />
                    <span className="hm-product-index">0{idx + 1}</span>
                    <span className="hm-product-cta">
                      <span>Xem món</span>
                      <ArrowRight size={14} />
                    </span>
                  </div>
                  <div className="hm-product-info">
                    <span className="hm-product-category">
                      {categoryLabel(item.category_name)}
                    </span>
                    <div className="hm-product-title-row">
                      <h3 className="brand-display">{productLabel(item.name)}</h3>
                      <span className="hm-product-price">{money(item.base_price)}</span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
