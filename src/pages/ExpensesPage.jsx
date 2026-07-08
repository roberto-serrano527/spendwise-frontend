import { useState, useEffect, useCallback } from 'react';
import { Trash2, Search, Filter, Receipt } from 'lucide-react';
import apiClient from '../api/client';
import { useAuth } from '../context/AuthContext';
import { formatCurrency, formatDate } from '../utils/formatters';

export default function ExpensesPage() {
  const { user } = useAuth();
  const [expenses, setExpenses] = useState([]);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  const loadExpenses = useCallback(async (pageNum = 0) => {
    setLoading(true);
    try {
      const { data } = await apiClient.get(`/expenses?page=${pageNum}&size=15`);
      setExpenses(data.content || []);
      setTotalPages(data.totalPages || 0);
      setPage(pageNum);
    } catch (err) {
      console.error('Error loading expenses:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadExpenses();
  }, [loadExpenses]);

  const handleDelete = async (id) => {
    if (!confirm('¿Estás seguro de eliminar este gasto?')) return;
    try {
      await apiClient.delete(`/expenses/${id}`);
      loadExpenses(page);
    } catch (err) {
      console.error('Error deleting expense:', err);
    }
  };

  const filteredExpenses = searchTerm
    ? expenses.filter(
        (exp) =>
          exp.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          exp.category?.name?.toLowerCase().includes(searchTerm.toLowerCase())
      )
    : expenses;

  if (loading && expenses.length === 0) {
    return (
      <div className="loading-container">
        <div className="spinner" />
      </div>
    );
  }

  return (
    <div id="expenses-page">
      <div className="page-header">
        <h1>Gastos</h1>
      </div>

      {/* Search */}
      <div style={{ marginBottom: 'var(--space-lg)' }}>
        <div style={{ position: 'relative' }}>
          <Search
            size={18}
            style={{
              position: 'absolute',
              left: '14px',
              top: '50%',
              transform: 'translateY(-50%)',
              color: 'var(--text-muted)',
            }}
          />
          <input
            type="text"
            className="input"
            placeholder="Buscar gastos..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={{ paddingLeft: '42px' }}
            id="search-expenses"
          />
        </div>
      </div>

      {filteredExpenses.length === 0 ? (
        <div className="empty-state glass-card">
          <Receipt size={64} />
          <h3>No hay gastos</h3>
          <p>Agrega tu primer gasto usando el botón + en la barra inferior.</p>
        </div>
      ) : (
        <>
          {/* Mobile: Card List */}
          <div className="expense-list" style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-sm)' }}>
            {filteredExpenses.map((exp) => (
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
                    <span>{formatDate(exp.expenseDate)}</span>
                    {exp.source !== 'WEB' && (
                      <>
                        <span>•</span>
                        <span style={{ color: 'var(--accent-primary)', fontSize: '10px' }}>
                          {exp.source === 'TELEGRAM' ? '📱 Telegram' : '🔌 API'}
                        </span>
                      </>
                    )}
                  </div>
                </div>
                <div className="expense-amount">-{formatCurrency(exp.amount, user?.currency)}</div>
                <button
                  className="btn btn-icon btn-danger"
                  onClick={() => handleDelete(exp.id)}
                  aria-label="Eliminar gasto"
                  style={{ flexShrink: 0 }}
                >
                  <Trash2 size={16} />
                </button>
              </div>
            ))}
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div style={{
              display: 'flex',
              justifyContent: 'center',
              gap: 'var(--space-sm)',
              marginTop: 'var(--space-xl)',
            }}>
              <button
                className="btn btn-secondary"
                disabled={page === 0}
                onClick={() => loadExpenses(page - 1)}
              >
                Anterior
              </button>
              <span style={{
                display: 'flex',
                alignItems: 'center',
                padding: '0 var(--space-md)',
                color: 'var(--text-muted)',
                fontSize: 'var(--font-size-sm)',
              }}>
                {page + 1} de {totalPages}
              </span>
              <button
                className="btn btn-secondary"
                disabled={page >= totalPages - 1}
                onClick={() => loadExpenses(page + 1)}
              >
                Siguiente
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
