const express = require('express');
const router = express.Router();
const Student = require('../models/Student');
const Grade = require('../models/Grade');
const { auth } = require('./middleware');

// parent: list children
router.get('/my/children', auth, async (req,res) => {
  if (req.user.role !== 'parent') return res.status(403).json({ error: 'Chỉ phụ huynh' });
  const students = await Student.find({ parents: req.user.id }).lean();
  res.json({ students });
});

// get grades for a student (only parent of that student or teacher/admin)
router.get('/:id/grades', auth, async (req,res) => {
  const sid = req.params.id;
  const student = await Student.findById(sid).lean();
  if (!student) return res.status(404).json({ error: 'Không tìm thấy học sinh' });
  if (req.user.role === 'parent') {
    if (!student.parents.map(String).includes(String(req.user.id))) return res.status(403).json({ error: 'Không có quyền xem' });
  }
  const grades = await Grade.find({ studentId: sid }).populate('teacherId','name').lean();
  res.json({ grades });
});

module.exports = router;
