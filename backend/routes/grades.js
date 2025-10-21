const express = require('express');
const router = express.Router();
const Grade = require('../models/Grade');
const Student = require('../models/Student');
const { auth } = require('./middleware');

// create grade (teacher only)
router.post('/', auth, async (req,res) => {
  if (req.user.role !== 'teacher') return res.status(403).json({ error: 'Chỉ giáo viên' });
  const { studentId, subject, score, term } = req.body;
  const g = await Grade.create({ studentId, subject, score, term, teacherId: req.user.id });
  // emit via socket to parents
  const io = req.app.get('io');
  const student = await Student.findById(studentId).lean();
  if (student && student.parents) {
    for (const p of student.parents) {
      io.to(`user_${p}`).emit('gradeUpdated', { studentId, subject, score, term, updatedAt: g.updatedAt });
    }
  }
  res.json({ grade: g });
});

// update grade (teacher only)
router.put('/:id', auth, async (req,res) => {
  if (req.user.role !== 'teacher') return res.status(403).json({ error: 'Chỉ giáo viên' });
  const id = req.params.id;
  const g = await Grade.findById(id);
  if (!g) return res.status(404).json({ error: 'Không tìm thấy điểm' });
  const { score, subject, term } = req.body;
  if (score !== undefined) g.score = score;
  if (subject) g.subject = subject;
  if (term) g.term = term;
  g.updatedAt = new Date();
  await g.save();
  // notify parents
  const io = req.app.get('io');
  const student = await Student.findById(g.studentId).lean();
  if (student && student.parents) {
    for (const p of student.parents) io.to(`user_${p}`).emit('gradeUpdated', { studentId: g.studentId, subject: g.subject, score: g.score, term: g.term, updatedAt: g.updatedAt });
  }
  res.json({ grade: g });
});

// delete grade (teacher only)
router.delete('/:id', auth, async (req,res) => {
  if (req.user.role !== 'teacher') return res.status(403).json({ error: 'Chỉ giáo viên' });
  const id = req.params.id;
  const g = await Grade.findByIdAndDelete(id);
  res.json({ deleted: !!g });
});

// list grades (teacher/admin)
router.get('/', auth, async (req,res) => {
  if (!['teacher','admin'].includes(req.user.role)) return res.status(403).json({ error: 'Không có quyền' });
  const list = await Grade.find().populate('studentId','name className').populate('teacherId','name').lean();
  res.json({ grades: list });
});

module.exports = router;
