import { Navigate } from 'react-router-dom';
import { isTokenValid } from '../../services/api';

/**
 * Blocks unauthenticated access to protected admin routes.
 */
function ProtectedRoute({ children }) {
  if (!isTokenValid()) {
    return (
      <Navigate
        to="/signin"
        replace
        state={{ errorMessage: 'Please sign in to access the hostel admin dashboard.' }}
      />
    );
  }

  return children;
}

export default ProtectedRoute;
