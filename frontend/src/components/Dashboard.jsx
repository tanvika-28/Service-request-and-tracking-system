import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { io } from 'socket.io-client';

const API = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';
const WS = process.env.REACT_APP_WS_URL || 'http://localhost:5000';

export default function Dashboard(){
  const [title,setTitle] = useState('');
  const [description,setDescription] = useState('');
  const [userName,setUserName] = useState('Guest User');
  const [phone,setPhone] = useState('');
  const [requests,setRequests] = useState([]);
  const [suggestion,setSuggestion] = useState('—');

  useEffect(()=>{
    fetchAll();
    const socket = io(WS);
    socket.on('request-updated', (data)=>{
      // refresh list
      fetchAll();
    });
    return ()=> socket.disconnect();
  },[]);

  async function fetchAll(){
    try{
      const res = await axios.get(API + '/requests');
      setRequests(res.data);
    }catch(e){ console.error(e); }
  }

  async function create(){
    try{
      const res = await axios.post(API + '/requests', {
        userName, userPhone: phone, title, description
      });
      // backend will emit update, but we fetch to reflect immediately
      fetchAll();
      // get suggestion from response
      setSuggestion(res.data.category + ' · ' + res.data.estimatedDurationMins + ' mins');
      setTitle(''); setDescription(''); setPhone('');
    }catch(e){ console.error(e); alert('Create failed'); }
  }

  async function updateStatus(id, status){
    try{
      await axios.post(API + `/requests/${id}/status`, { status, technicianName: 'Tech Alex' });
      fetchAll();
    }catch(e){ console.error(e); }
  }

  return (
    <div className="wrap">
      <div className="header">
        <div>
          <div className="title">Fix4Ever — Creative Dashboard</div>
          <div className="muted">Create a service request and watch it update in realtime</div>
        </div>
        <div style={{textAlign:'right'}}>
          <div className="muted">Prototype</div>
          <div style={{fontWeight:800, marginTop:6}}>v1.0</div>
        </div>
      </div>

      <div className="grid">
        <div className="card create">
          <h3>New Request</h3>
          <input placeholder="Your name" value={userName} onChange={e=>setUserName(e.target.value)} />
          <input placeholder="Phone" value={phone} onChange={e=>setPhone(e.target.value)} />
          <input placeholder="Issue title (e.g. leaking pipe)" value={title} onChange={e=>setTitle(e.target.value)} />
          <textarea placeholder="Describe the problem" rows={4} value={description} onChange={e=>setDescription(e.target.value)} />
          <div style={{marginTop:8}}>
            <button className="btn" onClick={create}>Create request</button>
            <span style={{marginLeft:12}} className="muted">AI suggestion: <span className="chip">{suggestion}</span></span>
          </div>

          <div style={{marginTop:14}}>
            <div className="muted">Simulate technician actions (for demo)</div>
            <div style={{marginTop:6}}>
              <small className="muted">Click status on any request in the list to simulate.</small>
            </div>
          </div>
        </div>

        <div>
          <div className="card" style={{marginBottom:12}}>
            <h3>Live Requests</h3>
            <div className="muted">Most recent first — click a status to simulate technician update</div>
          </div>

          {requests.length===0 && <div className="card"><div className="muted">No requests yet — create one!</div></div>}

          {requests.map(r=>(
            <div key={r._id} className="card list-item">
              <div style={{display:'flex', justifyContent:'space-between', alignItems:'center'}}>
                <div>
                  <div style={{fontWeight:800}}>{r.title}</div>
                  <div className="muted">{r.description}</div>
                  <div style={{marginTop:8}}>
                    <span className="chip">{r.category}</span>
                    <span className="muted">ETA: {r.estimatedDurationMins || '—'} mins</span>
                  </div>
                </div>
                <div style={{textAlign:'right'}}>
                  <div className="status">{r.status}</div>
                  <div className="muted">{new Date(r.createdAt).toLocaleString()}</div>
                </div>
              </div>

              <div style={{marginTop:10, display:'flex', gap:8}}>
                <button className="btn" onClick={()=>updateStatus(r._id,'assigned')}>Assign</button>
                <button className="btn" onClick={()=>updateStatus(r._id,'on_the_way')}>On the way</button>
                <button className="btn" onClick={()=>updateStatus(r._id,'in_progress')}>Start</button>
                <button className="btn" onClick={()=>updateStatus(r._id,'completed')}>Complete</button>
              </div>
            </div>
          ))}

        </div>
      </div>
    </div>
  );
}