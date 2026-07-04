import { useState, useEffect, useCallback } from 'react';
import { Plus, Trash2, Tag } from 'lucide-react';
import apiClient from '../api/client';

export default function CategoriesPage() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [name, setName] = useState('');
  const [icon, setIcon] = useState('');
  const [color, setColor] = useState('#6366f1');
  const [saving, setSaving] = useState(false);

  const EMOJI_OPTIONS = ['🍔', '🚗', '🎬', '💊', '📚', '🏠', '👕', '📦', '☕', '🎮', '✈️', '💇', '🐕', '🎁', '💡', '📱'];

  const loadCategories = useCallback(async () => {
    try {
      const { data } = await apiClient.get('/categories');
      setCategories(data);
    } catch (err) {
      console.error('Error loading categories:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadCategories();
  }, [loadCategories]);

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!name.trim()) return;

    setSaving(true);
    try {
      await apiClient.post('/categories', { name, icon: icon || '📦', color });
      setName('');
      setIcon('');
      setColor('#6366f1');
      setShowForm(false);
      loadCategories();
    } catch (err) {
      console.error('Error creating category:', err);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('¿Eliminar esta categoría?')) return;
    try {
      await apiClient.delete(`/categories/${id}`);
      loadCategories();
    } catch (err) {
      alert(err.response?.data?.message || 'No se puede eliminar esta categoría');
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
    <div id="categories-page">
      <div className="page-header">
        <h1>Categorías</h1>
        <button className="btn btn-primary" onClick={() => setShowForm(!showForm)} id="add-category-btn">
          <Plus size={18} />
          Nueva
        </button>
      </div>

      {/* Create Form */}
      {showForm && (
        <div className="glass-card stagger-enter" style={{ marginBottom: 'var(--space-xl)' }}>
          <form onSubmit={handleCreate} style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-md)' }}>
            <div className="input-group">
              <label htmlFor="cat-name">Nombre</label>
              <input
                id="cat-name"
                type="text"
                className="input"
                placeholder="Nombre de la categoría"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>

            <div className="input-group">
              <label>Icono</label>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                {EMOJI_OPTIONS.map((emoji) => (
                  <button
                    key={emoji}
                    type="button"
                    onClick={() => setIcon(emoji)}
                    style={{
                      width: '40px',
                      height: '40px',
                      fontSize: '20px',
                      border: icon === emoji ? '2px solid var(--accent-primary)' : '1px solid var(--border-subtle)',
                      borderRadius: 'var(--radius-sm)',
                      background: icon === emoji ? 'var(--accent-primary-glow)' : 'var(--bg-glass)',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    {emoji}
                  </button>
                ))}
              </div>
            </div>

            <div className="input-group">
              <label htmlFor="cat-color">Color</label>
              <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-sm)' }}>
                <input
                  id="cat-color"
                  type="color"
                  value={color}
                  onChange={(e) => setColor(e.target.value)}
                  style={{ width: '50px', height: '40px', border: 'none', cursor: 'pointer', background: 'transparent' }}
                />
                <span style={{ color: 'var(--text-muted)', fontSize: 'var(--font-size-sm)' }}>{color}</span>
              </div>
            </div>

            <div style={{ display: 'flex', gap: 'var(--space-sm)' }}>
              <button type="submit" className="btn btn-primary" disabled={saving}>
                {saving ? 'Guardando...' : 'Crear categoría'}
              </button>
              <button type="button" className="btn btn-secondary" onClick={() => setShowForm(false)}>
                Cancelar
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Category Grid */}
      <div className="category-grid">
        {categories.map((cat) => (
          <div key={cat.id} className="glass-card category-card stagger-enter">
            <div
              className="cat-icon"
              style={{ background: cat.color ? `${cat.color}20` : 'var(--bg-glass)' }}
            >
              {cat.icon || '📦'}
            </div>
            <div className="cat-name">{cat.name}</div>
            {cat.isSystem ? (
              <span style={{ fontSize: 'var(--font-size-xs)', color: 'var(--text-muted)' }}>Sistema</span>
            ) : (
              <button
                className="btn btn-icon btn-danger"
                onClick={() => handleDelete(cat.id)}
                aria-label={`Eliminar ${cat.name}`}
                style={{ width: '32px', height: '32px' }}
              >
                <Trash2 size={14} />
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
