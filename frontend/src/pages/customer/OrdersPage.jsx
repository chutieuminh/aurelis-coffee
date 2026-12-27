import {
  ArrowRight,
  CalendarDays,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock3,
  Coffee,
  CreditCard,
  MapPin,
  PackageCheck,
  RefreshCw,
  Search,
  ShoppingBag,
  X,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Link } from 'react-router-dom';
import { ensureGsapRegistered, gsap, prefersReducedMotion } from '../../motion/gsapSetup';
import { orderService } from '../../services/orderService';
import { assetUrl } from '../../utils/assetUrl';

const money = (value) => `${new Intl.NumberFormat('vi-VN').format(Number(value || 0))} ₫`;
const dateTime = (value) =>
  value
    ? new Intl.DateTimeFormat('vi-VN', { dateStyle: 'medium', timeStyle: 'short' }).format(
        new Date(value),
      )
    : '—';

const statusInfo = {
  PENDING: { label: 'Chờ xác nhận', tone: 'pending', note: 'Đơn hàng đang chờ Aurelis tiếp nhận.' },
  CONFIRMED: { label: 'Đã xác nhận', tone: 'confirmed', note: 'Đơn hàng đã được xác nhận.' },
  PREPARING: {
    label: 'Đang chuẩn bị',
    tone: 'preparing',
    note: 'Barista đang chuẩn bị lựa chọn của bạn.',
  },
  READY: { label: 'Sẵn sàng', tone: 'ready', note: 'Đơn hàng đã sẵn sàng tại cửa hàng.' },
  COMPLETED: { label: 'Hoàn tất', tone: 'completed', note: 'Cảm ơn bạn đã chọn Aurelis.' },
  CANCELLED: { label: 'Đã hủy', tone: 'cancelled', note: 'Đơn hàng này đã được hủy.' },
};

const stages = ['PENDING', 'CONFIRMED', 'PREPARING', 'READY', 'COMPLETED'];
const filters = [
  ['ALL', 'Tất cả'],
  ['PENDING', 'Chờ xác nhận'],
  ['CONFIRMED', 'Đã xác nhận'],
  ['PREPARING', 'Đang chuẩn bị'],
  ['READY', 'Sẵn sàng'],
  ['COMPLETED', 'Hoàn tất'],
  ['CANCELLED', 'Đã hủy'],
];

