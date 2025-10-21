import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

export default function Login(){
  const [email,setEmail] = useState('');
  const [password,setPassword] = useState('');
  const nav = useNavigate();

  async function submit(e){
    e.preventDefault();
    try {
      const res = await axios.post('http://localhost:5000/api/auth/login', { email, password });
      localStorage.setItem('token', res.data.token);
      localStorage.setItem('user', JSON.stringify(res.data.user));
      if (res.data.user.role === 'parent') nav('/parent');
      else if (res.data.user.role === 'teacher') nav('/teacher');
      else nav('/parent');
    } catch(e){ alert(e.response?.data?.error || 'Lỗi đăng nhập'); }
  }

  return (
    <div className='container'>
      <h2>Đăng nhập</h2>
      <form onSubmit={submit}>
        <div><label>Email</label><br/><input value={email} onChange={e=>setEmail(e.target.value)} required/></div>
        <div><label>Mật khẩu</label><br/><input type='password' value={password} onChange={e=>setPassword(e.target.value)} required/></div>
        <button style={{marginTop:10}}>Đăng nhập</button>
      </form>
      <p>Mẫu: parent@example.com / password123 (seed)</p>
    </div>
  );
}
