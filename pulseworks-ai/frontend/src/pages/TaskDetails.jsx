import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../services/api';
import { UploadCloud, Trash2, Pencil, Sparkles, Send, Paperclip } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function TaskDetails() {
  const { id } = useParams(); const { user } = useAuth(); const [task,setTask]=useState(null); const [question,setQuestion]=useState(''); const [answer,setAnswer]=useState(''); const [busy,setBusy]=useState(false);
  async function load(){const r=await api.get(`/tasks/${id}`);setTask(r.data)}
  useEffect(()=>{load()},[id]);
  async function summarize(){setBusy(true);try{const r=await api.post(`/tasks/${id}/summarize`);setTask(t=>({...t,aiSummary:r.data.summary}))}finally{setBusy(false)}}
  async function ask(e){e.prevent?.();if(!question.trim())return;setBusy(true);try{const r=await api.post(`/tasks/${id}/ask`,{question});setAnswer(r.data.answer)}finally{setBusy(false)}}
  async function upload(e){const file=e.target.files?.[0];if(!file)return;const data=new FormData();data.append('file',file);await api.post(`/tasks/${id}/attachments`,data,{headers:{'Content-Type':'multipart/form-data'}});load()}
  async function removeAttachment(aid){await api.delete(`/tasks/${id}/attachments/${aid}`);load()}
  if(!task)return <div className="loading">Loading task...</div>;
  return <><div className="page-heading"><div><p>Task details</p><h1>{task.title}</h1></div><Link className="secondary compact" to={`/tasks/${id}/edit`}><Pencil size={16}/>Edit task</Link></div>
    <div className="detail-grid"><section className="detail-main">
      <div className="task-badges"><b className={`status ${task.status}`}>{task.status}</b><b className={`priority ${task.priority}`}>{task.priority} priority</b></div>
      <div className="description-block"><h2>Description</h2><p>{task.description || 'No description provided.'}</p></div>
      <div className="attachments"><div className="panel-title"><h2>Attachments</h2></div>{task.attachments?.map(a=><div className="attachment-row" key={a._id}><Paperclip size={17}/><a href={a.url} target="_blank" rel="noreferrer">{a.name}</a><span>{Math.max(1,Math.round(a.size/1024))} KB</span><button onClick={()=>removeAttachment(a._id)}><Trash2 size={16}/></button></div>)}
      <label className="upload-box"><UploadCloud/><span>Upload attachment</span><small>PNG, JPG, PDF or DOC up to 5 MB</small><input type="file" onChange={upload}/></label></div>
    </section><aside className="detail-side">
      <section className="ai-panel"><div className="ai-heading"><Sparkles size={18}/><h2>AI summary</h2></div><button className="primary compact" onClick={summarize} disabled={busy}>{busy?'Working...':'Summarize'}</button><p>{task.aiSummary || 'Generate a concise summary of this task.'}</p></section>
      <section className="ai-panel"><div className="ai-heading"><Sparkles size={18}/><h2>Ask your documents</h2></div><form onSubmit={ask}><input value={question} onChange={e=>setQuestion(e.target.value)} placeholder="Ask a question..."/><button className="primary compact" type="submit"><Send size={15}/>Ask</button></form>{answer && <p className="answer">{answer}</p>}</section>
    </aside></div></>;
}
