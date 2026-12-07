import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { useAuth } from '../context/AuthContext';
import { Eye, EyeOff, ShieldCheck } from 'lucide-react';

const loginSchema = z.object({ email: z.email('Enter a valid email'), password: z.string().min(1, 'Password is required') });
const registerSchema = z.object({ name: z.string().min(2, 'Name is required'), email: z.email('Enter a valid email'), password: z.string().min(8, 'Minimum 8 characters') });

export function Login() {
  const { login } = useAuth(); const navigate = useNavigate(); const [show, setShow] = useState(false); const [error, setError] = useState('');
  const { register, handleSubmit, formState: { errors } } = useForm({ resolver: zodResolver(loginSchema) });
  async function submit(values) { try { await login(values); navigate('/'); } catch (e) { setError(e.response?.data?.message || 'Login failed'); } }
  return <AuthShell><h1>Welcome to PulseWorks AI</h1><p>Sign in to your secure workspace</p><form onSubmit={handleSubmit(submit)}>
    <label>Email<input {...register('email')} placeholder="name@company.com"/></label>{errors.email && <small className="error">{errors.email.message}</small>}
    <label>Password<div className="password"><input type={show ? 'text' : 'password'} {...register('password')} placeholder="••••••••"/><button type="button" onClick={() => setShow(!show)}>{show ? <EyeOff/> : <Eye/>}</button></div></label>{errors.password && <small className="error">{errors.password.message}</small>}
    {error && <small className="error">{error}</small>}<button className="primary" type="submit">Sign in</button>
  </form><Link className="auth-link" to="/register">New here? Create a workspace</Link></AuthShell>;
}

export function Register() {
  const { register: create } = useAuth(); const navigate = useNavigate(); const [error, setError] = useState('');
  const { register, handleSubmit, formState: { errors } } = useForm({ resolver: zodResolver(registerSchema) });
  async function submit(values) { try { await create(values); navigate('/'); } catch (e) { setError(e.response?.data?.message || 'Registration failed'); } }
  return <AuthShell><h1>Create your workspace</h1><p>The first registered account becomes Admin</p><form onSubmit={handleSubmit(submit)}>
    <label>Name<input {...register('name')} placeholder="Full name"/></label>{errors.name && <small className="error">{errors.name.message}</small>}
    <label>Email<input {...register('email')} placeholder="name@company.com"/></label>{errors.email && <small className="error">{errors.email.message}</small>}
    <label>Password<input type="password" {...register('password')} placeholder="Minimum 8 characters"/></label>{errors.password && <small className="error">{errors.password.message}</small>}
    {error && <small className="error">{error}</small>}<button className="primary" type="submit">Create workspace</button>
  </form><Link className="auth-link" to="/login">Already have an account? Sign in</Link></AuthShell>;
}

function AuthShell({ children }) {
  return <div className="auth-page"><div className="auth-brand"><ShieldCheck/><strong>PulseWorks AI</strong></div><div className="auth-card">{children}</div></div>;
}
