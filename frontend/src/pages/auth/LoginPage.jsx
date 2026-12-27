import { Alert, Button, Checkbox, Input } from 'antd';
import { ArrowLeft, ArrowRight, Coffee, LockKeyhole, Mail, ShieldCheck } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import BrandLogo from '../../components/common/BrandLogo';
import MagneticButton from '../../components/common/MagneticButton';
import { useAuth } from '../../context/AuthContext';
import { ensureGsapRegistered, gsap, prefersReducedMotion } from '../../motion/gsapSetup';

const destinations = {
  ADMIN: '/admin/dashboard',
  MANAGER: '/admin/dashboard',
  CASHIER: '/pos',
  BARISTA: '/barista',
  CUSTOMER: '/',
};

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const pageRef = useRef(null);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [remember, setRemember] = useState(true);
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
            duration: 0.62,
            stagger: 0.06,
            ease: 'power3.out',
            clearProps: 'transform,opacity',
          },
          '-=0.82',
        );
    }, root);

    return () => ctx.revert();
  }, []);

  const submit = async (event) => {
    event.preventDefault();
    setLoading(true);
    setError('');
    try {
      const user = await login(email.trim(), password, remember);
      const returnTo = location.state?.from;
      navigate(returnTo?.pathname || destinations[user.role] || '/', { replace: true });
    } catch (err) {
      setError(
        err.response?.data?.message ||
          'Đăng nhập chưa thành công. Vui lòng kiểm tra email và mật khẩu.',
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <main ref={pageRef} className="au-shell">
      <section className="au-showcase" aria-label="Aurelis Coffee">
        <img
          className="au-bg-img"
          src="https://images.unsplash.com/photo-1493857671505-72967e2e2760?auto=format&fit=crop&w=1600&q=90"
          alt="Không gian ấm áp tại Aurelis Coffee"
        />
        <div className="au-showcase-shade" />
        <div className="mn-hero-glow" />
        <div className="hm-hero-grain" />

        <Link to="/" className="au-showcase-brand">
          <BrandLogo light />
        </Link>

        <div className="au-showcase-copy">
          <span className="hm-eyebrow is-light">
            <Coffee size={12} /> A QUIETER KIND OF COFFEE
          </span>
          <h2 className="brand-display">
            <span className="hm-hero-line">
              <span className="au-line-inner">Một tách cà phê.</span>
            </span>
            <span className="hm-hero-line">
              <span className="au-line-inner">
                <em>Một khoảng lặng</em>
              </span>
            </span>
            <span className="hm-hero-line">
              <span className="au-line-inner">dành riêng cho bạn.</span>
            </span>
          </h2>
          <p>Hạt cà phê tuyển chọn, rang thủ công và những khoảnh khắc ở lại thật lâu.</p>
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

        <div className="au-card">
          <div className="au-kicker au-stagger">
            <span /> CHÀO MỪNG BẠN TRỞ LẠI
          </div>
          <h1 className="brand-display au-stagger">Thật vui khi gặp lại.</h1>
          <p className="au-intro au-stagger">Đăng nhập để tiếp tục hành trình cùng Aurelis.</p>

          {error && <Alert className="auth-alert" type="error" showIcon message={error} />}

          <form className="auth-form" onSubmit={submit}>
            <div className="au-stagger">
              <label className="auth-label" htmlFor="login-email">
                Địa chỉ email
              </label>
              <Input
                id="login-email"
                className="au-input"
                size="large"
                prefix={<Mail size={16} />}
                type="email"
                autoComplete="email"
                placeholder="ten@email.com"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                required
              />
            </div>

            <div className="au-stagger">
              <div className="auth-label-row">
                <label className="auth-label" htmlFor="login-password">
                  Mật khẩu
                </label>
                <span className="auth-quiet">Tối thiểu 8 ký tự</span>
              </div>
              <Input.Password
                id="login-password"
                className="au-input"
                size="large"
                prefix={<LockKeyhole size={16} />}
                autoComplete="current-password"
                placeholder="Nhập mật khẩu của bạn"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                required
                minLength={8}
              />
            </div>

            <div className="auth-options au-stagger">
              <Checkbox checked={remember} onChange={(event) => setRemember(event.target.checked)}>
                Ghi nhớ đăng nhập
              </Checkbox>
              <span className="auth-quiet">Bảo mật với Aurelis</span>
            </div>

            <div className="au-stagger">
              <MagneticButton className="pd-add-wrap" strength={0.12}>
                <Button htmlType="submit" loading={loading} className="au-submit" size="large">
                  Đăng nhập <ArrowRight size={16} />
                </Button>
              </MagneticButton>
            </div>
          </form>

          <div className="auth-divider au-stagger">
            <span /> <span>HOẶC</span> <span />
          </div>

          <p className="auth-switch au-stagger">
            Chưa có tài khoản?{' '}
            <Link to="/register">
              Tạo tài khoản <ArrowRight size={14} />
            </Link>
          </p>

          <div className="auth-secure au-stagger">
            <ShieldCheck size={15} /> Thông tin của bạn luôn được bảo vệ an toàn.
          </div>
        </div>

        <footer className="au-panel-footer">
          <Link to="/">← Trở về trang chủ</Link>
          <span>© 2026 Aurelis Coffee</span>
        </footer>
      </section>
    </main>
  );
}
