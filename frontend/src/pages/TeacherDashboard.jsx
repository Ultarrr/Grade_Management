import React, { useEffect, useState } from 'react';
import axios from 'axios';

export default function TeacherDashboard(){
  const token = localStorage.getItem('token');
  const [students, setStudents] = useState([]);
  const [grades, setGrades] = useState([]);
  const [form, setForm] = useState({ studentId:'', subject:'', score:'', term:'' });

  useEffect(()=>{ if (!token) return; fetchStudents(); fetchGrades(); }, [token]);

  async function fetchStudents(){
    const res = await axios.get('http://localhost:5000/api/admin/students',{ headers: { Authorization: 'Bearer '+token }});
    setStudents(res.data.students);
    if (res.data.students[0]) setForm(f=> ({...f, studentId: res.data.students[0]._id}));
  }
  async function fetchGrades(){
    const res = await axios.get('http://localhost:5000/api/grades',{ headers: { Authorization: 'Bearer '+token }});
    setGrades(res.data.grades);
  }

  async function submit(e){
    e.preventDefault();
    await axios.post('http://localhost:5000/api/grades', form, { headers: { Authorization: 'Bearer '+token }});
    setForm({ studentId:'', subject:'', score:'', term:'' });
    fetchGrades();
  }

  if (!token) return <div>Vui lòng đăng nhập.</div>;
  return (
    <div className='container'>
      <h2>Dashboard Giáo viên</h2>
      <div style={{display:'flex',gap:20}}>
        <div style={{flex:1}}>
          <h3>Thêm điểm</h3>
          <form onSubmit={submit}>
            <div><label>Học sinh</label><br/>
              <select value={form.studentId} onChange={e=>setForm({...form, studentId: e.target.value})} required>
                <option value=''>-- chọn --</option>
                {students.map(s => <option key={s._id} value={s._id}>{s.name} ({s.className})</option>)}
              </select>
            </div>
            <div><label>Môn</label><br/><input value={form.subject} onChange={e=>setForm({...form, subject: e.target.value})} required/></div>
            <div><label>Điểm</label><br/><input type='number' value={form.score} onChange={e=>setForm({...form, score: e.target.value})} required/></div>
            <div><label>Học kỳ</label><br/><input value={form.term} onChange={e=>setForm({...form, term: e.target.value})}/></div>
            <button style={{marginTop:10}}>Thêm</button>
          </form>
        </div>
        <div style={{flex:1}}>
          <h3>Danh sách điểm</h3>
          <table border="1" cellPadding="6">
            <thead><tr><th>Học sinh</th><th>Môn</th><th>Điểm</th><th>Học kỳ</th><th>GV</th></tr></thead>
            <tbody>
              {grades.map(g => <tr key={g._id}><td>{g.studentId?.name||''}</td><td>{g.subject}</td><td>{g.score}</td><td>{g.term}</td><td>{g.teacherId?.name||''}</td></tr>)}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
