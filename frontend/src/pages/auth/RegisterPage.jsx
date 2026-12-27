import { Alert, Button, Input } from 'antd';
import { ArrowLeft, ArrowRight, BookOpen, LockKeyhole, Mail, Phone, UserRound } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import BrandLogo from '../../components/common/BrandLogo';
import MagneticButton from '../../components/common/MagneticButton';
import { useAuth } from '../../context/AuthContext';
import { ensureGsapRegistered, gsap, prefersReducedMotion } from '../../motion/gsapSetup';
import { authService } from '../../services/authService';

export default function RegisterPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const pageRef = useRef(null);

  const [form, setForm] = useState({
    fullName: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const root = pageRef.current;
    if (!root || prefersReducedMotion()) return undefined;
    ensureGsapRegistered();

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ delay: 0.05 });
      tl.fromTo('.au-bg-img', { scale: 1.12 }, { scale: 1.02, duration: 1.4, ease: 'power2.out' })
        .fromTo(
          '.au-line-inner',
          { yPercent: 112, opacity: 0 },
          { yPercent: 0, opacity: 1, duration: 0.85, stagger: 0.11, ease: 'power4.out' },
          '-=1.15',
        )
        .fromTo(
          '.au-stagger',
          { y: 18, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.6,
            stagger: 0.055,
            ease: 'power3.out',
            clearProps: 'transform,opacity',
          },
          '-=0.82',
        );
    }, root);

    return () => ctx.revert();
  }, []);

  const change = (key) => (event) =>
    setForm((current) => ({ ...current, [key]: event.target.value }));

  const submit = async (event) => {
    event.preventDefault();
    setError('');
    if (form.password !== form.confirmPassword) {
      setError('Mật khẩu xác nhận chưa trùng khớp.');
      return;
    }
    setLoading(true);
    try {
      await authService.register({
        fullName: form.fullName.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        password: form.password,
      });
      await login(form.email.trim(), form.password, true);
      navigate('/account', { replace: true });
    } catch (err) {
      setError(err.response?.data?.message || 'Chưa thể tạo tài khoản. Vui lòng thử lại.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main ref={pageRef} className="au-shell">
      <section className="au-showcase" aria-label="Aurelis Coffee">
        <img
          className="au-bg-img"
          src="https://images.unsplash.com/photo-1445116572660-236099ec97a0?auto=format&fit=crop&w=1600&q=90"
          alt="Quầy cà phê thủ công Aurelis"
        />
        <div className="au-showcase-shade" />
        <div className="mn-hero-glow" />
        <div className="hm-hero-grain" />

        <Link to="/" className="au-showcase-brand">
          <BrandLogo light />
        </Link>

        <div className="au-showcase-copy">
          <span className="hm-eyebrow is-light">
            <BookOpen size={12} /> YOUR AURELIS STORY BEGINS HERE
          </span>
          <h2 className="brand-display">
            <span className="hm-hero-line">
              <span className="au-line-inner">Tạo một tài khoản.</span>
            </span>
            <span className="hm-hero-line">
              <span className="au-line-inner">
                <em>Giữ lại những</em>
              </span>
            </span>
            <span className="hm-hero-line">
              <span className="au-line-inner">điều mình yêu.</span>
            </span>
          </h2>
          <p>Tích điểm từ mỗi lần ghé thăm và nhận những ưu đãi dành riêng cho bạn.</p>
        </div>

        <div className="au-showcase-foot">
          <span>EST. 2026</span>
          <span>VIETNAM · SLOW COFFEE</span>
        </div>
      </section>

      <section className="au-panel">
        <div className="au-mobile-top">
          <Link to="/" aria-label="Về trang chủ Aurelis">
            <BrandLogo />
          </Link>
          <Link to="/" className="au-back-chip">
            <ArrowLeft size={13} /> Trang chủ
          </Link>
        </div>

        <div className="au-card au-card-wide">
          <div className="au-kicker au-stagger">
            <span /> MỘT ĐIỀU NHỎ ĐẸP BẮT ĐẦU
          </div>
          <h1 className="brand-display au-stagger">Trở thành một phần.</h1>
          <p className="au-intro au-stagger">Tạo tài khoản Aurelis của bạn chỉ trong vài bước.</p>

          {error && <Alert className="auth-alert" type="error" showIcon message={error} />}

          <form className="auth-form auth-register-form" onSubmit={submit}>
            <div className="au-stagger">
              <label className="auth-label" htmlFor="register-name">
                Họ và tên
              </label>
              <Input
                id="register-name"
                className="au-input"
                size="large"
                prefix={<UserRound size={16} />}
                autoComplete="name"
                placeholder="Tên của bạn"
                value={form.fullName}
                onChange={change('fullName')}
                required
                minLength={2}
                maxLength={120}
              />
            </div>

            <div className="au-stagger">
              <label className="auth-label" htmlFor="register-email">
                Địa chỉ email
              </label>
              <Input
                id="register-email"
                className="au-input"
                size="large"
                prefix={<Mail size={16} />}
                type="email"
                autoComplete="email"
                placeholder="ten@email.com"
                value={form.email}
                onChange={change('email')}
                required
              />
            </div>

            <div className="au-stagger">
              <label className="auth-label" htmlFor="register-phone">
                Số điện thoại <span className="auth-quiet">(không bắt buộc)</span>
              </label>
              <Input
                id="register-phone"
                className="au-input"
                size="large"
                prefix={<Phone size={16} />}
                type="tel"
                autoComplete="tel"
                placeholder="090 123 4567"
                value={form.phone}
                onChange={change('phone')}
              />
            </div>

            <div className="au-stagger">
              <label className="auth-label" htmlFor="register-password">
                Tạo mật khẩu
              </label>
              <Input.Password
                id="register-password"
                className="au-input"
                size="large"
                prefix={<LockKeyhole size={16} />}
                autoComplete="new-password"
                placeholder="Ít nhất 8 ký tự"
                value={form.password}
                onChange={change('password')}
                required
                minLength={8}
              />
            </div>

            <div className="au-stagger">
              <label className="auth-label" htmlFor="register-confirm">
                Xác nhận mật khẩu
              </label>
              <Input.Password
                id="register-confirm"
                className="au-input"
                size="large"
                prefix={<LockKeyhole size={16} />}
                autoComplete="new-password"
                placeholder="Nhập lại mật khẩu"
                value={form.confirmPassword}
                onChange={change('confirmPassword')}
                required
                minLength={8}
              />
            </div>

            <p className="auth-consent au-stagger">
              Bằng việc tạo tài khoản, bạn đồng ý với điều khoản sử dụng và chính sách bảo mật của
              Aurelis Coffee.
            </p>

            <div className="au-stagger">
              <MagneticButton className="pd-add-wrap" strength={0.12}>
                <Button htmlType="submit" loading={loading} className="au-submit" size="large">
                  Tạo tài khoản <ArrowRight size={16} />
                </Button>
              </MagneticButton>
            </div>
          </form>

          <p className="auth-switch au-stagger" style={{ marginTop: 22 }}>
            Đã có tài khoản?{' '}
            <Link to="/login">
              Đăng nhập <ArrowRight size={14} />
            </Link>
          </p>
        </div>

        <footer className="au-panel-footer">
          <Link to="/">← Trở về trang chủ</Link>
          <span>© 2026 Aurelis Coffee</span>
        </footer>
      </section>
    </main>
  );
}
