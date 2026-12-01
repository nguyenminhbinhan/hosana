import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function ProtectedRoute({ children }) {
  const { isAuthenticated, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="container py-5 my-5 text-center">
        <div className="stage-card p-5 d-inline-block">
          <div className="spinner-border text-warning mb-3" role="status">
            <span className="visually-hidden">Đang xác thực...</span>
          </div>
          <p className="mb-0 text-stage-muted">Đang kiểm tra phiên đăng nhập quản trị...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  return children;
}
