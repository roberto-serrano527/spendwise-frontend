import { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import apiClient from '../api/client';

export default function AddExpenseModal({ isOpen, onClose, onExpenseAdded }) {
  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [expenseDate, setExpenseDate] = useState(new Date().toISOString().split('T')[0]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (isOpen) {
      apiClient.get('/categories').then(({ data }) => setCategories(data)).catch(() => {});
    }
  }, [isOpen]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!amount || parseFloat(amount) <= 0) {
      setError('Ingresa un monto válido');
      return;
    }

    setLoading(true);
    try {
      await apiClient.post('/expenses', {
        amount: parseFloat(amount),
        description: description || null,
        categoryId: categoryId || null,
        expenseDate: expenseDate || null,
      });
      onExpenseAdded?.();
      resetForm();
      onClose();
    } catch (err) {
      setError(err.response?.data?.message || 'Error al registrar el gasto');
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setAmount('');
    setDescription('');
    setCategoryId('');
    setExpenseDate(new Date().toISOString().split('T')[0]);
    setError('');
  };

  if (!isOpen) return null;

  return (
    <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal-content" id="add-expense-modal">
        <div className="modal-header">
          <h2>Nuevo Gasto</h2>
          <button className="btn btn-icon btn-secondary" onClick={onClose} aria-label="Cerrar">
            <X size={20} />
          </button>
        </div>

        <form className="modal-form" onSubmit={handleSubmit}>
          {error && <div className="error-text">{error}</div>}

          <div className="input-group">
            <label htmlFor="expense-amount">Monto *</label>
            <input
              id="expense-amount"
              type="number"
              className="input"
              placeholder="0.00"
              step="0.01"
              min="0.01"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              autoFocus
              required
            />
          </div>

          <div className="input-group">
            <label htmlFor="expense-description">Descripción</label>
            <input
              id="expense-description"
              type="text"
              className="input"
              placeholder="Ej: Almuerzo en restaurante"
              maxLength={500}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>

          <div className="input-group">
            <label htmlFor="expense-category">Categoría</label>
            <select
              id="expense-category"
              className="input"
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
            >
              <option value="">Sin categoría</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.icon} {cat.name}
                </option>
              ))}
            </select>
          </div>

          <div className="input-group">
            <label htmlFor="expense-date">Fecha</label>
            <input
              id="expense-date"
              type="date"
              className="input"
              value={expenseDate}
              onChange={(e) => setExpenseDate(e.target.value)}
            />
          </div>

          <button type="submit" className="btn btn-primary" disabled={loading} id="save-expense-btn">
            {loading ? 'Guardando...' : '💰 Registrar Gasto'}
          </button>
        </form>
      </div>
    </div>
  );
}
