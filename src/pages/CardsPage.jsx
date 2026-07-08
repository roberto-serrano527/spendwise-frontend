import { useState, useEffect, useCallback } from 'react';
import { Plus, Trash2, Edit2, CreditCard } from 'lucide-react';
import apiClient from '../api/client';

export default function CardsPage() {
  const [cards, setCards] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  
  // Form State
  const [isEditing, setIsEditing] = useState(false);
  const [editId, setEditId] = useState(null);
  const [alias, setAlias] = useState('');
  const [lastFourDigits, setLastFourDigits] = useState('');
  const [cardType, setCardType] = useState('CREDIT');
  const [cutOffDay, setCutOffDay] = useState(1);
  const [paymentDueDay, setPaymentDueDay] = useState(1);
  const [creditLimit, setCreditLimit] = useState('');
  
  const [saving, setSaving] = useState(false);

  const loadCards = useCallback(async () => {
    try {
      const { data } = await apiClient.get('/credit-cards');
      setCards(data);
    } catch (err) {
      console.error('Error loading cards:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadCards();
  }, [loadCards]);

  const resetForm = () => {
    setIsEditing(false);
    setEditId(null);
    setAlias('');
    setLastFourDigits('');
    setCardType('CREDIT');
    setCutOffDay(1);
    setPaymentDueDay(1);
    setCreditLimit('');
    setShowForm(false);
  };

  const handleEdit = (card) => {
    setIsEditing(true);
    setEditId(card.id);
    setAlias(card.alias);
    setLastFourDigits(card.lastFourDigits || '');
    setCardType(card.cardType || 'CREDIT');
    setCutOffDay(card.cutOffDay);
    setPaymentDueDay(card.paymentDueDay);
    setCreditLimit(card.creditLimit || '');
    setShowForm(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        alias,
        lastFourDigits,
        cardType,
        cutOffDay: parseInt(cutOffDay, 10),
        paymentDueDay: parseInt(paymentDueDay, 10),
        creditLimit: creditLimit ? parseFloat(creditLimit) : null
      };

      if (isEditing) {
        await apiClient.put(`/credit-cards/${editId}`, payload);
      } else {
        await apiClient.post('/credit-cards', payload);
      }
      
      resetForm();
      loadCards();
    } catch (err) {
      console.error('Error saving card:', err);
      alert(err.response?.data?.message || 'Error al guardar tarjeta');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('¿Eliminar esta tarjeta?')) return;
    try {
      await apiClient.delete(`/credit-cards/${id}`);
      loadCards();
    } catch (err) {
      alert(err.response?.data?.message || 'No se puede eliminar esta tarjeta');
    }
  };

  if (loading) {
    return (
      <div className="loading-container">
        <div className="spinner" />
      </div>
    );
  }

  return (
    <div id="cards-page">
      <div className="page-header">
        <h1>Tarjetas</h1>
        <button className="btn btn-primary" onClick={() => { resetForm(); setShowForm(true); }} id="add-card-btn">
          <Plus size={18} />
          Nueva Tarjeta
        </button>
      </div>

      {showForm && (
        <div className="glass-card stagger-enter" style={{ marginBottom: 'var(--space-xl)' }}>
          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-md)' }}>
            <h2 style={{ fontSize: 'var(--font-size-lg)' }}>{isEditing ? 'Editar Tarjeta' : 'Nueva Tarjeta'}</h2>
            
            <div className="input-group">
              <label htmlFor="card-alias">Alias (ej. Mi Tarjeta Azul)</label>
              <input
                id="card-alias"
                type="text"
                className="input"
                placeholder="Nombre de la tarjeta"
                value={alias}
                onChange={(e) => setAlias(e.target.value)}
                required
              />
            </div>

            <div style={{ display: 'flex', gap: 'var(--space-md)', flexWrap: 'wrap' }}>
              <div className="input-group" style={{ flex: 1, minWidth: '150px' }}>
                <label htmlFor="card-digits">Últimos 4 dígitos</label>
                <input
                  id="card-digits"
                  type="text"
                  className="input"
                  placeholder="1234"
                  maxLength="4"
                  pattern="\d{4}"
                  title="Exactamente 4 dígitos"
                  value={lastFourDigits}
                  onChange={(e) => setLastFourDigits(e.target.value)}
                  required
                />
              </div>

              <div className="input-group" style={{ flex: 1, minWidth: '150px' }}>
                <label htmlFor="card-type">Tipo</label>
                <select
                  id="card-type"
                  className="input"
                  value={cardType}
                  onChange={(e) => setCardType(e.target.value)}
                >
                  <option value="CREDIT">Crédito</option>
                  <option value="DEBIT">Débito</option>
                </select>
              </div>
            </div>

            <div style={{ display: 'flex', gap: 'var(--space-md)', flexWrap: 'wrap' }}>
              <div className="input-group" style={{ flex: 1, minWidth: '150px' }}>
                <label htmlFor="card-cutoff">Día de Corte</label>
                <input
                  id="card-cutoff"
                  type="number"
                  className="input"
                  min="1"
                  max="31"
                  value={cutOffDay}
                  onChange={(e) => setCutOffDay(e.target.value)}
                  required
                />
              </div>
              
              <div className="input-group" style={{ flex: 1, minWidth: '150px' }}>
                <label htmlFor="card-due">Día Límite de Pago</label>
                <input
                  id="card-due"
                  type="number"
                  className="input"
                  min="1"
                  max="31"
                  value={paymentDueDay}
                  onChange={(e) => setPaymentDueDay(e.target.value)}
                  required
                />
              </div>
            </div>

            {cardType === 'CREDIT' && (
              <div className="input-group">
                <label htmlFor="card-limit">Límite de Crédito (Opcional)</label>
                <input
                  id="card-limit"
                  type="number"
                  step="0.01"
                  className="input"
                  placeholder="0.00"
                  value={creditLimit}
                  onChange={(e) => setCreditLimit(e.target.value)}
                />
              </div>
            )}

            <div style={{ display: 'flex', gap: 'var(--space-sm)' }}>
              <button type="submit" className="btn btn-primary" disabled={saving}>
                {saving ? 'Guardando...' : 'Guardar'}
              </button>
              <button type="button" className="btn btn-secondary" onClick={resetForm}>
                Cancelar
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Cards List */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-md)' }}>
        {cards.length === 0 && !showForm && (
           <p style={{ color: 'var(--text-muted)' }}>No tienes tarjetas configuradas. Añade una para recibir recordatorios.</p>
        )}
        {cards.map((card) => (
          <div key={card.id} className="glass-card stagger-enter" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-md)' }}>
              <div style={{ background: 'var(--bg-glass)', padding: '12px', borderRadius: '50%' }}>
                <CreditCard size={24} color="var(--accent-primary)" />
              </div>
              <div>
                <h3 style={{ margin: 0 }}>{card.alias} <span style={{ fontSize: '0.8em', color: 'var(--text-muted)' }}>*{card.lastFourDigits}</span></h3>
                <p style={{ margin: '4px 0 0', fontSize: 'var(--font-size-sm)', color: 'var(--text-secondary)' }}>
                  {card.cardType === 'CREDIT' ? '💳 Crédito' : '🏦 Débito'} • Corte: día {card.cutOffDay} • Pago: día {card.paymentDueDay}
                </p>
              </div>
            </div>
            
            <div style={{ display: 'flex', gap: 'var(--space-sm)' }}>
              <button
                className="btn btn-icon btn-secondary"
                onClick={() => handleEdit(card)}
                title="Editar"
              >
                <Edit2 size={16} />
              </button>
              <button
                className="btn btn-icon btn-danger"
                onClick={() => handleDelete(card.id)}
                title="Eliminar"
              >
                <Trash2 size={16} />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
