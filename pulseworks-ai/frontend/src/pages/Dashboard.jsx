import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import { CheckSquare, Clock3, ListTodo, CircleCheck, Plus } from 'lucide-react';

export default function Dashboard() {
  const [dashboard, setDashboard] = useState({ stats: { total: 0, toDo: 0, inProgress: 0, completed: 0 }, tasks: [], activity: [] });
  useEffect(() => { api.get('/dashboard').then(r => setDashboard(r.data)); }, []);
  const stats = [
    ['Total tasks', dashboard.stats.total, CheckSquare, 'navy'], ['To do', dashboard.stats.toDo, ListTodo, 'blue'],
    ['In progress', dashboard.stats.inProgress, Clock3, 'amber'], ['Completed', dashboard.stats.completed, CircleCheck, 'green']
  ];
  return <><div className="page-heading"><div><p>Workspace overview</p><h1>Dashboard</h1></div><Link className="primary compact" to="/tasks/new"><Plus size={17}/>New task</Link></div>
    <div className="stat-grid">{stats.map(([label, value, Icon, color]) => <div className="stat-card" key={label}><div className={`stat-icon ${color}`}><Icon/></div><div><span>{label}</span><strong>{value}</strong></div></div>)}</div>
    <div className="dashboard-grid"><section className="panel"><div className="panel-title"><h2>Recently updated</h2><Link to="/tasks">View all</Link></div>{dashboard.tasks.map(t => <Link className="recent-row" to={`/tasks/${t._id}`} key={t._id}><div><strong>{t.title}</strong><span>{t.status === 'doing' ? 'In progress' : t.status}</span></div><b className={`priority ${t.priority}`}>{t.priority}</b></Link>)}</section>
    <section className="panel activity"><div className="panel-title"><h2>Activity feed</h2></div>{dashboard.activity.length ? dashboard.activity.map(a => <div className="activity-row" key={a._id}><div className="activity-dot"/><div><strong>{a.actor?.name || 'Workspace'}</strong> {a.action} {a.entity}<span>{new Date(a.createdAt).toLocaleString()}</span></div></div>) : <p className="empty">No workspace activity yet</p>}</section></div></>;
}
