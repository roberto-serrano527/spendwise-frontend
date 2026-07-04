import { useAuth } from '../context/AuthContext';
import { getInitials } from '../utils/formatters';

export default function MobileHeader() {
  const { user } = useAuth();

  return (
    <header className="mobile-header" id="mobile-header">
      <div className="brand">💰 SpendWise</div>
      <div className="user-avatar" title={user?.fullName}>
        {getInitials(user?.fullName)}
      </div>
    </header>
  );
}
