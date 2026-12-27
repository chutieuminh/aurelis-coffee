import {
  Armchair,
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  Clock3,
  Coffee,
  Sun,
  Users,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import MagneticButton from '../../components/common/MagneticButton';
import { ensureGsapRegistered, gsap, prefersReducedMotion } from '../../motion/gsapSetup';
import { branchService } from '../../services/branchService';
import { brandingService } from '../../services/brandingService';

const today = new Date().toLocaleDateString('en-CA');
const defaultVisual =
  'https://images.unsplash.com/photo-1445116572660-236099ec97a0?auto=format&fit=crop&w=1500&q=90';

const HIGHLIGHTS = [
  { icon: Sun, title: 'Góc cửa sổ nắng dịu', desc: 'Ánh sáng tự nhiên cho buổi sáng thảnh thơi.' },
  { icon: Coffee, title: 'Quầy Slow Bar', desc: 'Ngắm nhìn barista chiết xuất từng tách thủ công.' },
  { icon: Armchair, title: 'Không gian tĩnh tại', desc: 'Lý tưởng để đọc sách, trò chuyện hay làm việc.' },
];

export default function ReservationPage() {
  const pageRef = useRef(null);
  const [branches, setBranches] = useState([]);
  const [sent, setSent] = useState(false);
  const [heroImage, setHeroImage] = useState(null);

  useEffect(() => {
    branchService
      .list()
      .then((items) => setBranches((items || []).filter((b) => b.status === 'ACTIVE')))
      .catch(() => {});
  }, []);

  useEffect(() => {
    brandingService
      .getManagedImage('reservationHero')
      .then(setHeroImage)
      .catch(() => {});
  }, []);

  useEffect(() => {
    const root = pageRef.current;
    if (!root || prefersReducedMotion()) return undefined;
    ensureGsapRegistered();

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ delay: 0.06 });
      tl.fromTo(
        '.rv-visual-frame',
        { clipPath: 'inset(6% 0% 6% 0% round 24px)', opacity: 0.2 },
        { clipPath: 'inset(0% 0% 0% 0% round 24px)', opacity: 1, duration: 0.95, ease: 'power3.out' },
      )
        .fromTo('.rv-visual-img', { scale: 1.12 }, { scale: 1, duration: 1.2, ease: 'power2.out' }, '<')
        .fromTo(
          '.rv-stagger',
          { y: 20, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.65,
            stagger: 0.06,
            ease: 'power3.out',
            clearProps: 'transform,opacity',
          },
          '-=0.72',
        );
    }, root);

    return () => ctx.revert();
  }, []);

  const submit = (event) => {
    event.preventDefault();
    if (import.meta.env.VITE_DEMO_MODE === 'true') {
      window.alert('Đây là bản demo. Yêu cầu đặt bàn không được gửi.');
      return;
    }
    const data = new FormData(event.currentTarget);
    const branch = branches.find((item) => String(item.id) === data.get('branch'));
    const subject = encodeURIComponent('Yêu cầu đặt bàn Aurelis');
    const body = encodeURIComponent(
      `Xin chào Aurelis,\n\nTôi muốn đặt bàn:\nHọ tên: ${data.get('name')}\nĐiện thoại: ${data.get('phone')}\nCửa hàng: ${branch?.name || 'Aurelis'}\nNgày: ${data.get('date')}\nGiờ: ${data.get('time')}\nSố khách: ${data.get('guests')}\nGhi chú: ${data.get('note') || 'Không có'}\n\nVui lòng xác nhận giúp tôi.`,
    );
    window.location.href = `mailto:hello@aureliscoffee.com?subject=${subject}&body=${body}`;
    setSent(true);
  };

  return (
    <div ref={pageRef} className="rv-page">
      <div className="hm-container rv-grid">
        {/* Left Sticky Visual */}
        <section className="rv-visual-col">
          <div className="rv-visual-frame">
            <img
              className="rv-visual-img"
              src={heroImage || defaultVisual}
              alt="Bàn cà phê trong không gian Aurelis"
            />
            <div className="rv-visual-shade" />
            <div className="rv-visual-copy">
              <span className="hm-eyebrow is-light">A TABLE FOR YOUR MOMENT</span>
              <h1 className="brand-display">
                Một chỗ ngồi
                <br />
                <em>đúng lúc.</em>
              </h1>
              <p>
                Gặp gỡ thân tình hay chút thời gian dành riêng cho mình — chúng tôi luôn vui lòng
                chuẩn bị góc ngồi êm ái nhất.
              </p>
              <span className="rv-hours-pill">
                <Clock3 size={14} /> Mỗi ngày · 07:00 – 22:00
              </span>
            </div>
          </div>

          <div className="rv-highlights">
            {HIGHLIGHTS.map((item, idx) => {
              const Icon = item.icon;
              return (
                <div className="rv-highlight-item rv-stagger" key={idx}>
                  <span className="pd-tasting-icon">
                    <Icon size={15} />
                  </span>
                  <div>
                    <strong>{item.title}</strong>
                    <small>{item.desc}</small>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Right Editorial Form */}
        <section className="rv-form-col">
          <div className="rv-form-card">
            <div className="rv-form-heading rv-stagger">
              <span className="hm-eyebrow">AURELIS COFFEE HOUSE</span>
              <h2 className="brand-display">Đặt bàn trước.</h2>
              <p>Để lại thông tin, đội ngũ Aurelis sẽ sớm liên hệ xác nhận chỗ ngồi cho bạn.</p>
            </div>

            {sent && (
              <div className="rv-notice">
                <CheckCircle2 size={18} />
                <span>
                  Yêu cầu đã được chuẩn bị trong ứng dụng email. Vui lòng gửi email để Aurelis xác
                  nhận bàn.
                </span>
              </div>
            )}

            <form className="rv-form" onSubmit={submit}>
              <label className="rv-field rv-stagger">
                <span>Họ và tên</span>
                <input name="name" required autoComplete="name" placeholder="Tên của bạn" />
              </label>

              <label className="rv-field rv-stagger">
                <span>Số điện thoại</span>
                <input
                  name="phone"
                  required
                  type="tel"
                  autoComplete="tel"
                  placeholder="09xx xxx xxx"
                />
              </label>

              <label className="rv-field rv-stagger">
                <span>Cửa hàng</span>
                <select name="branch" required defaultValue="">
                  <option value="" disabled>
                    Chọn cửa hàng Aurelis
                  </option>
                  {branches.map((b) => (
                    <option value={b.id} key={b.id}>
                      {b.name}
                    </option>
                  ))}
                </select>
              </label>

              <div className="rv-field-row rv-stagger">
                <label className="rv-field">
                  <span>
                    <CalendarDays size={14} /> Ngày
                  </span>
                  <input type="date" name="date" min={today} defaultValue={today} required />
                </label>

                <label className="rv-field">
                  <span>
                    <Clock3 size={14} /> Giờ
                  </span>
                  <select name="time" defaultValue="09:00">
                    {Array.from(
                      { length: 16 },
                      (_, i) => `${String(i + 7).padStart(2, '0')}:00`,
                    ).map((t) => (
                      <option key={t}>{t}</option>
                    ))}
                  </select>
                </label>
              </div>

              <label className="rv-field rv-stagger">
                <span>
                  <Users size={14} /> Số khách
                </span>
                <select name="guests" defaultValue="2">
                  {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => (
                    <option key={n} value={n}>
                      {n} khách
                    </option>
                  ))}
                </select>
              </label>

              <label className="rv-field rv-stagger">
                <span>
                  Ghi chú <small>(không bắt buộc)</small>
                </span>
                <textarea name="note" rows="3" placeholder="Dịp đặc biệt, yêu cầu chỗ ngồi yên tĩnh..." />
              </label>

              <div className="rv-submit-wrap rv-stagger">
                <MagneticButton className="pd-add-wrap" strength={0.14}>
                  <button className="pd-add-btn" type="submit">
                    <span>Gửi yêu cầu đặt bàn</span>
                    <ArrowRight size={16} />
                  </button>
                </MagneticButton>
              </div>

              <p className="rv-footnote rv-stagger">
                Yêu cầu của bạn chỉ được xác nhận sau khi cửa hàng liên hệ lại.
              </p>
            </form>
          </div>
        </section>
      </div>
    </div>
  );
}
