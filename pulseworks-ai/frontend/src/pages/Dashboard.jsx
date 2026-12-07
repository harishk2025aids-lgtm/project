import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import { CheckSquare, Clock3, ListTodo, CircleCheck, Plus } from 'lucide-react';

export default function Dashboard() {
  const [tasks, setTasks] = useState([]); const [activity, setActivity] = useState([]);
  useEffect(() => { api.get('/tasks').then(r => setTasks(r.data)); api.get('/activity').then(r => setActivity(r.data)); }, []);
  const stats = [
    ['Total tasks', tasks.length, CheckSquare, 'navy'], ['To do', tasks.filter(t => t.status === 'todo').length, ListTodo, 'blue'],
    ['In progress', tasks.filter(t => t.status === 'doing').length, Clock3, 'amber'], ['Completed', tasks.filter(t => t.status === 'done').length, CircleCheck, 'green']
  ];
  return <><div className="page-heading"><div><p>Workspace overview</p><h1>Dashboard</h1></div><Link className="primary compact" to="/tasks/new"><Plus size={17}/>New task</Link></div>
    <div className="stat-grid">{stats.map(([label, value, Icon, color]) => <div className="stat-card" key={label}><div className={`stat-icon ${color}`}><Icon/></div><div><span>{label}</span><strong>{value}</strong></div></div>)}</div>
    <div className="dashboard-grid"><section className="panel"><div className="panel-title"><h2>Recently updated</h2><Link to="/tasks">View all</Link></div>{tasks.slice(0,6).map(t => <Link className="recent-row" to={`/tasks/${t._id}`} key={t._id}><div><strong>{t.title}</strong><span>{t.status === 'doing' ? 'In progress' : t.status}</span></div><b className={`priority ${t.priority}`}>{t.priority}</b></Link>)}</section>
    <section className="panel activity"><div className="panel-title"><h2>Activity feed</h2></div>{activity.length ? activity.map(a => <div className="activity-row" key={a._id}><div className="activity-dot"/><div><strong>{a.actor?.name || 'Workspace'}</strong> {a.action} {a.entity}<span>{new Date(a.createdAt).toLocaleString()}</span></div></div>) : <p className="empty">No workspace activity yet</p>}</section></div></>;
}
