import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { LayoutDashboard, CheckSquare, Users, Bell, MessageCircle, Settings, LogOut, Menu, UserRound } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useState } from 'react';

export default function AppLayout() {
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();
  const links = [
    ['/', LayoutDashboard, 'Dashboard'], ['/tasks', CheckSquare, 'Tasks'], ['/chat', MessageCircle, 'Chat'],
    ['/notifications', Bell, 'Notifications'], ['/profile', UserRound, 'Profile'], ['/settings', Settings, 'Settings']
  ];
  if (user?.role === 'admin') links.splice(3, 0, ['/users', Users, 'Admin']);
  async function signOut() { await logout(); navigate('/login'); }
  return (
    <div className="app-shell">
      <aside className={`sidebar ${open ? 'open' : ''}`}>
        <div className="brand"><span>PulseWorks</span><small>AI</small></div>
        <nav>{links.map(([to, Icon, label]) => <NavLink key={to} to={to} end={to === '/'}><Icon size={18}/><span>{label}</span></NavLink>)}</nav>
        <button className="logout" onClick={signOut}><LogOut size={18}/>Logout</button>
      </aside>
      <main>
        <header className="topbar">
          <button className="menu-button" onClick={() => setOpen(!open)}><Menu size={20}/></button>
          <div className="topbar-search"><input placeholder="Search workspace..." aria-label="Search workspace"/></div>
          <div className="topbar-user"><span>{user?.name}</span><div className="avatar">{user?.name?.[0]}</div></div>
        </header>
        <div className="page"><Outlet /></div>
      </main>
    </div>
  );
}
