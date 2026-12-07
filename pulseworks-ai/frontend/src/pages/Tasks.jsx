import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../services/api';
import { Search, Plus, CalendarDays, MoreVertical } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Tasks() {
  const [tasks, setTasks] = useState([]); const [search, setSearch] = useState(''); const [status, setStatus] = useState('all');
  const { user } = useAuth();
  async function load() { const r = await api.get('/tasks', { params: { search, status } }); setTasks(r.data); }
  useEffect(() => { load(); }, [status]);
  async function remove(id) { if (!confirm('Delete this task?')) return; await api.delete(`/tasks/${id}`); load(); }
  return <><div className="page-heading"><div><p>Workspace</p><h1>Tasks</h1></div><Link className="primary compact" to="/tasks/new"><Plus size={17}/>New task</Link></div>
    <div className="task-toolbar"><div className="search"><Search size={17}/><input value={search} onChange={e => setSearch(e.target.value)} onKeyDown={e => e.key === 'Enter' && load()} placeholder="Search tasks"/></div><div className="filters">{['all','todo','doing','done'].map(s => <button className={status === s ? 'active' : ''} onClick={() => setStatus(s)} key={s}>{s === 'todo' ? 'To do' : s === 'doing' ? 'Doing' : s[0].toUpperCase()+s.slice(1)}</button>)}</div></div>
    <div className="task-grid">{tasks.map(task => <article className="task-card" key={task._id}>
      <div className="task-card-head"><b className={`priority ${task.priority}`}>{task.priority}</b>{user?.role === 'admin' && <button className="icon-button" title="Delete task" onClick={() => remove(task._id)}><MoreVertical size={17}/></button>}</div>
      <Link to={`/tasks/${task._id}`}><h3>{task.title}</h3><p>{task.description || 'No description provided'}</p></Link>
      <div className="task-meta"><span><CalendarDays size={15}/>{task.dueDate ? new Date(task.dueDate).toLocaleDateString() : 'No due date'}</span><span className={`status ${task.status}`}>{task.status === 'todo' ? 'To do' : task.status === 'doing' ? 'Doing' : 'Done'}</span></div>
    </article>)}</div>{!tasks.length && <div className="empty-panel">No tasks found. Create one to get started.</div>}</>;
}
