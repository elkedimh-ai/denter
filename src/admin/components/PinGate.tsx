import React, { useState, useRef, useEffect } from 'react';
import { Lock } from 'lucide-react';

interface PinGateProps {
  onAuthenticated: () => void;
}

const CORRECT_PIN = '1234';

export const PinGate: React.FC<PinGateProps> = ({ onAuthenticated }) => {
  const [pin, setPin] = useState(['', '', '', '']);
  const [error, setError] = useState(false);
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  useEffect(() => {
    // Focus first input on mount
    if (inputRefs.current[0]) {
      inputRefs.current[0].focus();
    }
  }, []);

  const handleChange = (index: number, value: string) => {
    if (!/^\d*$/.test(value)) return;

    const newPin = [...pin];
    // Keep only the last character entered
    newPin[index] = value.slice(-1);
    setPin(newPin);
    setError(false);

    // Auto-advance
    if (value && index < 3) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !pin[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    } else if (e.key === 'Enter') {
      handleSubmit(e);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const enteredPin = pin.join('');
    
    if (enteredPin === CORRECT_PIN) {
      sessionStorage.setItem('denter_admin_auth', 'true');
      onAuthenticated();
    } else {
      setError(true);
      setPin(['', '', '', '']);
      if (inputRefs.current[0]) {
        inputRefs.current[0].focus();
      }
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[var(--bg-primary)] px-4">
      <div className={`glass-card p-8 max-w-sm w-full flex flex-col items-center transition-transform ${error ? 'animate-[shake_0.5s_ease-in-out]' : ''}`}>
        <div className="flex items-center gap-3 mb-8">
          <h1 className="text-2xl font-bold tracking-tight text-[var(--text-primary)]">
            Denter
          </h1>
          <span className="glass-pill px-2 py-0.5 text-xs font-bold text-amber-500 uppercase tracking-wider font-mono border-amber-500/20">
            Admin
          </span>
        </div>

        <div className="mb-6 rounded-full bg-amber-500/10 p-4">
          <Lock className="w-8 h-8 text-amber-500" />
        </div>
        
        <h2 className="text-xl font-semibold text-[var(--text-primary)] mb-2">
          Enter Admin PIN
        </h2>
        <p className="text-sm text-[var(--text-muted)] mb-8 text-center">
          Restricted access. Please enter your 4-digit security code.
        </p>

        <form onSubmit={handleSubmit} className="flex flex-col items-center w-full">
          <div className="flex gap-4 justify-center mb-8">
            {pin.map((digit, index) => (
              <input
                key={index}
                ref={(el) => { inputRefs.current[index] = el; }}
                type="password"
                inputMode="numeric"
                autoComplete="one-time-code"
                maxLength={2}
                value={digit}
                onChange={(e) => handleChange(index, e.target.value)}
                onKeyDown={(e) => handleKeyDown(index, e)}
                className={`w-14 h-16 text-center text-2xl font-mono bg-[var(--bg-card)] border-2 rounded-xl text-[var(--text-primary)] focus:outline-none focus:ring-0 transition-colors ${error ? 'border-red-500/50 focus:border-red-500' : 'border-[var(--bg-glass-border)] focus:border-amber-500'}`}
                aria-label={`Digit ${index + 1}`}
              />
            ))}
          </div>

          <button
            type="submit"
            className="w-full py-3 px-4 bg-amber-500 hover:bg-amber-600 text-white font-medium rounded-xl transition-colors focus:outline-none focus:ring-2 focus:ring-amber-500 focus:ring-offset-2 focus:ring-offset-[var(--bg-primary)] disabled:opacity-50 disabled:cursor-not-allowed"
            disabled={pin.some(d => !d)}
          >
            Authenticate
          </button>
        </form>
      </div>

      <style>{`
        @keyframes shake {
          0%, 100% { transform: translateX(0); }
          20%, 60% { transform: translateX(-5px); }
          40%, 80% { transform: translateX(5px); }
        }
      `}</style>
    </div>
  );
};
