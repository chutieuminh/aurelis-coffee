import { Alert, Button, Input } from 'antd';
import {
  ArrowLeft,
  ArrowRight,
  ClipboardList,
  Coffee,
  Crown,
  LockKeyhole,
  LogOut,
  Mail,
  Phone,
  ShieldCheck,
  UserRound,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import BrandLogo from '../../components/common/BrandLogo';
import { useAuth } from '../../context/AuthContext';
import { ensureGsapRegistered, gsap, prefersReducedMotion } from '../../motion/gsapSetup';
import { authService } from '../../services/authService';

const membership = { MEMBER: 'Thành viên', SILVER: 'Bạc', GOLD: 'Vàng', PLATINUM: 'Bạch kim' };

export default function AccountPage() {
  const { user, updateUser, logout } = useAuth();
  const navigate = useNavigate();
  const pageRef = useRef(null);

  const [form, setForm] = useState({ fullName: user?.fullName || '', phone: user?.phone || '' });
  const [password, setPassword] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [profileState, setProfileState] = useState({ error: '', success: '', loading: false });
  const [passwordState, setPasswordState] = useState({ error: '', success: '', loading: false });
  const [logoutLoading, setLogoutLoading] = useState(false);

  useEffect(() => {
    setForm({ fullName: user?.fullName || '', phone: user?.phone || '' });
  }, [user]);

  useEffect(() => {
    const root = pageRef.current;
    if (!root || prefersReducedMotion()) return undefined;
    ensureGsapRegistered();

    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.ac-stagger',
        { y: 24, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.72,
          stagger: 0.08,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
        },
      );
    }, root);

    return () => ctx.revert();
  }, []);

  const updateField = (key) => (event) =>
    setForm((current) => ({ ...current, [key]: event.target.value }));
  const updatePassword = (key) => (event) =>
    setPassword((current) => ({ ...current, [key]: event.target.value }));

  const saveProfile = async (event) => {
    event.preventDefault();
    setProfileState({ error: '', success: '', loading: true });
    try {
      const nextUser = await authService.updateProfile({
        fullName: form.fullName.trim(),
        phone: form.phone.trim(),
      });
      updateUser(nextUser);
      setProfileState({
        error: '',
        success: 'Thông tin của bạn đã được cập nhật.',
        loading: false,
      });
    } catch (err) {
      setProfileState({
        error: err.response?.data?.message || 'Chưa thể lưu thông tin. Vui lòng thử lại.',
        success: '',
        loading: false,
      });
    }
  };

  const changePassword = async (event) => {
    event.preventDefault();
    if (password.newPassword !== password.confirmPassword) {
      setPasswordState({
        error: 'Mật khẩu mới xác nhận chưa trùng khớp.',
        success: '',
        loading: false,
      });
      return;
    }
    setPasswordState({ error: '', success: '', loading: true });
    try {
      await authService.changePassword({
        currentPassword: password.currentPassword,
        newPassword: password.newPassword,
      });
      setPassword({ currentPassword: '', newPassword: '', confirmPassword: '' });
      setPasswordState({
        error: '',
        success: 'Mật khẩu đã được thay đổi an toàn.',
        loading: false,
      });
    } catch (err) {
      setPasswordState({
        error: err.response?.data?.message || 'Chưa thể thay đổi mật khẩu.',
        success: '',
        loading: false,
      });
    }
  };

  const signOut = async () => {
    setLogoutLoading(true);
    await logout();
    navigate('/', { replace: true });
  };

  const points = Number(user?.points || 0).toLocaleString('vi-VN');
  const spend = Number(user?.totalSpending || 0).toLocaleString('vi-VN');

  return (
    <div ref={pageRef} className="ac-page">
      {/* Top Editorial Espresso Header */}
      <header className="ac-hero">
        <div className="hm-container ac-hero-inner">
          <div className="ac-top-nav">
            <Link to="/" aria-label="Về trang chủ Aurelis">
              <BrandLogo light />
            </Link>
            <div className="ac-quick-links">
              <Link to="/menu">Thực đơn</Link>
              <Link to="/orders">
                <ClipboardList size={14} /> Đơn hàng
              </Link>
              <Link to="/" className="ac-back-pill">
                <ArrowLeft size={13} /> Trang chủ
              </Link>
            </div>
          </div>

          <div className="ac-identity ac-stagger">
            <div className="ac-avatar">
              {(user?.fullName || 'A').trim().charAt(0).toUpperCase()}
            </div>
            <div>
              <span className="hm-eyebrow is-light">KHÔNG GIAN CỦA BẠN</span>
              <h1 className="brand-display">Xin chào, {user?.fullName || 'bạn'}.</h1>
              <p>
                Thành viên Aurelis từ{' '}
                {user?.createdAt ? new Date(user.createdAt).getFullYear() : '2026'}
              </p>
            </div>
          </div>
        </div>
      </header>

      <div className="hm-container ac-content">
        {/* Metallic Privilege Card */}
        <section className="ac-privilege ac-stagger">
          <div className="ac-privilege-copy">
            <div className="ac-privilege-brand">
              <Crown size={16} /> AURELIS PRIVILEGE
            </div>
            <h2 className="brand-display">
              Một chút thân quen,
              <br />
              <em>thêm nhiều điều đặc biệt.</em>
            </h2>
            <p>Mỗi lần ghé thăm là thêm một dấu ấn trong hành trình cà phê của bạn.</p>
            <span className="ac-privilege-tier">
              {membership[user?.membershipLevel] || 'Thành viên'} <span>·</span>{' '}
              {user?.customerCode || 'AURELIS MEMBER'}
            </span>
          </div>

          <div className="ac-privilege-stats">
            <div>
              <span>ĐIỂM TÍCH LŨY</span>
              <strong className="brand-display">{points}</strong>
              <small>điểm Aurelis</small>
            </div>
            <div>
              <span>TỔNG CHI TIÊU</span>
              <strong className="brand-display">
                {spend}
                <i> ₫</i>
              </strong>
              <small>cảm ơn bạn đã đồng hành</small>
            </div>
          </div>
        </section>

        {/* Main Profile & Security Grid */}
        <div className="ac-grid">
          <section className="ac-card ac-stagger">
            <div className="ac-card-head">
              <div className="pd-tasting-icon">
                <UserRound size={18} />
              </div>
              <div>
                <h2 className="brand-display">Thông tin cá nhân</h2>
                <p>Những thông tin giúp chúng tôi chăm sóc bạn tốt hơn.</p>
              </div>
            </div>

            {profileState.error && (
              <Alert className="account-alert" type="error" showIcon message={profileState.error} />
            )}
            {profileState.success && (
              <Alert
                className="account-alert"
                type="success"
                showIcon
                message={profileState.success}
              />
            )}

            <form className="account-form" onSubmit={saveProfile}>
              <label className="account-label" htmlFor="account-name">
                Họ và tên
              </label>
              <Input
                id="account-name"
                size="large"
                prefix={<UserRound size={16} />}
                value={form.fullName}
                onChange={updateField('fullName')}
                required
                minLength={2}
                maxLength={120}
              />

              <label className="account-label" htmlFor="account-email">
                Email đăng nhập
              </label>
              <Input
                id="account-email"
                size="large"
                prefix={<Mail size={16} />}
                value={user?.email || ''}
                disabled
              />

              <label className="account-label" htmlFor="account-phone">
                Số điện thoại
              </label>
              <Input
                id="account-phone"
                size="large"
                prefix={<Phone size={16} />}
                type="tel"
                autoComplete="tel"
                placeholder="Thêm số điện thoại"
                value={form.phone}
                onChange={updateField('phone')}
              />

              <Button className="ac-save-btn" htmlType="submit" loading={profileState.loading}>
                Lưu thay đổi <ArrowRight size={15} />
              </Button>
            </form>
          </section>

          <div className="ac-side-col">
            <section className="ac-card ac-stagger">
              <div className="ac-card-head">
                <div className="pd-tasting-icon">
                  <ShieldCheck size={18} />
                </div>
                <div>
                  <h2 className="brand-display">Bảo mật tài khoản</h2>
                  <p>Thay đổi mật khẩu định kỳ để an tâm hơn.</p>
                </div>
              </div>

              {passwordState.error && (
                <Alert
                  className="account-alert"
                  type="error"
                  showIcon
                  message={passwordState.error}
                />
              )}
              {passwordState.success && (
                <Alert
                  className="account-alert"
                  type="success"
                  showIcon
                  message={passwordState.success}
                />
              )}

              <form className="account-form" onSubmit={changePassword}>
                <label className="account-label" htmlFor="current-password">
                  Mật khẩu hiện tại
                </label>
                <Input.Password
                  id="current-password"
                  size="large"
                  prefix={<LockKeyhole size={16} />}
                  autoComplete="current-password"
                  value={password.currentPassword}
                  onChange={updatePassword('currentPassword')}
                  required
                  minLength={8}
                />

                <label className="account-label" htmlFor="new-password">
                  Mật khẩu mới
                </label>
                <Input.Password
                  id="new-password"
                  size="large"
                  prefix={<LockKeyhole size={16} />}
                  autoComplete="new-password"
                  value={password.newPassword}
                  onChange={updatePassword('newPassword')}
                  required
                  minLength={8}
                />

                <label className="account-label" htmlFor="confirm-password">
                  Xác nhận mật khẩu mới
                </label>
                <Input.Password
                  id="confirm-password"
                  size="large"
                  prefix={<LockKeyhole size={16} />}
                  autoComplete="new-password"
                  value={password.confirmPassword}
                  onChange={updatePassword('confirmPassword')}
                  required
                  minLength={8}
                />

                <Button
                  className="ac-save-btn is-secondary"
                  htmlType="submit"
                  loading={passwordState.loading}
                >
                  Cập nhật mật khẩu
                </Button>
              </form>
            </section>

            <section className="ac-note ac-stagger">
              <div className="pd-tasting-icon">
                <Coffee size={18} />
              </div>
              <div>
                <h3 className="brand-display">Hẹn gặp bạn tại Aurelis</h3>
                <p>Khám phá những hạt cà phê mới và theo dõi các đơn hàng gần đây của bạn.</p>
                <div className="ac-note-links">
                  <Link to="/menu">
                    Khám phá thực đơn <ArrowRight size={13} />
                  </Link>
                  <Link to="/orders">
                    Theo dõi đơn hàng <ArrowRight size={13} />
                  </Link>
                </div>
              </div>
            </section>
          </div>
        </div>

        <button
          type="button"
          className="ac-signout"
          onClick={signOut}
          disabled={logoutLoading}
        >
          <LogOut size={15} />
          <span>{logoutLoading ? 'Đang đăng xuất…' : 'Đăng xuất khỏi tài khoản'}</span>
          <ArrowRight size={14} />
        </button>
      </div>
    </div>
  );
}
