const express = require('express');
const router = express.Router();
const Student = require('../models/Student');
const User = require('../models/User');
const { auth } = require('./middleware');

// create student (admin or teacher)
router.post('/student', auth, async (req,res) => {
  if (!['admin','teacher'].includes(req.user.role)) return res.status(403).json({ error: 'Không có quyền' });
  const { name, dob, className, parentEmails } = req.body;
  const parents = [];
  if (Array.isArray(parentEmails)) {
    for (const e of parentEmails) {
      let u = await User.findOne({ email: e });
      if (!u) u = await User.create({ name: e.split('@')[0], email: e, passwordHash: '$2b$10$invalidhashinvalidhashinva', role: 'parent' });
      parents.push(u._id);
    }
  }
  const s = await Student.create({ name, dob, className, parents });
  res.json({ student: s });
});

// list students (admin/teacher)
router.get('/students', auth, async (req,res) => {
  if (!['admin','teacher'].includes(req.user.role)) return res.status(403).json({ error: 'Không có quyền' });
  const list = await Student.find().populate('parents','name email').lean();
  res.json({ students: list });
});

module.exports = router;
