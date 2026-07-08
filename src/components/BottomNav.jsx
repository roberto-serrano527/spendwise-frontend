import { NavLink } from 'react-router-dom';
import { Home, BarChart3, Tag, Settings, Plus, CreditCard } from 'lucide-react';

export default function BottomNav({ onAddExpense }) {
  return (
    <nav className="bottom-nav" id="bottom-nav">
      <NavLink to="/dashboard" className={({ isActive }) => (isActive ? 'active' : '')}>
        <Home size={22} />
        <span>Inicio</span>
      </NavLink>
      <NavLink to="/expenses" className={({ isActive }) => (isActive ? 'active' : '')}>
        <BarChart3 size={22} />
        <span>Gastos</span>
      </NavLink>
      <button className="fab-add" onClick={onAddExpense} aria-label="Agregar gasto" id="fab-add">
        <Plus size={26} />
      </button>
      <NavLink to="/categories" className={({ isActive }) => (isActive ? 'active' : '')}>
        <Tag size={22} />
        <span>Categorías</span>
      </NavLink>
      <NavLink to="/cards" className={({ isActive }) => (isActive ? 'active' : '')}>
        <CreditCard size={22} />
        <span>Tarjetas</span>
      </NavLink>
      <NavLink to="/settings" className={({ isActive }) => (isActive ? 'active' : '')}>
        <Settings size={22} />
        <span>Config</span>
      </NavLink>
    </nav>
  );
}
