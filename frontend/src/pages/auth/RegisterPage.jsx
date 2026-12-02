import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Eye, EyeOff, UserCheck, Shield } from 'lucide-react';
import { authService } from '../../services/authService';
import toast from 'react-hot-toast';
import { AuroraBackdrop, MailMindLogo } from './AuroraBackdrop';
import './AuthAurora.css';

export default function RegisterPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('assistant');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await authService.register(name, email, password, role);
      toast.success('Account created successfully! Please sign in.');
      navigate('/login');
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Registration failed.');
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
            Join
            <br />
            MailMind
          </h1>
          <p className="aurora-hero-subtitle">
            Elevate executive email workflows and start managing your inbox with autonomous precision.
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
            <h2 className="aurora-card-title">Create your account</h2>
            <p className="aurora-card-subtitle">Get started with your MailMind workspace.</p>
          </div>

          {error && <div className="aurora-error">{error}</div>}

          <form onSubmit={handleSubmit} className="aurora-form">
            <div>
              <label className="aurora-label">Full Name</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Sarah Jenkins"
                className="aurora-input"
              />
            </div>

            <div>
              <label className="aurora-label">Email Address</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="sarah@mailmind.ai"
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
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="At least 6 characters"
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

            <div>
              <label className="aurora-label">Select your role</label>
              <div className="aurora-role-grid">
                <div
                  onClick={() => setRole('assistant')}
                  className={`aurora-role-card ${role === 'assistant' ? 'selected' : ''}`}
                >
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '6px',
                      color: role === 'assistant' ? '#4f46e5' : '#0f172a',
                      fontWeight: 600,
                      fontSize: '12.5px',
                      marginBottom: '2px',
                    }}
                  >
                    <UserCheck size={14} />
                    Assistant
                  </div>
                  <div style={{ fontSize: '11px', color: '#64748b', lineHeight: 1.35 }}>
                    Triage &amp; draft AI replies
                  </div>
                </div>

                <div
                  onClick={() => setRole('client')}
                  className={`aurora-role-card ${role === 'client' ? 'selected' : ''}`}
                >
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '6px',
                      color: role === 'client' ? '#4f46e5' : '#0f172a',
                      fontWeight: 600,
                      fontSize: '12.5px',
                      marginBottom: '2px',
                    }}
                  >
                    <Shield size={14} />
                    Client
                  </div>
                  <div style={{ fontSize: '11px', color: '#64748b', lineHeight: 1.35 }}>
                    Executive attention queue
                  </div>
                </div>
              </div>
            </div>

            <button type="submit" disabled={loading} className="aurora-submit-btn">
              {loading ? 'Creating Account...' : 'Create Account'}
            </button>
          </form>

          <div className="aurora-card-footer">
            Already have an account?{' '}
            <Link to="/login" className="aurora-link">
              Log In
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
