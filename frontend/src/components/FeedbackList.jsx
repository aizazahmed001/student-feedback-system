import { useState, useEffect } from 'react';
import axios from 'axios';

const SUBJECTS = ['Mathematics', 'Physics', 'Chemistry', 'English', 'Computer Science', 'History'];
const PER_PAGE = 5;

function ratingClass(r) {
  if (r >= 4) return 'badge-hi';
  if (r === 3) return 'badge-mid';
  return 'badge-lo';
}

function initials(name) {
  return name
    .split(' ')
    .map(w => w[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();
}

export default function FeedbackList({ refresh }) {
  const [feedbacks, setFeedbacks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [subject, setSubject] = useState('');
  const [avg, setAvg] = useState(null);
  const [page, setPage] = useState(1);

  useEffect(() => {
    setLoading(true);
    const url = subject
      ? `http://localhost:5000/api/feedbacks/${encodeURIComponent(subject)}`
      : 'http://localhost:5000/api/feedbacks';

    axios.get(url)
      .then(({ data }) => {
        if (subject) {
          setFeedbacks(data.feedbacks);
          setAvg(data.averageRating);
        } else {
          setFeedbacks(data);
          setAvg(null);
        }
        setPage(1);
      })
      .catch(() => setFeedbacks([]))
      .finally(() => setLoading(false));
  }, [subject, refresh]);

  const totalPages = Math.ceil(feedbacks.length / PER_PAGE);
  const visible = feedbacks.slice((page - 1) * PER_PAGE, page * PER_PAGE);

  const stars = (r) => '⭐'.repeat(r);

  return (
    <div className="card">
      {/* Header */}
      <div className="card-top">
        <div className="card-title">
          <div className="card-icon">📊</div>
          Feedback Overview
          {feedbacks.length > 0 && (
            <span style={{ fontSize: 12, color: 'var(--text3)', fontWeight: 400 }}>
              — {feedbacks.length} {feedbacks.length === 1 ? 'entry' : 'entries'}
            </span>
          )}
        </div>

        {/* Filter */}
        <div className="filter-bar">
          {avg && (
            <div className="avg-badge">
              ⭐ Avg: <strong>{avg}/5</strong> for {subject}
            </div>
          )}
          <select
            className="select-filter"
            value={subject}
            onChange={e => setSubject(e.target.value)}
          >
            <option value="">All Subjects</option>
            {SUBJECTS.map(s => <option key={s} value={s}>{s}</option>)}
          </select>
        </div>
      </div>

      {/* Body */}
      {loading ? (
        <div className="spin-wrap"><div className="spinner" /></div>
      ) : feedbacks.length === 0 ? (
        <div className="empty">
          <div className="empty-ico">🗂️</div>
          <h4>No feedback found</h4>
          <p>{subject ? `No entries for "${subject}" yet.` : 'No feedback has been submitted yet.'}</p>
        </div>
      ) : (
        <>
          <div className="tbl-wrap">
            <table className="tbl">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Student</th>
                  <th>Subject</th>
                  <th>Rating</th>
                  <th>Stars</th>
                  <th>Comments</th>
                  <th>Date</th>
                </tr>
              </thead>
              <tbody>
                {visible.map((fb, i) => (
                  <tr key={fb._id}>
                    <td style={{ color: 'var(--text3)', fontSize: 13 }}>
                      {(page - 1) * PER_PAGE + i + 1}
                    </td>
                    <td>
                      <div className="s-name">
                        <div className="avatar">{initials(fb.studentName)}</div>
                        {fb.studentName}
                      </div>
                    </td>
                    <td>
                      <span className="badge badge-subj">{fb.subject}</span>
                    </td>
                    <td>
                      <span className={`badge ${ratingClass(fb.rating)}`}>
                        {fb.rating}/5
                      </span>
                    </td>
                    <td style={{ letterSpacing: -2 }}>{stars(fb.rating)}</td>
                    <td>
                      <div className="comment-cell">
                        {fb.comments || <span style={{ color: 'var(--text3)' }}>—</span>}
                      </div>
                    </td>
                    <td className="date-cell">
                      {new Date(fb.createdAt).toLocaleDateString('en-US', {
                        month: 'short', day: 'numeric', year: 'numeric'
                      })}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="pager">
              <button
                className="pg-btn"
                disabled={page === 1}
                onClick={() => setPage(p => p - 1)}
                style={{ opacity: page === 1 ? 0.35 : 1 }}
              >‹</button>

              {Array.from({ length: totalPages }, (_, i) => (
                <button
                  key={i}
                  className={`pg-btn ${page === i + 1 ? 'on' : ''}`}
                  onClick={() => setPage(i + 1)}
                >
                  {i + 1}
                </button>
              ))}

              <button
                className="pg-btn"
                disabled={page === totalPages}
                onClick={() => setPage(p => p + 1)}
                style={{ opacity: page === totalPages ? 0.35 : 1 }}
              >›</button>
            </div>
          )}
        </>
      )}
    </div>
  );
}