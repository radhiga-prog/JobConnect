import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { getApiError, loginUser } from '../services/api.js';

export default function Login({ onLogin }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const navigate = useNavigate();

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      const user = await loginUser({
      email: email.trim(),
      password,
      });

      console.log('Login successful:', user);
      console.log(
        'Saved token:',
        localStorage.getItem('jobconnect_access_token')
      );

      if (onLogin) {
        onLogin(user);
      }

      navigate('/company-dashboard');
    } catch (requestError) {
      console.error('Login error:', requestError.response?.data || requestError);
      setError(getApiError(requestError));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="auth-page">
      <section className="auth-card">
        <div className="auth-icon">
          <i className="bi bi-person-check" />
        </div>

        <span className="eyebrow">Welcome back</span>

        <h1 className="h2 mt-2">Log in to JobConnect</h1>

        <p className="text-secondary mb-4">
          Login to manage your JobConnect account.
        </p>

        {error && (
          <div className="alert alert-danger" role="alert">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="mb-3">
            <label className="form-label" htmlFor="login-email">
              Email address
            </label>

            <input
              autoComplete="email"
              className="form-control form-control-lg"
              id="login-email"
              onChange={(event) => setEmail(event.target.value)}
              required
              type="email"
              value={email}
            />
          </div>

          <div className="mb-4">
            <label className="form-label" htmlFor="login-password">
              Password
            </label>

            <input
              autoComplete="current-password"
              className="form-control form-control-lg"
              id="login-password"
              onChange={(event) => setPassword(event.target.value)}
              required
              type="password"
              value={password}
            />
          </div>

          <button
            className="btn btn-primary btn-lg w-100"
            disabled={submitting}
            type="submit"
          >
            {submitting ? 'Signing in...' : 'Log in'}
          </button>
        </form>

        <p className="text-center text-secondary mt-4 mb-0">
          New to JobConnect? <Link to="/register">Create an account</Link>
        </p>
      </section>
    </main>
  );
}
