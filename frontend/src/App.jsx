import { useState, useEffect } from 'react';
import FeedbackForm from './components/FeedbackForm';
import AdminPanel from './components/AdminPanel';
import axios from 'axios';

export default function App() {
  const [tab, setTab] = useState('submit');
  const [refresh, setRefresh] = useState(0);
  const [stats, setStats] = useState({ total: 0, avg: '—', subjects: 0 });

  useEffect(() => {
    axios.get('http://localhost:5000/api/feedbacks')
      .then(({ data }) => {
        const subjects = new Set(data.map(f => f.subject)).size;
        const avg = data.length
          ? (data.reduce((s, f) => s + f.rating, 0) / data.length).toFixed(1)
          : '—';
        setStats({ total: data.length, avg, subjects });
      })
      .catch(() => {});
  }, [refresh]);

  return (
    <>
      {/* Navbar */}
      <nav className="navbar">
        <div className="brand">
          <div className="brand-icon">💬</div>
          FeedbackHub
        </div>
        <div className="nav-pill">System Active</div>
      </nav>

      <div className="container">

        {/* Hero */}
        <div className="hero">
          <div className="hero-chip">
            <div className="hero-chip-dot">✦</div>
            Student Feedback Management System
          </div>
          <h1>Better Education<br />Starts with Feedback</h1>
          <p>Share your experience with subjects and help shape a better learning environment for everyone.</p>
        </div>

        {/* Stats */}
        <div className="stats">
          <div className="stat">
            <div className="stat-ico indigo">📋</div>
            <div>
              <div className="stat-num">{stats.total}</div>
              <div className="stat-lbl">Total Responses</div>
            </div>
          </div>
          <div className="stat">
            <div className="stat-ico amber">⭐</div>
            <div>
              <div className="stat-num">{stats.avg}</div>
              <div className="stat-lbl">Average Rating</div>
            </div>
          </div>
          <div className="stat">
            <div className="stat-ico cyan">📚</div>
            <div>
              <div className="stat-num">{stats.subjects}</div>
              <div className="stat-lbl">Subjects Covered</div>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="tabs">
          <button
            className={`tab ${tab === 'submit' ? 'active' : ''}`}
            onClick={() => setTab('submit')}
          >
            ✏️ Submit Feedback
          </button>
          <button
            className={`tab ${tab === 'admin' ? 'active' : ''}`}
            onClick={() => setTab('admin')}
          >
            🛡️ Admin Panel
          </button>
        </div>

        {/* Views */}
        {tab === 'submit' && (
          <FeedbackForm onDone={() => setRefresh(r => r + 1)} />
        )}
        {tab === 'admin' && (
          <AdminPanel refresh={refresh} />
        )}

      </div>
    </>
  );
}