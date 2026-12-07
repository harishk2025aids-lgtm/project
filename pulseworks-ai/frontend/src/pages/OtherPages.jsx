import { useEffect, useState } from 'react';
import api from '../services/api';
import { io } from 'socket.io-client';
import { useAuth } from '../context/AuthContext';
import { Bot, Save, Send } from 'lucide-react';

export function UsersPage() {
  const [users,setUsers]=useState([]);
  async function load(){setUsers((await api.get('/users')).data)} useEffect(()=>{load()},[]);
  async function update(u,patch){await api.patch(`/users/${u._id}`,patch);load()}
  return <><div className="page-heading"><div><p>Administration</p><h1>User management</h1></div></div><div className="table-panel"><table><thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Status</th></tr></thead><tbody>{users.map(u=><tr key={u._id}><td><b>{u.name}</b></td><td>{u.email}</td><td><select value={u.role} onChange={e=>update(u,{role:e.target.value})}><option value="member">Member</option><option value="admin">Admin</option></select></td><td><select value={u.status} onChange={e=>update(u,{status:e.target.value})}><option value="active">Active</option><option value="inactive">Inactive</option></select></td></tr>)}</tbody></table></div></>;
}

export function Profile() {
  const {user}=useAuth();
  return <><div className="page-heading"><div><p>Account</p><h1>My profile</h1></div></div><section className="settings-card"><div className="profile-avatar">{user?.name?.[0]}</div><div><label>Name<input defaultValue={user?.name}/></label><label>Email<input defaultValue={user?.email} disabled/></label><span className="role-chip">{user?.role}</span></div></section></>;
}

export function Notifications() {
  const [items,setItems]=useState([]);
  async function load(){setItems((await api.get('/notifications')).data)} useEffect(()=>{load()},[]);
  async function read(n){await api.patch(`/notifications/${n._id}/read`);load()}
  return <><div className="page-heading"><div><p>Inbox</p><h1>Notifications</h1></div></div><div className="panel notification-list">{items.map(n=><button key={n._id} onClick={()=>read(n)} className={n.read?'read':''}><div className="avatar small">{n.sender?.name?.[0]||'P'}</div><div><strong>{n.title}</strong><p>{n.message}</p></div><span>{new Date(n.createdAt).toLocaleDateString()}</span></button>)}</div>{!items.length&&<p className="empty-panel">You're all caught up.</p>}</>;
}

export function Settings() {
  return <><div className="page-heading"><div><p>Preferences</p><h1>Settings</h1></div></div><section className="settings-card"><h2>Workspace preferences</h2><label className="toggle-row"><span><strong>Email notifications</strong><small>Receive task and assignment updates</small></span><input type="checkbox" defaultChecked/></label><label className="toggle-row"><span><strong>Desktop notifications</strong><small>Receive real-time browser alerts</small></span><input type="checkbox"/></label><button className="primary compact"><Save size={16}/>Save preferences</button></section></>;
}

export function Chat() {
  const {user}=useAuth(); const [users,setUsers]=useState([]); const [recipient,setRecipient]=useState('assistant'); const [messages,setMessages]=useState([]); const [assistantMessages,setAssistantMessages]=useState([]); const [text,setText]=useState(''); const [busy,setBusy]=useState(false); const [error,setError]=useState('');
  useEffect(()=>{api.get('/users').then(r=>setUsers(r.data.filter(u=>u._id!==user?.id))).catch(()=>{})},[user]);
  useEffect(()=>{
    if(!recipient || recipient==='assistant')return;
    api.get(`/messages/${recipient}`).then(r=>setMessages(r.data)).catch(()=>setMessages([]));
    const socket=io({withCredentials:true});
    socket.on('message:new',m=>{
      if(m.sender._id===recipient || m.recipient._id===recipient) setMessages(v=>[...v,m]);
    });
    return()=>socket.disconnect();
  },[recipient]);
  async function send(e){
    e.preventDefault();
    const content=text.trim();
    if(!content||busy)return;
    setText('');
    setError('');
    if(recipient==='assistant'){
      const nextMessages=[...assistantMessages,{role:'user',content}];
      setAssistantMessages(nextMessages);
      setBusy(true);
      try{
        const {data}=await api.post('/chat/assistant',{message:content,history:assistantMessages.map(m=>({role:m.role,content:m.content}))});
        setAssistantMessages([...nextMessages,{role:'assistant',content:data.reply}]);
      }catch(e){
        setError(e.response?.data?.message||'Could not get a reply from PulseWorks AI.');
      }finally{
        setBusy(false);
      }
      return;
    }
    if(!recipient)return;
    const socket=io({withCredentials:true});
    socket.emit('message:send',{recipient,text:content});
    setTimeout(()=>socket.disconnect(),1000);
  }
  const displayedMessages=recipient==='assistant'?assistantMessages.map((m,i)=>({_id:`assistant-${i}`,text:m.content,sender:{_id:m.role==='assistant'?'assistant':user?.id}})):messages;
  return <><div className="page-heading"><div><p>Team communication</p><h1>Chat</h1></div></div><div className="chat-layout"><aside className="chat-users"><button className={recipient==='assistant'?'active':''} onClick={()=>setRecipient('assistant')}><div className="avatar small"><Bot size={17}/></div><span>PulseWorks AI</span></button>{users.map(u=><button className={recipient===u._id?'active':''} onClick={()=>setRecipient(u._id)} key={u._id}><div className="avatar small">{u.name[0]}</div><span>{u.name}</span></button>)}</aside><section className="chat-main"><div className="messages">{displayedMessages.map(m=><div className={`message ${m.sender._id===user?.id?'mine':''}`} key={m._id}><span>{m.text}</span></div>)}{busy&&<div className="message">Thinking…</div>}{error&&<small className="error">{error}</small>}</div><form onSubmit={send}><input value={text} onChange={e=>setText(e.target.value)} placeholder={recipient==='assistant'?'Ask PulseWorks AI...':'Write a message...'} disabled={busy}/><button className="primary compact" disabled={busy||!text.trim()}><Send size={16}/></button></form></section></div></>;
}
