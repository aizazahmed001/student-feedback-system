import { useState } from 'react';
import { useForm } from 'react-hook-form';
import axios from 'axios';

const SUBJECTS = ['Mathematics', 'Physics', 'Chemistry', 'English', 'Computer Science', 'History'];
const RATING_LABELS = { 1: 'Poor', 2: 'Fair', 3: 'Good', 4: 'Great', 5: 'Excellent' };

export default function FeedbackForm({ onDone }) {
  const [status, setStatus]       = useState(null);   // 'ok' | 'err'
  const [errMsg, setErrMsg]       = useState('');
  const [selected, setSelected]   = useState(0);      // clicked star value
  const [hovered, setHovered]     = useState(0);      // hovered star value

  const {
    register, handleSubmit, reset, setValue,
    formState: { errors, isSubmitting },
  } = useForm();

  const submit = async (data) => {
    setStatus(null);
    try {
      await axios.post('http://localhost:5000/api/feedback', {
        ...data, rating: Number(data.rating),
      });
      setStatus('ok');
      reset();
      setSelected(0);
      setHovered(0);
      if (onDone) onDone();
      setTimeout(() => setStatus(null), 5000);
    } catch (e) {
      setStatus('err');
      setErrMsg(e.response?.data?.error || 'Something went wrong. Please try again.');
    }
  };

  // The active highlight level: hover wins while hovering, else fall back to selected
  const activeLevel = hovered || selected;

  const handleStarClick = (v) => {
    setSelected(v);
    setValue('rating', v, { shouldValidate: true });
  };

  return (
    <div className="card">
      <div className="card-top">
        <div className="card-title">
          <div className="card-icon">✏️</div>
          Submit Your Feedback
        </div>
        <span style={{ fontSize: 12, color: 'var(--text3)' }}>Fields marked * are required</span>
      </div>

      <div className="card-body">
        {status === 'ok' && (
          <div className="alert alert-ok">
            ✅ Feedback submitted successfully! Thank you for your input.
          </div>
        )}
        {status === 'err' && (
          <div className="alert alert-bad">⚠️ {errMsg}</div>
        )}

        <form onSubmit={handleSubmit(submit)} noValidate>

          {/* Hidden input so react-hook-form tracks the value */}
          <input type="hidden" {...register('rating', { required: 'Please select a rating' })} />

          {/* Row: Name + Subject */}
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Student Name *</label>
              <input
                className={`form-input ${errors.studentName ? 'err' : ''}`}
                placeholder="e.g. Aizaz Khan"
                {...register('studentName', {
                  required: 'Name is required',
                  minLength: { value: 2, message: 'At least 2 characters required' },
                })}
              />
              {errors.studentName && (
                <div className="field-error">⚠ {errors.studentName.message}</div>
              )}
            </div>

            <div className="form-group">
              <label className="form-label">Subject *</label>
              <select
                className={`form-input ${errors.subject ? 'err' : ''}`}
                {...register('subject', { required: 'Please select a subject' })}
              >
                <option value="">— Select Subject —</option>
                {SUBJECTS.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
              {errors.subject && (
                <div className="field-error">⚠ {errors.subject.message}</div>
              )}
            </div>
          </div>

          {/* Star Rating */}
          <div className="form-group">
            <label className="form-label">Your Rating *</label>
            <div
              className="stars"
              onMouseLeave={() => setHovered(0)}
            >
              {[1, 2, 3, 4, 5].map(v => (
                <span
                  key={v}
                  className={`stars-star${v <= activeLevel ? ' highlighted' : ''}`}
                  onMouseEnter={() => setHovered(v)}
                  onClick={() => handleStarClick(v)}
                  title={`${v} — ${RATING_LABELS[v]}`}
                  role="button"
                  aria-label={`Rate ${v} out of 5`}
                >
                  ⭐
                </span>
              ))}
            </div>

            {activeLevel > 0 && (
              <div className="rating-hint">
                {activeLevel}/5 —{' '}
                <strong style={{ color: 'var(--text2)' }}>{RATING_LABELS[activeLevel]}</strong>
              </div>
            )}
            {errors.rating && (
              <div className="field-error">⚠ {errors.rating.message}</div>
            )}
          </div>

          {/* Comments */}
          <div className="form-group">
            <label className="form-label">
              Comments
              <span style={{ textTransform: 'none', letterSpacing: 0, color: 'var(--text3)', fontWeight: 400 }}> (optional)</span>
            </label>
            <textarea
              className="form-input"
              placeholder="Share your thoughts on the subject, teaching approach, or anything that could help improve the learning experience..."
              {...register('comments')}
            />
          </div>

          <button type="submit" className="btn-primary" disabled={isSubmitting}>
            {isSubmitting ? '⏳  Submitting...' : '🚀  Submit Feedback'}
          </button>

        </form>
      </div>
    </div>
  );
}