// LoginPage ( /login ) — 로그인 / 회원가입 (보너스 3)
import { useState } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { useForm } from '../hooks/useForm.js';
import { useDocumentTitle } from '../hooks/useDocumentTitle.js';
import { validateAuth } from '../lib/validate.js';
import Card from '../components/ui/Card.jsx';
import Input from '../components/ui/Input.jsx';
import Button from '../components/ui/Button.jsx';
import Tabs from '../components/ui/Tabs.jsx';

const MODES = [
  { value: 'login', label: '로그인' },
  { value: 'signup', label: '회원가입' },
];

export default function LoginPage() {
  const [mode, setMode] = useState('login'); // 'login' | 'signup'
  const [notice, setNotice] = useState('');
  const { user, signIn, signUp } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from ?? '/tils';
  const isLogin = mode === 'login';
  useDocumentTitle(isLogin ? '로그인' : '회원가입');

  const { values, errors, submitting, submitError, handleChange, handleBlur, handleSubmit } = useForm({
    initialValues: { email: '', password: '' },
    validate: validateAuth,
    name: 'auth',
    onSubmit: async (form) => {
      if (isLogin) {
        await signIn(form);
        showToast('로그인했습니다.');
        navigate(from, { replace: true });
      } else {
        const { needsConfirm } = await signUp(form);
        if (needsConfirm) {
          setNotice('가입 확인 메일을 보냈습니다. 메일의 링크를 누른 뒤 로그인해 주세요.');
          setMode('login');
        } else {
          showToast('가입하고 로그인했습니다.');
          navigate(from, { replace: true });
        }
      }
    },
  });

  if (user && !submitting) return <Navigate to={from} replace />;

  return (
    <Card as="section" className="auth-card">
      <Tabs items={MODES} value={mode} onChange={setMode} label="로그인 방식" />
      <h1>{isLogin ? '로그인' : '회원가입'}</h1>
      {location.state?.from && <p className="muted">로그인하면 {location.state.from} 화면으로 이동합니다.</p>}
      {notice && <p className="form-info" role="status">{notice}</p>}
      <form onSubmit={handleSubmit} noValidate className="auth-form">
        {submitError && <div className="form-banner" role="alert">{submitError}</div>}
        <Input label="이메일" name="email" type="email" autoComplete="email" value={values.email} onChange={handleChange} onBlur={handleBlur} error={errors.email} disabled={submitting} />
        <Input label="비밀번호" name="password" type="password" autoComplete={isLogin ? 'current-password' : 'new-password'} value={values.password} onChange={handleChange} onBlur={handleBlur} error={errors.password} hint="6자 이상" disabled={submitting} />
        <Button type="submit" loading={submitting}>
          {submitting ? '확인 중…' : isLogin ? '로그인' : '가입하기'}
        </Button>
      </form>
    </Card>
  );
}
