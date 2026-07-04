import { NavLink } from 'react-router-dom';
import { Home, BarChart3, Tag, Settings, CreditCard, Bell, LogOut } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Sidebar() {
  const { logout } = useAuth();

  return (
    <aside className="sidebar" id="sidebar">
      <div className="sidebar-brand">
        <div className="brand-icon">💰</div>
        <span>SpendWise</span>
      </div>

      <nav className="sidebar-nav">
        <NavLink to="/dashboard" className={({ isActive }) => (isActive ? 'active' : '')}>
          <Home size={20} />
          Dashboard
        </NavLink>
        <NavLink to="/expenses" className={({ isActive }) => (isActive ? 'active' : '')}>
          <BarChart3 size={20} />
          Gastos
        </NavLink>
        <NavLink to="/categories" className={({ isActive }) => (isActive ? 'active' : '')}>
          <Tag size={20} />
          Categorías
        </NavLink>
        <NavLink to="/credit-cards" className={({ isActive }) => (isActive ? 'active' : '')}>
          <CreditCard size={20} />
          Tarjetas
        </NavLink>
        <NavLink to="/reminders" className={({ isActive }) => (isActive ? 'active' : '')}>
          <Bell size={20} />
          Recordatorios
        </NavLink>
        <NavLink to="/settings" className={({ isActive }) => (isActive ? 'active' : '')}>
          <Settings size={20} />
          Configuración
        </NavLink>
      </nav>

      <div style={{ marginTop: 'auto', paddingTop: 'var(--space-xl)' }}>
        <button
          className="btn btn-secondary"
          style={{ width: '100%' }}
          onClick={logout}
          id="logout-btn"
        >
          <LogOut size={18} />
          Cerrar sesión
        </button>
      </div>
    </aside>
  );
}
