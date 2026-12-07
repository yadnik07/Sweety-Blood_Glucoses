
import { useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import {
  Activity,
  ArrowRight,
  Eye,
  EyeOff,
  HeartPulse,
  LockKeyhole,
  Mail,
  UserRound,
} from 'lucide-react';

import { useAuth } from '../context/AuthContext';

export default function AuthPage({ mode }) {
  const isRegister = mode === 'register';

  const { user, login, register } = useAuth();

  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
  });

  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  if (user) {
    return <Navigate to="/" replace />;
  }

  function update(field, value) {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');

    if (isRegister && !form.name.trim()) {
      setError('Please enter your name.');
      return;
    }

    if (!form.email.trim()) {
      setError('Please enter your email address.');
      return;
    }

    if (!form.password) {
      setError('Please enter your password.');
      return;
    }

    setSubmitting(true);

    try {
      if (isRegister) {
        await register({
          name: form.name.trim(),
          email: form.email.trim(),
          password: form.password,
        });
      } else {
        await login({
          email: form.email.trim(),
          password: form.password,
        });
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="auth-page">
      <section className="auth-visual">
        <div className="auth-visual-brand">
          <div className="brand-icon">
            <HeartPulse size={24} />
          </div>

          <div>
            <strong>Sweety</strong>
            <span>HEALTH TRACKER</span>
          </div>
        </div>

        <div className="auth-visual-content">
          <span className="welcome-tag">
            <Activity size={14} />
            YOUR HEALTH, YOUR JOURNEY
          </span>

          <h1>
            Small steps.
            <br />
            Healthier habits.
            <br />
            <span>Better awareness.</span>
          </h1>

          <p>
            A simple place to record your glucose readings,
            understand your patterns, and stay consistent.
          </p>

          <div className="auth-feature-list">
            <div>
              <span className="feature-check">✓</span>
              Track daily glucose readings
            </div>
            <div>
              <span className="feature-check">✓</span>
              Explore your personal reports
            </div>
            <div>
              <span className="feature-check">✓</span>
              Keep your records in one place
            </div>
          </div>
        </div>

        <div className="auth-decoration">
          <div className="auth-decoration-circle circle-a" />
          <div className="auth-decoration-circle circle-b" />
          <div className="auth-decoration-card">
            <Activity size={25} />
            <div>
              <strong>Stay consistent</strong>
              <span>Your progress starts here</span>
            </div>
          </div>
        </div>

        <p className="auth-visual-footer">
          A little care, every day.
        </p>
      </section>

      <section className="auth-form-side">
        <div className="auth-mobile-brand">
          <div className="brand-icon">
            <HeartPulse size={22} />
          </div>
          <strong>Sweety</strong>
        </div>

        <div className="auth-form-container">
          <div className="auth-form-heading">
            <span className="section-kicker">
              {isRegister ? 'GET STARTED' : 'WELCOME BACK'}
            </span>

            <h2>
              {isRegister ? 'Create your account' : 'Welcome back!'}
            </h2>

            <p>
              {isRegister
                ? 'Create an account to start tracking your readings.'
                : 'Sign in to continue your health journey.'}
            </p>
          </div>

          <form className="auth-form" onSubmit={handleSubmit} noValidate>
            {isRegister && (
              <label className="field-label">
                <span>Full name</span>
                <div className="auth-input">
                  <UserRound size={18} />
                  <input
                    type="text"
                    placeholder="Enter your name"
                    autoComplete="name"
                    value={form.name}
                    onChange={(event) =>
                      update('name', event.target.value)
                    }
                  />
                </div>
              </label>
            )}

            <label className="field-label">
              <span>Email address</span>
              <div className="auth-input">
                <Mail size={18} />
                <input
                  type="email"
                  placeholder="you@example.com"
                  autoComplete="email"
                  value={form.email}
                  onChange={(event) =>
                    update('email', event.target.value)
                  }
                />
              </div>
            </label>

            <label className="field-label">
              <span>Password</span>
              <div className="auth-input">
                <LockKeyhole size={18} />
                <input
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Enter your password"
                  autoComplete={
                    isRegister ? 'new-password' : 'current-password'
                  }
                  value={form.password}
                  onChange={(event) =>
                    update('password', event.target.value)
                  }
                />

                <button
                  type="button"
                  className="password-toggle"
                  onClick={() => setShowPassword((value) => !value)}
                  aria-label={
                    showPassword ? 'Hide password' : 'Show password'
                  }
                >
                  {showPassword ? (
                    <EyeOff size={18} />
                  ) : (
                    <Eye size={18} />
                  )}
                </button>
              </div>
            </label>

            {error && (
              <div className="form-error" role="alert">
                {error}
              </div>
            )}

            <button
              type="submit"
              className="primary-button auth-submit"
              disabled={submitting}
            >
              {submitting
                ? 'Please wait...'
                : isRegister
                  ? 'Create account'
                  : 'Sign in'}

              {!submitting && <ArrowRight size={18} />}
            </button>
          </form>

          <div className="auth-switch">
            {isRegister ? (
              <>
                Already have an account?
                <Link to="/login"> Sign in</Link>
              </>
            ) : (
              <>
                New to Sweety?
                <Link to="/register"> Create an account</Link>
              </>
            )}
          </div>

          <div className="auth-security-note">
            <LockKeyhole size={14} />
            Your account is protected with secure authentication.
          </div>
        </div>
      </section>
    </main>
  );
}
