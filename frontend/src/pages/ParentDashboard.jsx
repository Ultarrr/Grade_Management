import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { io } from 'socket.io-client';

export default function ParentDashboard(){
  const token = localStorage.getItem('token');
  const user = JSON.parse(localStorage.getItem('user') || '{}');
  const [children, setChildren] = useState([]);
  const [selected, setSelected] = useState(null);
  const [grades, setGrades] = useState([]);

  useEffect(()=>{
    if (!token) return;
    fetchChildren();
    const socket = io('http://localhost:5000', { query: { userId: user.id } });
    socket.on('gradeUpdated', payload => {
      if (selected && payload.studentId === selected._id) fetchGrades(selected._id);
    });
    return ()=> socket.disconnect();
  }, [token, selected]);

  async function fetchChildren(){
    const res = await axios.get('http://localhost:5000/api/students/my/children',{ headers: { Authorization: 'Bearer '+token }});
    setChildren(res.data.students);
    if (res.data.students[0]) { setSelected(res.data.students[0]); fetchGrades(res.data.students[0]._id); }
  }
  async function fetchGrades(id){
    const res = await axios.get(`http://localhost:5000/api/students/${id}/grades`,{ headers: { Authorization: 'Bearer '+token }});
    setGrades(res.data.grades);
  }

  if (!token) return <div>Vui lòng đăng nhập.</div>;
  return (
    <div className='container'>
      <h2>Dashboard Phụ huynh</h2>
      <div style={{display:'flex',gap:20}}>
        <div style={{minWidth:200}}>
          <h3>Con của bạn</h3>
          {children.map(c => <div key={c._id} style={{padding:8,cursor:'pointer',border: selected && selected._id===c._id ? '1px solid #000':'1px solid #ddd'}} onClick={()=>{setSelected(c); fetchGrades(c._id);}}>{c.name} ({c.className})</div>)}
        </div>
        <div style={{flex:1}}>
          <h3>Điểm của: {selected ? selected.name : '—'}</h3>
          <table border="1" cellPadding="6">
            <thead><tr><th>Môn</th><th>Điểm</th><th>Học kỳ</th><th>Giáo viên</th></tr></thead>
            <tbody>
              {grades.map(g => <tr key={g._id}><td>{g.subject}</td><td>{g.score}</td><td>{g.term}</td><td>{g.teacherId?.name||'-'}</td></tr>)}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
