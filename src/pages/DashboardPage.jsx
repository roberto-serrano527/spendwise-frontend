import { useState, useEffect } from 'react';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell
} from 'recharts';
import { TrendingUp, TrendingDown, DollarSign, ShoppingCart, ArrowUpRight, ArrowDownRight } from 'lucide-react';
import apiClient from '../api/client';
import { useAuth } from '../context/AuthContext';
import { formatCurrency, formatDateShort, percentChange } from '../utils/formatters';

export default function DashboardPage() {
  const { user } = useAuth();
  const [dashboard, setDashboard] = useState(null);
  const [recentExpenses, setRecentExpenses] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDashboard();
  }, []);

  const loadDashboard = async () => {
    try {
      const [dashRes, expensesRes] = await Promise.all([
        apiClient.get('/expenses/dashboard'),
        apiClient.get('/expenses?page=0&size=5'),
      ]);
      setDashboard(dashRes.data);
      setRecentExpenses(expensesRes.data.content || []);
    } catch (err) {
      console.error('Error loading dashboard:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="loading-container">
        <div className="spinner" />
      </div>
    );
  }

  if (!dashboard) {
    return (
      <div className="empty-state">
        <DollarSign size={64} />
        <h3>¡Bienvenido a SpendWise!</h3>
        <p>Agrega tu primer gasto para ver tu dashboard.</p>
      </div>
    );
  }

  const change = percentChange(
    parseFloat(dashboard.totalSpentThisMonth),
    parseFloat(dashboard.totalSpentLastMonth)
  );

  const PIE_COLORS = ['#6366f1', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#06b6d4', '#ec4899', '#14b8a6'];

  return (
    <div id="dashboard-page">
      <div className="page-header">
        <h1>Dashboard</h1>
        <span style={{ color: 'var(--text-muted)', fontSize: 'var(--font-size-sm)' }}>
          {new Date().toLocaleDateString('es-MX', { month: 'long', year: 'numeric' })}
        </span>
      </div>

      {/* KPI Cards */}
      <div className="kpi-grid">
        <div className="glass-card kpi-card stagger-enter">
          <div className="kpi-label">Gasto del Mes</div>
          <div className="kpi-value">{formatCurrency(dashboard.totalSpentThisMonth, user?.currency)}</div>
          {change !== null && (
            <span className={`kpi-change ${change <= 0 ? 'positive' : 'negative'}`}>
              {change <= 0 ? <ArrowDownRight size={12} /> : <ArrowUpRight size={12} />}
              {Math.abs(change).toFixed(1)}%
            </span>
          )}
        </div>

        <div className="glass-card kpi-card stagger-enter">
          <div className="kpi-label">Mes Anterior</div>
          <div className="kpi-value">{formatCurrency(dashboard.totalSpentLastMonth, user?.currency)}</div>
        </div>

        <div className="glass-card kpi-card stagger-enter">
          <div className="kpi-label">Transacciones</div>
          <div className="kpi-value">{dashboard.transactionCount}</div>
        </div>

        <div className="glass-card kpi-card stagger-enter">
          <div className="kpi-label">Promedio Diario</div>
          <div className="kpi-value">{formatCurrency(dashboard.dailyAverage, user?.currency)}</div>
        </div>
      </div>

      {/* Area Chart — Daily Spending */}
      {dashboard.dailySpending?.length > 0 && (
        <div className="glass-card chart-container stagger-enter">
          <h2>Gasto Diario</h2>
          <ResponsiveContainer width="100%" height={250}>
            <AreaChart data={dashboard.dailySpending}>
              <defs>
                <linearGradient id="colorAmount" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
              <XAxis
                dataKey="date"
                tickFormatter={formatDateShort}
                stroke="var(--text-muted)"
                fontSize={12}
                tickLine={false}
              />
              <YAxis
                stroke="var(--text-muted)"
                fontSize={12}
                tickLine={false}
                axisLine={false}
                tickFormatter={(v) => `$${v}`}
              />
              <Tooltip
                contentStyle={{
                  background: 'var(--bg-secondary)',
                  border: '1px solid var(--border-default)',
                  borderRadius: 'var(--radius-md)',
                  color: 'var(--text-primary)',
                  fontSize: '13px',
                }}
                formatter={(value) => [formatCurrency(value, user?.currency), 'Gasto']}
                labelFormatter={formatDateShort}
              />
              <Area
                type="monotone"
                dataKey="amount"
                stroke="#6366f1"
                strokeWidth={2}
                fillOpacity={1}
                fill="url(#colorAmount)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: 'var(--space-xl)' }}>
        {/* Pie Chart — Category Breakdown */}
        {dashboard.categoryBreakdown?.length > 0 && (
          <div className="glass-card chart-container stagger-enter" style={{ gridColumn: '1' }}>
            <h2>Por Categoría</h2>
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 'var(--space-lg)' }}>
              <ResponsiveContainer width="100%" height={220}>
                <PieChart>
                  <Pie
                    data={dashboard.categoryBreakdown}
                    cx="50%"
                    cy="50%"
                    innerRadius={55}
                    outerRadius={90}
                    paddingAngle={3}
                    dataKey="amount"
                    nameKey="name"
                  >
                    {dashboard.categoryBreakdown.map((entry, index) => (
                      <Cell key={entry.name} fill={entry.color || PIE_COLORS[index % PIE_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      background: 'var(--bg-secondary)',
                      border: '1px solid var(--border-default)',
                      borderRadius: 'var(--radius-md)',
                      color: 'var(--text-primary)',
                      fontSize: '13px',
                    }}
                    formatter={(value) => [formatCurrency(value, user?.currency), '']}
                  />
                </PieChart>
              </ResponsiveContainer>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--space-sm)', justifyContent: 'center' }}>
                {dashboard.categoryBreakdown.map((cat, i) => (
                  <span key={cat.name} className="category-badge" style={{ borderColor: cat.color || PIE_COLORS[i % PIE_COLORS.length] }}>
                    {cat.icon} {cat.name} — {formatCurrency(cat.amount, user?.currency)}
                  </span>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Recent Expenses */}
      {recentExpenses.length > 0 && (
        <div className="mt-lg">
          <h2 style={{ fontSize: 'var(--font-size-lg)', fontWeight: 600, marginBottom: 'var(--space-md)' }}>
            Últimos Gastos
          </h2>
          <div className="expense-list">
            {recentExpenses.map((exp) => (
              <div key={exp.id} className="glass-card expense-item stagger-enter">
                <div
                  className="expense-icon"
                  style={{ background: exp.category?.color ? `${exp.category.color}20` : 'var(--bg-glass)' }}
                >
                  {exp.category?.icon || '📦'}
                </div>
                <div className="expense-details">
                  <div className="expense-desc">{exp.description || 'Sin descripción'}</div>
                  <div className="expense-meta">
                    <span>{exp.category?.name || 'Sin categoría'}</span>
                    <span>•</span>
                    <span>{formatDateShort(exp.expenseDate)}</span>
                  </div>
                </div>
                <div className="expense-amount">-{formatCurrency(exp.amount, user?.currency)}</div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
