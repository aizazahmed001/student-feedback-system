import { useState } from 'react';
import FeedbackList from './FeedbackList';

const ADMIN_PASSWORD = 'admin123';

export default function AdminPanel({ refresh }) {
  const [authed, setAuthed] = useState(false);
  const [pw, setPw] = useState('');
  const [err, setErr] = useState('');

  const login = (e) => {
    e.preventDefault();
    if (pw === ADMIN_PASSWORD) {
      setAuthed(true);
      setErr('');
    } else {
      setErr('Incorrect password. Please try again.');
      setPw('');
    }
  };

  if (!authed) {
    return (
      <div className="card">
        <div className="admin-gate">
          <div className="lock-icon">🔐</div>
          <h3>Admin Access Required</h3>
          <p>Enter your admin password to view and manage all student feedback.</p>

          {err && <div className="alert alert-bad" style={{ maxWidth: 360, margin: '0 auto 20px' }}>⚠️ {err}</div>}

          <form onSubmit={login} style={{ maxWidth: 360, margin: '0 auto' }}>
            <div className="form-group">
              <input
                type="password"
                className="form-input"
                placeholder="Enter admin password"
                value={pw}
                onChange={e => setPw(e.target.value)}
                style={{ textAlign: 'center', letterSpacing: 4, fontSize: 18 }}
              />
            </div>
            <button type="submit" className="btn-primary">
              🔓  Unlock Admin Panel
            </button>
          </form>

          <p className="hint">
            Demo password: <code>admin123</code>
          </p>
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="admin-bar">
        <h5>
          <span>✅</span> Admin View — Full Access
        </h5>
        <button className="btn-ghost" onClick={() => setAuthed(false)}>
          🔒 Logout
        </button>
      </div>
      <FeedbackList refresh={refresh} />
    </>
  );
}