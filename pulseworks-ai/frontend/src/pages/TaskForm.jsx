import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import api from '../services/api';

const schema = z.object({ title: z.string().min(3,'Title must be at least 3 characters').max(120), description: z.string().optional(), status: z.enum(['todo','doing','done']), priority: z.enum(['low','medium','high']), dueDate: z.string().optional(), assignee: z.string().optional() });

export default function TaskForm() {
  const { id } = useParams(); const navigate = useNavigate(); const [users, setUsers] = useState([]); const [error, setError] = useState('');
  const { register, handleSubmit, reset, formState: { errors } } = useForm({ resolver: zodResolver(schema), defaultValues: { status:'todo', priority:'medium' } });
  useEffect(() => { api.get('/users').then(r => setUsers(r.data)).catch(() => {}); if (id) api.get(`/tasks/${id}`).then(r => reset({ ...r.data, dueDate: r.data.dueDate ? r.data.dueDate.slice(0,10) : '', assignee: r.data.assignee?._id || '' })).catch(() => navigate('/tasks')); }, [id]);
  async function submit(values) { try { if (id) await api.patch(`/tasks/${id}`, values); else await api.post('/tasks', values); navigate('/tasks'); } catch(e) { setError(e.response?.data?.message || 'Could not save task'); } }
  return <div className="form-page"><div className="page-heading"><div><p>{id ? 'Update workspace task' : 'Create a workspace task'}</p><h1>{id ? 'Edit task' : 'New task'}</h1></div></div>
    <form className="task-form" onSubmit={handleSubmit(submit)}><div className="form-grid">
      <label className="full">Title<input {...register('title')} placeholder="What needs to be done?" /></label>{errors.title && <small className="error full">{errors.title.message}</small>}
      <label className="full">Description<textarea rows="5" {...register('description')} placeholder="Add context, requirements or outcomes"/></label>
      <label>Status<select {...register('status')}><option value="todo">To do</option><option value="doing">Doing</option><option value="done">Done</option></select></label>
      <label>Priority<select {...register('priority')}><option value="low">Low</option><option value="medium">Medium</option><option value="high">High</option></select></label>
      <label>Due date<input type="date" {...register('dueDate')}/></label>
      <label className="full">Assigned user<select {...register('assignee')}><option value="">Unassigned</option>{users.map(u => <option key={u._id} value={u._id}>{u.name}</option>)}</select></label>
    </div>{error && <small className="error">{error}</small>}<div className="form-actions"><button type="button" className="secondary" onClick={() => navigate(-1)}>Cancel</button><button type="submit" className="primary compact">{id ? 'Save changes' : 'Save task'}</button></div></form></div>;
}
