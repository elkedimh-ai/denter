import React, { useState, useRef } from 'react';
import { Lock, UserCheck, UserPlus, AlertCircle, CheckCircle2, KeyRound } from 'lucide-react';
import { api } from '../../services/api';
import { supabase, isSupabaseConfigured } from '../../lib/supabase';

interface PinGateProps {
  onAuthenticated: () => void;
}

const CORRECT_PIN = '1234';
const PIN_SLOT_IDS = ['slot-1', 'slot-2', 'slot-3', 'slot-4'];

type StatusType = 'idle' | 'success' | 'pending' | 'rejected' | 'error';

interface StatusState {
  type: StatusType;
  message: string;
}

interface StatusAlertProps {
  status: StatusState;
}

const StatusAlert: React.FC<StatusAlertProps> = ({ status }) => {
  if (status.type === 'idle') return null;

  if (status.type === 'pending') {
    return (
      <div className="w-full mb-6 p-4 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-400 flex items-start gap-3 text-xs">
        <UserCheck className="w-5 h-5 flex-shrink-0 mt-0.5 text-amber-400" />
        <div>
          <p className="font-bold text-sm">Account Pending Approval</p>
          <p className="mt-0.5">{status.message || 'Your registration is submitted and pending admin approval.'}</p>
        </div>
      </div>
    );
  }

  if (status.type === 'rejected') {
    return (
      <div className="w-full mb-6 p-4 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-400 flex items-start gap-3 text-xs">
        <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5 text-rose-400" />
        <div>
          <p className="font-bold text-sm">Account Rejected</p>
          <p className="mt-0.5">{status.message || 'Account application was rejected by administrator.'}</p>
        </div>
      </div>
    );
  }

  if (status.type === 'success') {
    return (
      <div className="w-full mb-6 p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 flex items-start gap-3 text-xs">
        <CheckCircle2 className="w-5 h-5 flex-shrink-0 mt-0.5 text-emerald-400" />
        <div>
          <p className="font-bold text-sm">Registration Submitted</p>
          <p className="mt-0.5">{status.message}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full mb-6 p-4 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 flex items-start gap-3 text-xs">
      <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5 text-red-400" />
      <div>
        <p className="font-bold text-sm">Authentication Error</p>
        <p className="mt-0.5">{status.message}</p>
      </div>
    </div>
  );
};

interface LoginFormProps {
  onAuthenticated: () => void;
  setStatus: (status: StatusState) => void;
}

const LoginForm: React.FC<LoginFormProps> = ({ onAuthenticated, setStatus }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus({ type: 'idle', message: '' });
    setLoading(true);

    if (!isSupabaseConfigured) {
      sessionStorage.setItem('denter_admin_auth', 'true');
      onAuthenticated();
      return;
    }

    try {
      const { data, error } = await api.loginAdmin({ email, password });
      if (error) {
        const errLower = error.toLowerCase();
        if (errLower.includes('pending')) {
          setStatus({ type: 'pending', message: 'Account is pending admin approval' });
        } else if (errLower.includes('rejected')) {
          setStatus({ type: 'rejected', message: 'Account has been rejected' });
        } else {
          setStatus({ type: 'error', message: error });
        }
      } else if (data && data.session) {
        // Hydrate Supabase auth client with active session token
        const { error: setSessionErr } = await supabase.auth.setSession({
          access_token: data.session.access_token,
          refresh_token: data.session.refresh_token,
        });

        if (setSessionErr) {
          setStatus({ type: 'error', message: `Auth session hydration failed: ${setSessionErr.message}` });
          return;
        }

        sessionStorage.setItem('denter_admin_auth', 'true');
        window.dispatchEvent(new CustomEvent('denter_auth_changed'));
        onAuthenticated();
      } else {
        setStatus({ type: 'error', message: 'Login failed. Invalid credentials.' });
      }
    } catch (err) {
      setStatus({ type: 'error', message: err instanceof Error ? err.message : 'An unexpected error occurred.' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="w-full space-y-4">
      <div>
        <label htmlFor="login-email" className="block text-xs font-medium text-[var(--text-muted)] mb-1">
          Email Address
        </label>
        <input
          id="login-email"
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="delegate@denter.edu"
          className="w-full py-2.5 px-3.5 bg-[var(--bg-card)] border border-[var(--bg-glass-border)] rounded-xl text-sm text-[var(--text-primary)] focus:outline-none focus:border-amber-500 transition-colors"
        />
      </div>

      <div>
        <label htmlFor="login-password" className="block text-xs font-medium text-[var(--text-muted)] mb-1">
          Password
        </label>
        <input
          id="login-password"
          type="password"
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="••••••••"
          className="w-full py-2.5 px-3.5 bg-[var(--bg-card)] border border-[var(--bg-glass-border)] rounded-xl text-sm text-[var(--text-primary)] focus:outline-none focus:border-amber-500 transition-colors"
        />
      </div>

      <button
        type="submit"
        disabled={loading || !email || !password}
        className="w-full py-3 px-4 bg-amber-500 hover:bg-amber-600 text-white font-semibold text-sm rounded-xl transition-colors shadow-md focus:outline-none focus:ring-2 focus:ring-amber-500 disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {loading ? 'Authenticating...' : 'Sign In'}
      </button>
    </form>
  );
};

interface RegisterFormProps {
  setStatus: (status: StatusState) => void;
}

const RegisterForm: React.FC<RegisterFormProps> = ({ setStatus }) => {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus({ type: 'idle', message: '' });
    setLoading(true);

    if (!isSupabaseConfigured) {
      setStatus({ type: 'success', message: 'Registration submitted! Account pending admin approval.' });
      setLoading(false);
      return;
    }

    try {
      const { error } = await api.registerDelegate({
        email,
        password,
        full_name: fullName,
      });

      if (error) {
        const errLower = error.toLowerCase();
        if (errLower.includes('pending')) {
          setStatus({ type: 'success', message: 'Registration submitted! Account pending admin approval.' });
        } else {
          setStatus({ type: 'error', message: error });
        }
      } else {
        setStatus({ type: 'success', message: 'Registration submitted! Account pending admin approval.' });
        setEmail('');
        setPassword('');
        setFullName('');
      }
    } catch (err) {
      setStatus({ type: 'error', message: err instanceof Error ? err.message : 'Registration failed.' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="w-full space-y-4">
      <div>
        <label htmlFor="reg-fullname" className="block text-xs font-medium text-[var(--text-muted)] mb-1">
          Full Name
        </label>
        <input
          id="reg-fullname"
          type="text"
          required
          value={fullName}
          onChange={(e) => setFullName(e.target.value)}
          placeholder="Dr. Jane Doe"
          className="w-full py-2.5 px-3.5 bg-[var(--bg-card)] border border-[var(--bg-glass-border)] rounded-xl text-sm text-[var(--text-primary)] focus:outline-none focus:border-amber-500 transition-colors"
        />
      </div>

      <div>
        <label htmlFor="reg-email" className="block text-xs font-medium text-[var(--text-muted)] mb-1">
          Email Address
        </label>
        <input
          id="reg-email"
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="delegate@denter.edu"
          className="w-full py-2.5 px-3.5 bg-[var(--bg-card)] border border-[var(--bg-glass-border)] rounded-xl text-sm text-[var(--text-primary)] focus:outline-none focus:border-amber-500 transition-colors"
        />
      </div>

      <div>
        <label htmlFor="reg-password" className="block text-xs font-medium text-[var(--text-muted)] mb-1">
          Password
        </label>
        <input
          id="reg-password"
          type="password"
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="••••••••"
          className="w-full py-2.5 px-3.5 bg-[var(--bg-card)] border border-[var(--bg-glass-border)] rounded-xl text-sm text-[var(--text-primary)] focus:outline-none focus:border-amber-500 transition-colors"
        />
      </div>

      <button
        type="submit"
        disabled={loading || !email || !password || !fullName}
        className="w-full py-3 px-4 bg-amber-500 hover:bg-amber-600 text-white font-semibold text-sm rounded-xl transition-colors shadow-md focus:outline-none focus:ring-2 focus:ring-amber-500 disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {loading ? 'Submitting...' : 'Register Delegate'}
      </button>
    </form>
  );
};

interface PinFormProps {
  onAuthenticated: () => void;
  setStatus: (status: StatusState) => void;
}

const PinForm: React.FC<PinFormProps> = ({ onAuthenticated, setStatus }) => {
  const [pin, setPin] = useState(['', '', '', '']);
  const pinInputRefs = useRef<(HTMLInputElement | null)[]>([]);

  const handlePinChange = (index: number, value: string) => {
    if (!/^\d*$/.test(value)) return;
    const newPin = [...pin];
    newPin[index] = value.slice(-1);
    setPin(newPin);
    setStatus({ type: 'idle', message: '' });
    if (value && index < 3) {
      pinInputRefs.current[index + 1]?.focus();
    }
  };

  const handlePinKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !pin[index] && index > 0) {
      pinInputRefs.current[index - 1]?.focus();
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const enteredPin = pin.join('');
    if (enteredPin === CORRECT_PIN) {
      sessionStorage.setItem('denter_admin_auth', 'true');
      onAuthenticated();
    } else {
      setStatus({ type: 'error', message: 'Invalid Admin PIN code.' });
      setPin(['', '', '', '']);
      pinInputRefs.current[0]?.focus();
    }
  };

  return (
    <form onSubmit={handleSubmit} className="w-full flex flex-col items-center space-y-4">
      <p className="text-xs text-[var(--text-muted)] text-center mb-2">
        Enter 4-digit emergency security code
      </p>
      <div className="flex gap-3 justify-center mb-2">
        {PIN_SLOT_IDS.map((slotId, index) => (
          <input
            key={slotId}
            ref={(el) => { pinInputRefs.current[index] = el; }}
            type="password"
            inputMode="numeric"
            autoComplete="one-time-code"
            maxLength={2}
            value={pin[index]}
            onChange={(e) => handlePinChange(index, e.target.value)}
            onKeyDown={(e) => handlePinKeyDown(index, e)}
            className="w-12 h-14 text-center text-xl font-mono bg-[var(--bg-card)] border-2 rounded-xl text-[var(--text-primary)] border-[var(--bg-glass-border)] focus:border-amber-500 focus:outline-none transition-colors"
            aria-label={`Digit ${index + 1}`}
          />
        ))}
      </div>

      <button
        type="submit"
        disabled={pin.some((d) => !d)}
        className="w-full py-3 px-4 bg-amber-500 hover:bg-amber-600 text-white font-semibold text-sm rounded-xl transition-colors shadow-md focus:outline-none focus:ring-2 focus:ring-amber-500 disabled:opacity-50 disabled:cursor-not-allowed"
      >
        Authenticate PIN
      </button>
    </form>
  );
};

export const PinGate: React.FC<PinGateProps> = ({ onAuthenticated }) => {
  const [tab, setTab] = useState<'login' | 'register' | 'pin'>('login');
  const [status, setStatus] = useState<StatusState>({ type: 'idle', message: '' });

  const switchTab = (newTab: 'login' | 'register' | 'pin') => {
    setTab(newTab);
    setStatus({ type: 'idle', message: '' });
  };

  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[var(--bg-primary)] px-4">
      <div className="glass-card p-8 max-w-md w-full flex flex-col items-center transition-colors shadow-2xl">
        
        {/* Header */}
        <div className="flex items-center gap-3 mb-6">
          <h1 className="text-2xl font-bold tracking-tight text-[var(--text-primary)]">
            Denter
          </h1>
          <span className="glass-pill px-2.5 py-0.5 text-xs font-bold text-amber-500 uppercase tracking-wider font-mono border-amber-500/20">
            Admin Suite
          </span>
        </div>

        {/* Tab Selection */}
        <div className="flex w-full p-1 mb-6 rounded-xl bg-[var(--bg-card)] border border-[var(--bg-glass-border)] text-xs font-medium">
          <button
            type="button"
            onClick={() => switchTab('login')}
            className={`flex-1 py-2 px-3 rounded-lg transition-colors flex items-center justify-center gap-1.5 ${
              tab === 'login'
                ? 'bg-amber-500 text-white font-semibold shadow-md'
                : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
            }`}
          >
            <Lock className="w-3.5 h-3.5" />
            <span>Sign In</span>
          </button>
          <button
            type="button"
            onClick={() => switchTab('register')}
            className={`flex-1 py-2 px-3 rounded-lg transition-colors flex items-center justify-center gap-1.5 ${
              tab === 'register'
                ? 'bg-amber-500 text-white font-semibold shadow-md'
                : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
            }`}
          >
            <UserPlus className="w-3.5 h-3.5" />
            <span>Register Delegate</span>
          </button>
        </div>

        {/* Status Alerts */}
        <StatusAlert status={status} />

        {/* Tab Content */}
        {tab === 'login' && <LoginForm onAuthenticated={onAuthenticated} setStatus={setStatus} />}
        {tab === 'register' && <RegisterForm setStatus={setStatus} />}
        {tab === 'pin' && <PinForm onAuthenticated={onAuthenticated} setStatus={setStatus} />}

        {/* Footer PIN toggle link */}
        {tab !== 'pin' && (
          <button
            type="button"
            onClick={() => switchTab('pin')}
            className="mt-6 text-xs text-[var(--text-muted)] hover:text-amber-500 flex items-center gap-1 transition-colors"
          >
            <KeyRound className="w-3.5 h-3.5" />
            <span>Use Emergency PIN Access</span>
          </button>
        )}

      </div>
    </div>
  );
};
