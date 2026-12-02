import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Eye, EyeOff, UserCheck, Shield } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { accountService } from '../../services/accountService';
import { AuroraBackdrop, MailMindLogo } from './AuroraBackdrop';
import './AuthAurora.css';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [activeDemo, setActiveDemo] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const { login } = useAuth();
  const navigate = useNavigate();

  const handleDemoFill = (roleKey, demoEmail, demoPass) => {
    setActiveDemo(roleKey);
    setEmail(demoEmail);
    setPassword(demoPass);
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const user = await login(email, password);
      if (user?.role === 'client') {
        navigate('/client/dashboard');
      } else {
        try {
          const accRes = await accountService.getAccounts();
          const accounts = accRes.data?.accounts || accRes.data || [];
          if (accounts.length === 0) {
            navigate('/onboarding');
          } else {
            navigate('/assistant/dashboard');
          }
        } catch {
          navigate('/assistant/dashboard');
        }
      }
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Login failed. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="aurora-page">
      <AuroraBackdrop />

      <div className="aurora-container">
        {/* Left Hero */}
        <div className="aurora-hero">
          <h1 className="aurora-hero-title">
            Welcome
            <br />
            Back
          </h1>
          <p className="aurora-hero-subtitle">
            Access your intelligent inbox workspace and continue managing with MailMind.
          </p>
          <div className="aurora-brand-lockup">
            <MailMindLogo variant="white" size={34} />
            <span>MailMind</span>
          </div>
        </div>

        {/* Right Floating Card */}
        <div className="aurora-card">
          <div className="aurora-card-header">
            <div className="aurora-logo-badge">
              <MailMindLogo variant="gradient" size={42} />
            </div>
            <h2 className="aurora-card-title">Log in to your account</h2>
            <p className="aurora-card-subtitle">Welcome back to MailMind.</p>
          </div>

          {/* Quick Demo Access */}
          <div className="aurora-demo-grid">
            <button
              type="button"
              onClick={() => handleDemoFill('assistant', 'assistant@demo.com', 'Demo1234!')}
              className={`aurora-demo-pill ${activeDemo === 'assistant' ? 'active' : ''}`}
            >
              <UserCheck size={15} />
              Demo Assistant
            </button>
            <button
              type="button"
              onClick={() => handleDemoFill('client', 'client@demo.com', 'Demo1234!')}
              className={`aurora-demo-pill ${activeDemo === 'client' ? 'active' : ''}`}
            >
              <Shield size={15} />
              Demo Client
            </button>
          </div>

          <div className="aurora-divider">Or log in with email</div>

          {error && <div className="aurora-error">{error}</div>}

          <form onSubmit={handleSubmit} className="aurora-form">
            <div>
              <label className="aurora-label">Email Address</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  setActiveDemo('');
                }}
                placeholder="example@mailmind.ai"
                className="aurora-input"
              />
            </div>

            <div>
              <label className="aurora-label">Password</label>
              <div className="aurora-input-wrap">
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    setActiveDemo('');
                  }}
                  placeholder="••••••••••••"
                  className="aurora-input with-icon"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="aurora-eye-btn"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <button type="submit" disabled={loading} className="aurora-submit-btn">
              {loading ? 'Logging in...' : 'Log In'}
            </button>
          </form>

          <div className="aurora-card-footer">
            Don&apos;t have an account?{' '}
            <Link to="/register" className="aurora-link">
              Sign Up
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
