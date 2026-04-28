const express = require('express');
const router = express.Router();
const Feedback = require('../models/Feedback');

// POST /feedback — Submit new feedback
router.post('/feedback', async (req, res) => {
  try {
    const { studentName, subject, rating, comments } = req.body;
    const feedback = new Feedback({ studentName, subject, rating, comments });
    await feedback.save();
    res.status(201).json({ message: 'Feedback submitted successfully!', feedback });
  } catch (error) {
    // Handle Mongoose validation errors nicely
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map((e) => e.message);
      return res.status(400).json({ error: messages.join(', ') });
    }
    res.status(500).json({ error: 'Server error' });
  }
});

// GET /feedbacks — Retrieve all feedbacks
router.get('/feedbacks', async (req, res) => {
  try {
    const feedbacks = await Feedback.find().sort({ createdAt: -1 });
    res.json(feedbacks);
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

// GET /feedbacks/:subject — Retrieve feedback by subject
router.get('/feedbacks/:subject', async (req, res) => {
  try {
    const subject = req.params.subject;
    const feedbacks = await Feedback.find({
      subject: { $regex: new RegExp(subject, 'i') }, // case-insensitive match
    }).sort({ createdAt: -1 });

    // Bonus: Calculate average rating for the subject
    const avgRating =
      feedbacks.length > 0
        ? (feedbacks.reduce((sum, f) => sum + f.rating, 0) / feedbacks.length).toFixed(1)
        : null;

    res.json({ feedbacks, averageRating: avgRating, subject });
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;