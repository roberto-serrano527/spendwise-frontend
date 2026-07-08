import { useState } from 'react';
import { Link2, User, LogOut, Moon, Globe } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import apiClient from '../api/client';

export default function SettingsPage() {
  const { user, logout, updateUser } = useAuth();
  const [linkCode, setLinkCode] = useState('');
  const [linkStatus, setLinkStatus] = useState('');
  const [linking, setLinking] = useState(false);
  const [currency, setCurrency] = useState(user?.currency || 'MXN');
  const [updatingCurrency, setUpdatingCurrency] = useState(false);

  const handleLinkTelegram = async () => {
    if (!linkCode.trim()) return;
    setLinking(true);
    setLinkStatus('');

    try {
      await apiClient.post('/telegram/link', { linkCode });
      setLinkStatus('success');
      setLinkCode('');
    } catch (err) {
      setLinkStatus(err.response?.data?.message || 'Error al vincular. Verifica el código.');
    } finally {
      setLinking(false);
    }
  };

  const handleUpdateCurrency = async () => {
    if (currency === user?.currency) return;
    setUpdatingCurrency(true);
    try {
      await apiClient.put('/users/currency', { currency });
      updateUser({ currency });
    } catch (err) {
      alert(err.response?.data?.message || 'Error al actualizar la moneda');
    } finally {
      setUpdatingCurrency(false);
    }
  };

  return (
    <div id="settings-page">
      <div className="page-header">
        <h1>Configuración</h1>
      </div>

      {/* Profile */}
      <div className="settings-section">
        <h2>Perfil</h2>
        <div className="glass-card">
          <div className="settings-item">
            <User size={20} style={{ color: 'var(--accent-primary)', flexShrink: 0 }} />
            <div className="settings-item-info">
              <h3>{user?.fullName}</h3>
              <p>{user?.email}</p>
            </div>
          </div>
          <div className="settings-item" style={{ borderTop: '1px solid var(--border-subtle)' }}>
            <Globe size={20} style={{ color: 'var(--accent-secondary)', flexShrink: 0 }} />
            <div className="settings-item-info" style={{ width: '100%' }}>
              <h3>Moneda</h3>
              <div style={{ display: 'flex', gap: 'var(--space-sm)', marginTop: 'var(--space-xs)' }}>
                <select 
                  className="input" 
                  value={currency} 
                  onChange={(e) => setCurrency(e.target.value)}
                  style={{ flex: 1 }}
                >
                  <option value="MXN">MXN - Peso Mexicano</option>
                  <option value="USD">USD - Dólar Estadounidense</option>
                  <option value="EUR">EUR - Euro</option>
                  <option value="COP">COP - Peso Colombiano</option>
                  <option value="ARS">ARS - Peso Argentino</option>
                  <option value="PEN">PEN - Sol Peruano</option>
                </select>
                {currency !== user?.currency && (
                  <button 
                    className="btn btn-primary" 
                    onClick={handleUpdateCurrency}
                    disabled={updatingCurrency}
                  >
                    {updatingCurrency ? '...' : 'Guardar'}
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Telegram Link */}
      <div className="settings-section">
        <h2>Vincular Telegram</h2>
        <div className="glass-card">
          <div className="settings-item" style={{ flexDirection: 'column', alignItems: 'flex-start', gap: 'var(--space-md)' }}>
            <div className="settings-item-info">
              <h3>
                <Link2 size={16} style={{ display: 'inline', marginRight: '6px', verticalAlign: 'middle' }} />
                Conectar con Telegram Bot
              </h3>
              <p style={{ marginTop: 'var(--space-xs)' }}>
                {user?.telegramLinked
                  ? '✅ Tu cuenta está vinculada con Telegram'
                  : 'Envía /vincular a @SpendWiseBot en Telegram para obtener un código'
                }
              </p>
            </div>

            {!user?.telegramLinked && (
              <div style={{ display: 'flex', gap: 'var(--space-sm)', width: '100%' }}>
                <input
                  type="text"
                  className="input"
                  placeholder="Código de vinculación"
                  value={linkCode}
                  onChange={(e) => setLinkCode(e.target.value.toUpperCase())}
                  maxLength={8}
                  style={{ flex: 1, fontFamily: 'monospace', letterSpacing: '0.1em' }}
                  id="telegram-link-code"
                />
                <button
                  className="btn btn-primary"
                  onClick={handleLinkTelegram}
                  disabled={linking || !linkCode.trim()}
                  id="link-telegram-btn"
                >
                  {linking ? '...' : 'Vincular'}
                </button>
              </div>
            )}

            {linkStatus === 'success' && (
              <div style={{ color: 'var(--accent-secondary)', fontSize: 'var(--font-size-sm)' }}>
                🎉 ¡Cuenta vinculada exitosamente!
              </div>
            )}
            {linkStatus && linkStatus !== 'success' && (
              <div className="error-text">{linkStatus}</div>
            )}
          </div>
        </div>
      </div>

      {/* Instructions */}
      <div className="settings-section">
        <h2>¿Cómo usar el Bot?</h2>
        <div className="glass-card" style={{ padding: 'var(--space-xl)' }}>
          <ol style={{
            listStyle: 'none',
            display: 'flex',
            flexDirection: 'column',
            gap: 'var(--space-md)',
            color: 'var(--text-secondary)',
            fontSize: 'var(--font-size-sm)',
          }}>
            <li>1️⃣ Busca <strong>@SpendWiseBot</strong> en Telegram</li>
            <li>2️⃣ Envía <code style={{ background: 'var(--bg-glass)', padding: '2px 6px', borderRadius: '4px' }}>/vincular</code> para obtener un código</li>
            <li>3️⃣ Ingresa el código arriba para vincular tu cuenta</li>
            <li>4️⃣ ¡Listo! Envía mensajes como <code style={{ background: 'var(--bg-glass)', padding: '2px 6px', borderRadius: '4px' }}>café 45</code> para registrar gastos</li>
          </ol>
        </div>
      </div>

      {/* Logout */}
      <div className="settings-section">
        <button className="btn btn-danger" onClick={logout} style={{ width: '100%' }} id="settings-logout-btn">
          <LogOut size={18} />
          Cerrar sesión
        </button>
      </div>
    </div>
  );
}
