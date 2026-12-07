import { Routes, Route, Navigate } from 'react-router-dom';
import ProtectedRoute from './components/ProtectedRoute';
import AppLayout from './layouts/AppLayout';
import { Login, Register } from './pages/Auth';
import Dashboard from './pages/Dashboard';
import Tasks from './pages/Tasks';
import TaskForm from './pages/TaskForm';
import TaskDetails from './pages/TaskDetails';
import { UsersPage, Profile, Notifications, Settings, Chat } from './pages/OtherPages';

export default function App() {
  return <Routes>
    <Route path="/login" element={<Login/>}/>
    <Route path="/register" element={<Register/>}/>
    <Route element={<ProtectedRoute/>}><Route element={<AppLayout/>}>
      <Route index element={<Dashboard/>}/>
      <Route path="tasks" element={<Tasks/>}/>
      <Route path="tasks/new" element={<TaskForm/>}/>
      <Route path="tasks/:id" element={<TaskDetails/>}/>
      <Route path="tasks/:id/edit" element={<TaskForm/>}/>
      <Route path="profile" element={<Profile/>}/>
      <Route path="notifications" element={<Notifications/>}/>
      <Route path="chat" element={<Chat/>}/>
      <Route path="settings" element={<Settings/>}/>
      <Route element={<ProtectedRoute adminOnly/>}><Route path="users" element={<UsersPage/>}/></Route>
    </Route></Route>
    <Route path="*" element={<Navigate to="/" replace/>}/>
  </Routes>;
}
