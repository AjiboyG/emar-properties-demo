import { useState } from 'react';
import { Link, Outlet } from 'react-router-dom';
import Brand from '../../components/Brand.jsx';
import Icon from '../../lib/icons.jsx';
import { unlockAdmin, useAdminUnlocked } from '../../data/store.js';

export default function AdminGate() {
  const unlocked = useAdminUnlocked();
  const [code, setCode] = useState('');
  const [error, setError] = useState('');

  if (unlocked) return <Outlet />;

  function submit(event) {
    event.preventDefault();
    if (unlockAdmin(code)) {
      setError('');
      setCode('');
    } else {
      setError('Incorrect passcode. Check the code and try again.');
      setCode('');
    }
  }

  return (
    <div className="gate">
      <div className="gate-card">
        <Brand />
        <span className="gate-icon">
          <Icon name="lock" size={24} />
        </span>
        <h1 className="gate-title">Admin console</h1>
        <p className="gate-text">
          Enter the demo passcode to manage listings, enquiries and site settings for this showcase.
        </p>
        <form className="form" onSubmit={submit} noValidate>
          <div className="field">
            <label className="field-label" htmlFor="gate-code">
              Passcode
            </label>
            <input
              id="gate-code"
              type="password"
              inputMode="numeric"
              autoComplete="off"
              maxLength={8}
              value={code}
              onChange={(e) => {
                setCode(e.target.value);
                if (error) setError('');
              }}
              aria-invalid={Boolean(error)}
              aria-describedby={error ? 'gate-error' : 'gate-hint'}
              placeholder="Enter passcode"
              autoFocus
            />
            {error && (
              <span className="field-error" id="gate-error" role="alert">
                {error}
              </span>
            )}
          </div>
          <button type="submit" className="btn btn-primary btn-block">
            Unlock console
          </button>
        </form>
        <p className="gate-hint" id="gate-hint">
          Demo passcode: <strong>2468</strong>. The session is kept in this browser until you lock the console.
        </p>
        <Link to="/" className="text-link gate-back">
          <Icon name="chevron-left" size={16} /> Back to the public site
        </Link>
      </div>
    </div>
  );
}
