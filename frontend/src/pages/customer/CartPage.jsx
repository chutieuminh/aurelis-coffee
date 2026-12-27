import {
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  Coffee,
  CreditCard,
  MapPin,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
} from 'lucide-react';
import { message } from 'antd';
import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import MagneticButton from '../../components/common/MagneticButton';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import { ensureGsapRegistered, gsap, prefersReducedMotion } from '../../motion/gsapSetup';
import { branchService } from '../../services/branchService';
import { orderService } from '../../services/orderService';
import { assetUrl } from '../../utils/assetUrl';

const money = (n) => `${new Intl.NumberFormat('vi-VN').format(Number(n || 0))} ₫`;

export default function CartPage() {
  const cart = useCart();
  const { user } = useAuth();
  const pageRef = useRef(null);
  const subtotalRef = useRef(null);

  const [branches, setBranches] = useState([]);
  const [branchId, setBranchId] = useState('');
  const [note, setNote] = useState('');
  const [sending, setSending] = useState(false);
  const [completed, setCompleted] = useState(null);

  useEffect(() => {
    branchService
      .list()
      .then((rows) => {
        const active = (rows || []).filter((b) => b.status === 'ACTIVE');
        setBranches(active);
        if (active[0]) setBranchId(String(active[0].id));
      })
      .catch(() => setBranches([]));
  }, []);

  useEffect(() => {
    const root = pageRef.current;
    if (!root || prefersReducedMotion()) return undefined;
    ensureGsapRegistered();

    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.ct-stagger',
        { y: 22, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.7,
          stagger: 0.08,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
        },
      );
    }, root);

    return () => ctx.revert();
  }, [completed ? 'done' : 'active']);

  useEffect(() => {
    if (!subtotalRef.current || prefersReducedMotion()) return;
    ensureGsapRegistered();
    gsap.fromTo(
      subtotalRef.current,
      { y: -4, opacity: 0.6 },
      { y: 0, opacity: 1, duration: 0.28, ease: 'power2.out' },
    );
  }, [cart.subtotal]);

  const submit = async (event) => {
    event.preventDefault();
    if (!cart.items.length || !branchId) return;
    setSending(true);
    try {
      const order = await orderService.create({
        branchId: Number(branchId),
        orderType: 'TAKEAWAY',
        note: note.trim() || undefined,
        items: cart.items.map((item) => ({
          productId: item.id,
          quantity: item.quantity,
          sizeId: item.sizeId || undefined,
          addonIds: item.addonIds || [],
        })),
      });
      cart.clear();
      setCompleted(order);
      message.success('Đơn hàng đã được gửi đến Aurelis.');
    } catch (error) {
      message.error(error.response?.data?.message || 'Chưa thể tạo đơn hàng. Vui lòng thử lại.');
    } finally {
      setSending(false);
    }
  };

  return (
    <div ref={pageRef} className="ct-page">
      {/* Dark Editorial Header Banner */}
      <header className="ct-banner">
        <div className="hm-container ct-banner-inner">
          <div>
            <nav className="ct-breadcrumb" aria-label="Điều hướng">
              <Link to="/">Trang chủ</Link>
              <span>/</span>
              <span>Giỏ hàng</span>
            </nav>
            <span className="hm-eyebrow is-light ct-stagger">AURELIS · YOUR SELECTION</span>
            <h1 className="brand-display ct-stagger">
              Giỏ hàng <em>của bạn.</em>
            </h1>
            <p className="ct-stagger">
              Một chút hương vị bạn yêu, được pha chế thủ công ngay khi đơn hàng xác nhận.
            </p>
          </div>
          <div className="ct-banner-badge ct-stagger">
            <ShoppingBag size={24} />
            <div>
              <strong>{cart.count} món</strong>
              <span>Sẵn sàng pha chế</span>
            </div>
          </div>
        </div>
      </header>

      <div className="hm-container ct-layout">
        <section className="ct-items-col">
          <div className="ct-panel-head ct-stagger">
            <div>
              <span className="hm-eyebrow">ĐÃ CHỌN</span>
              <h2 className="brand-display">{cart.count} thức uống trong giỏ</h2>
            </div>
            <Link to="/menu" className="hm-text-link">
              <span>Tiếp tục chọn món</span>
              <ArrowUpRight size={15} />
            </Link>
          </div>

          {completed ? (
            <div className="ct-success ct-stagger">
              <span className="ct-success-icon">
                <CheckCircle2 size={32} />
              </span>
              <span className="hm-eyebrow">ĐẶT HÀNG THÀNH CÔNG</span>
              <h2 className="brand-display">Cảm ơn bạn đã chọn Aurelis.</h2>
              <p>
                Mã đơn hàng <strong>{completed.order_code}</strong> đã được tiếp nhận. Barista của
                chúng tôi sẽ chuẩn bị thức uống tại chi nhánh bạn đã chọn.
              </p>
              <div className="ct-success-actions">
                <MagneticButton>
                  <Link className="pd-add-btn" to="/orders">
                    <span>Theo dõi đơn hàng</span>
                    <ArrowRight size={16} />
                  </Link>
                </MagneticButton>
                <Link className="sp-btn-ghost" to="/menu">
                  Quay lại thực đơn
                </Link>
              </div>
            </div>
          ) : cart.items.length ? (
            <div className="ct-list">
              {cart.items.map((item) => (
                <article className="ct-item ct-stagger" key={item.key}>
                  <Link to={`/menu/${item.id}`} className="ct-item-thumb">
                    {item.image ? (
                      <img src={assetUrl(item.image, '')} alt={item.name} />
                    ) : (
                      <Coffee size={24} />
                    )}
                  </Link>

                  <div className="ct-item-info">
                    <Link to={`/menu/${item.id}`}>
                      <h3 className="brand-display">{item.name}</h3>
                    </Link>
                    <p className="ct-item-opts">
                      {[item.sizeName, ...(item.addonNames || [])].filter(Boolean).join(' · ') ||
                        'Thức uống Aurelis tiêu chuẩn'}
                    </p>
                    <span className="ct-item-unit">{money(item.price)} / món</span>

                    <div className="ct-item-controls">
                      <div className="mn-qty-stepper ct-qty">
                        <button
                          type="button"
                          aria-label="Giảm số lượng"
                          onClick={() => cart.setQuantity(item.key, item.quantity - 1)}
                        >
                          <Minus size={14} />
                        </button>
                        <span>{item.quantity}</span>
                        <button
                          type="button"
                          aria-label="Tăng số lượng"
                          onClick={() => cart.setQuantity(item.key, item.quantity + 1)}
                        >
                          <Plus size={14} />
                        </button>
                      </div>

                      <button
                        type="button"
                        className="ct-remove-btn"
                        onClick={() => cart.remove(item.key)}
                        aria-label={`Xóa ${item.name}`}
                      >
                        <Trash2 size={14} />
                        <span>Xóa</span>
                      </button>
                    </div>
                  </div>

                  <div className="ct-item-total">
                    <strong className="brand-display">{money(item.price * item.quantity)}</strong>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="hm-empty-state ct-stagger">
              <ShoppingBag size={28} />
              <h3 className="brand-display">Giỏ hàng đang chờ bạn.</h3>
              <p>Khám phá thực đơn và chọn thức uống cho khoảnh khắc hôm nay.</p>
              <Link className="mn-empty-btn" to="/menu">
                <span>Khám phá thực đơn</span>
                <ArrowRight size={15} />
              </Link>
            </div>
          )}
        </section>

        {!completed && (
          <aside className="ct-summary-col ct-stagger">
            <div className="ct-summary-card">
              <span className="hm-eyebrow">TÓM TẮT ĐƠN HÀNG</span>
              <h2 className="brand-display">Hoàn tất lựa chọn.</h2>

              <div className="ct-summary-rows">
                <div>
                  <span>Tạm tính ({cart.count} món)</span>
                  <strong ref={subtotalRef}>{money(cart.subtotal)}</strong>
                </div>
                <div>
                  <span>Hình thức nhận</span>
                  <strong>Nhận tại quán / Mang đi</strong>
                </div>
              </div>

              {cart.items.length > 0 && (
                <form onSubmit={submit} className="rv-form ct-form">
                  <label className="rv-field">
                    <span>
                      <MapPin size={14} /> Chi nhánh nhận món
                    </span>
                    <select
                      value={branchId}
                      onChange={(e) => setBranchId(e.target.value)}
                      required
                    >
                      <option value="" disabled>
                        Chọn chi nhánh
                      </option>
                      {branches.map((b) => (
                        <option key={b.id} value={b.id}>
                          {b.name}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="rv-field">
                    <span>Lời nhắn cho Barista</span>
                    <textarea
                      value={note}
                      onChange={(e) => setNote(e.target.value)}
                      placeholder="Ví dụ: ít đá, ít đường, không ống hút…"
                      rows="3"
                      maxLength="300"
                    />
                  </label>

                  {user ? (
                    <MagneticButton className="pd-add-wrap" strength={0.14}>
                      <button
                        className="pd-add-btn"
                        type="submit"
                        disabled={sending || !branchId || !branches.length}
                      >
                        <span>{sending ? 'Đang gửi đơn…' : 'Đặt hàng ngay'}</span>
                        <strong>{money(cart.subtotal)}</strong>
                        <ArrowRight size={16} />
                      </button>
                    </MagneticButton>
                  ) : (
                    <Link className="pd-add-btn" to="/login">
                      <span>Đăng nhập để đặt hàng</span>
                      <ArrowRight size={16} />
                    </Link>
                  )}
                </form>
              )}

              {!branches.length && cart.items.length > 0 && (
                <p className="ct-hint">
                  Hiện chưa tải được danh sách chi nhánh. Vui lòng thử lại sau.
                </p>
              )}

              <p className="ct-summary-note">
                <CreditCard size={13} /> Thanh toán và xác nhận đơn được thực hiện trực tiếp tại chi
                nhánh.
              </p>
            </div>
          </aside>
        )}
      </div>
    </div>
  );
}