export default function OrdersPage() {
  const pageRef = useRef(null);
  const dialogRef = useRef(null);

  const [orders, setOrders] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 });
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState('ALL');
  const [search, setSearch] = useState('');
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [selected, setSelected] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setQuery(search.trim()), 300);
    return () => clearTimeout(timer);
  }, [search]);

  const loadOrders = useCallback(
    async (quiet = false) => {
      quiet ? setRefreshing(true) : setLoading(true);
      setError(false);
      try {
        const result = await orderService.list({
          page,
          limit: 8,
          status: status === 'ALL' ? undefined : status,
          search: query || undefined,
        });
        setOrders(result.data || []);
        setPagination(result.pagination || { page: 1, totalPages: 1, total: 0 });
      } catch {
        setError(true);
        setOrders([]);
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [page, status, query],
  );

  useEffect(() => {
    loadOrders();
  }, [loadOrders]);

  useEffect(() => {
    setPage(1);
  }, [status, query]);

  // Stagger order cards on load/filter
  useEffect(() => {
    if (loading || !orders.length || prefersReducedMotion()) return undefined;
    ensureGsapRegistered();

    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.od-card',
        { y: 24, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.6,
          stagger: 0.06,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
        },
      );
    }, pageRef);

    return () => ctx.revert();
  }, [loading, orders.length, page, status]);

  // Animate order detail modal
  useEffect(() => {
    if (!selected || !dialogRef.current || prefersReducedMotion()) return undefined;
    ensureGsapRegistered();

    const ctx = gsap.context(() => {
      gsap.fromTo(
        dialogRef.current,
        { y: 26, scale: 0.96, opacity: 0 },
        { y: 0, scale: 1, opacity: 1, duration: 0.35, ease: 'power3.out' },
      );
    });
    return () => ctx.revert();
  }, [Boolean(selected)]);

  const openDetail = async (order) => {
    setSelected({ ...order, _loading: true });
    setDetailLoading(true);
    try {
      const detail = await orderService.detail(order.id);
      setSelected(detail);
    } catch {
      setSelected({ ...order, _error: true });
    } finally {
      setDetailLoading(false);
    }
  };

  const shownFilters = useMemo(() => filters, []);
  const info = selected ? statusInfo[selected.status] || statusInfo.PENDING : null;
  const activeStage = selected ? stages.indexOf(selected.status) : -1;

  return (
    <div ref={pageRef} className="od-page">
      {/* Editorial Espresso Header Banner */}
      <header className="ct-banner">
        <div className="hm-container ct-banner-inner">
          <div>
            <nav className="ct-breadcrumb" aria-label="Điều hướng">
              <Link to="/">Trang chủ</Link>
              <span>/</span>
              <span>Theo dõi đơn hàng</span>
            </nav>
            <span className="hm-eyebrow is-light">AURELIS · YOUR JOURNEY</span>
            <h1 className="brand-display">
              Mỗi đơn hàng, <em>một trải nghiệm.</em>
            </h1>
            <p>Theo dõi hành trình những hương vị bạn đã chọn, từ lúc xác nhận đến khi sẵn sàng.</p>
          </div>
          <div className="ct-banner-badge">
            <PackageCheck size={24} />
            <div>
              <strong>{pagination.total || 0} đơn hàng</strong>
              <span>Made with care</span>
            </div>
          </div>
        </div>
      </header>

      <section className="od-content">
        <div className="hm-container">
          <div className="mn-collection-head">
            <div>
              <span className="hm-eyebrow">HÀNH TRÌNH CỦA BẠN</span>
              <h2 className="brand-display">Nhật ký đơn hàng.</h2>
              <p>{pagination.total || 0} đơn hàng được lưu trong tài khoản của bạn.</p>
            </div>
            <button
              type="button"
              className="sp-btn-ghost"
              onClick={() => loadOrders(true)}
              disabled={refreshing || loading}
            >
              <RefreshCw size={14} className={refreshing ? 'od-spin' : ''} />
              <span>Làm mới</span>
            </button>
          </div>

          {/* Sticky Filter Dock */}
          <div className="mn-filter-dock">
            <div className="mn-filter-pills" role="tablist" aria-label="Lọc trạng thái đơn hàng">
              {shownFilters.map(([value, label]) => (
                <button
                  type="button"
                  key={value}
                  role="tab"
                  aria-selected={status === value}
                  className={`mn-pill${status === value ? ' is-active' : ''}`}
                  onClick={() => setStatus(value)}
                >
                  {label}
                </button>
              ))}
            </div>

            <div className="mn-filter-tools">
              <label className="mn-inline-search">
                <Search size={15} />
                <input
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Tìm mã đơn hàng..."
                  aria-label="Tìm đơn hàng"
                />
                {search && (
                  <button
                    type="button"
                    onClick={() => setSearch('')}
                    aria-label="Xóa tìm kiếm"
                  >
                    <X size={14} />
                  </button>
                )}
              </label>
            </div>
          </div>

          {loading ? (
            <div className="od-list">
              {[0, 1, 2].map((item) => (
                <div className="od-skeleton" key={item} />
              ))}
            </div>
          ) : error ? (
            <div className="hm-empty-state">
              <Coffee size={28} />
              <h3>Chưa thể tải đơn hàng</h3>
              <p>Vui lòng kiểm tra kết nối rồi thử lại.</p>
              <button type="button" className="mn-empty-btn" onClick={() => loadOrders()}>
                <span>Thử lại</span>
                <RefreshCw size={14} />
              </button>
            </div>
          ) : orders.length ? (
            <>
              <div className="od-list">
                {orders.map((order) => {
                  const state = statusInfo[order.status] || statusInfo.PENDING;
                  return (
                    <article className="od-card" key={order.id}>
                      <div className="od-card-top">
                        <div>
                          <span className="hm-eyebrow">MÃ ĐƠN HÀNG</span>
                          <strong className="od-code">{order.order_code}</strong>
                        </div>
                        <span className={`od-badge is-${state.tone}`}>
                          <i />
                          {state.label}
                        </span>
                      </div>

                      <div className="od-card-meta">
                        <span>
                          <CalendarDays size={14} />
                          {dateTime(order.created_at)}
                        </span>
                        <span>
                          <MapPin size={14} />
                          {order.branch_name}
                        </span>
                        <span>
                          <ShoppingBag size={14} />
                          {order.item_lines || '—'} món
                        </span>
                      </div>

                      {order.item_summary && (
                        <p className="od-card-summary">
                          {order.item_summary.split('||').join('  ·  ')}
                        </p>
                      )}

                      <div className="od-card-bottom">
                        <div>
                          <span>TỔNG THANH TOÁN</span>
                          <strong className="brand-display">{money(order.total_amount)}</strong>
                        </div>
                        <button
                          type="button"
                          className="mn-quick-btn"
                          onClick={() => openDetail(order)}
                        >
                          <span>Chi tiết đơn hàng</span>
                          <ArrowRight size={14} />
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>

              {pagination.totalPages > 1 && (
                <nav className="od-pagination" aria-label="Phân trang">
                  <button
                    type="button"
                    disabled={page <= 1}
                    onClick={() => setPage((value) => Math.max(1, value - 1))}
                    aria-label="Trang trước"
                  >
                    <ChevronLeft size={16} />
                  </button>
                  <span>
                    Trang <strong>{page}</strong> / {pagination.totalPages}
                  </span>
                  <button
                    type="button"
                    disabled={page >= pagination.totalPages}
                    onClick={() => setPage((value) => Math.min(pagination.totalPages, value + 1))}
                    aria-label="Trang sau"
                  >
                    <ChevronRight size={16} />
                  </button>
                </nav>
              )}
            </>
          ) : (
            <div className="hm-empty-state">
              <Coffee size={28} />
              <span className="hm-eyebrow">A MOMENT IS WAITING</span>
              <h3>
                {query || status !== 'ALL'
                  ? 'Không tìm thấy đơn hàng phù hợp'
                  : 'Hành trình Aurelis của bạn bắt đầu từ đây'}
              </h3>
              <p>
                {query || status !== 'ALL'
                  ? 'Thử thay đổi từ khóa hoặc bộ lọc trạng thái.'
                  : 'Khi bạn đặt món, thông tin và tiến độ sẽ được lưu tại đây.'}
              </p>
              <Link className="mn-empty-btn" to="/menu">
                <span>Khám phá thực đơn</span>
                <ArrowRight size={15} />
              </Link>
            </div>
          )}
        </div>
      </section>

      {selected &&
        createPortal(
          <div
            className="mn-modal-backdrop"
            onMouseDown={(event) => {
              if (event.target === event.currentTarget) setSelected(null);
            }}
            role="presentation"
          >
            <section
              ref={dialogRef}
              className="mn-modal-dialog od-modal-dialog"
              role="dialog"
              aria-modal="true"
              aria-labelledby="order-detail-title"
            >
              <button
                type="button"
                className="mn-modal-close"
                onClick={() => setSelected(null)}
                aria-label="Đóng"
              >
                <X size={18} />
              </button>

              {detailLoading ? (
                <div className="mn-modal-loading">
                  <div className="mn-spinner" />
                  <span>Đang tải chi tiết đơn hàng...</span>
                </div>
              ) : (
                <>
                  <span className="hm-eyebrow">AURELIS · ORDER JOURNAL</span>
                  <h2 className="brand-display od-modal-title" id="order-detail-title">
                    Đơn hàng <em>{selected.order_code}</em>
                  </h2>
                  <div className="od-modal-sub">
                    <span>
                      <CalendarDays size={14} />
                      {dateTime(selected.created_at)}
                    </span>
                    <span className={`od-badge is-${info?.tone}`}>
                      <i />
                      {info?.label}
                    </span>
                  </div>

                  {selected._error ? (
                    <div className="od-error-box">
                      Không thể tải chi tiết đơn hàng. Hãy đóng cửa sổ và thử lại.
                    </div>
                  ) : (
                    <>
                      <div className="od-progress">
                        {selected.status === 'CANCELLED' ? (
                          <div className="od-cancelled">
                            <X size={17} />
                            <div>
                              <strong>Đơn hàng đã được hủy</strong>
                              <span>Vui lòng liên hệ cửa hàng nếu bạn cần hỗ trợ.</span>
                            </div>
                          </div>
                        ) : (
                          stages.map((stage, index) => (
                            <div
                              className={`od-step${index < activeStage ? ' is-done' : ''}${index === activeStage ? ' is-current' : ''}`}
                              key={stage}
                            >
                              <span className="od-step-icon">
                                {index < activeStage ? (
                                  <Check size={13} />
                                ) : index === 0 ? (
                                  <Clock3 size={13} />
                                ) : index === 4 ? (
                                  <CheckCircle2 size={13} />
                                ) : (
                                  <Coffee size={13} />
                                )}
                              </span>
                              <div>
                                <strong>{statusInfo[stage].label}</strong>
                                {index === activeStage && <small>{statusInfo[stage].note}</small>}
                              </div>
                            </div>
                          ))
                        )}
                      </div>

                      <div className="od-section">
                        <div className="od-section-head">
                          <h3>Món đã chọn</h3>
                          <span>{selected.items?.length || 0} món</span>
                        </div>
                        {(selected.items || []).map((item) => (
                          <div className="od-item" key={item.id}>
                            <div className="od-item-img">
                              {item.image ? (
                                <img src={assetUrl(item.image, '')} alt="" />
                              ) : (
                                <Coffee size={18} />
                              )}
                            </div>
                            <div className="od-item-copy">
                              <strong>{item.product_name}</strong>
                              <span>
                                {[item.size_name, ...(item.addons || []).map((a) => a.addon_name)]
                                  .filter(Boolean)
                                  .join(' · ') || 'Aurelis selection'}
                              </span>
                              <small>Số lượng: {item.quantity}</small>
                            </div>
                            <b>{money(item.total_price)}</b>
                          </div>
                        ))}
                      </div>

                      <div className="od-location">
                        <MapPin size={16} />
                        <div>
                          <span>ĐỊA ĐIỂM NHẬN ĐƠN</span>
                          <strong>{selected.branch_name}</strong>
                          <small>{selected.branch_address}</small>
                        </div>
                      </div>

                      <div className="od-totals">
                        <div>
                          <span>Tạm tính</span>
                          <strong>{money(selected.subtotal)}</strong>
                        </div>
                        {Number(selected.discount_amount) > 0 && (
                          <div>
                            <span>Ưu đãi</span>
                            <strong>− {money(selected.discount_amount)}</strong>
                          </div>
                        )}
                        <div className="od-grand">
                          <span>Tổng thanh toán</span>
                          <strong className="brand-display">{money(selected.total_amount)}</strong>
                        </div>
                      </div>

                      <div className="od-payment">
                        <CreditCard size={15} />
                        <span>Thanh toán</span>
                        <strong>
                          {selected.payments?.[0]?.payment_status === 'PAID'
                            ? 'Đã thanh toán'
                            : 'Thanh toán tại cửa hàng'}
                        </strong>
                      </div>
                    </>
                  )}
                </>
              )}
            </section>
          </div>,
          document.body,
        )}
    </div>
  );
}
