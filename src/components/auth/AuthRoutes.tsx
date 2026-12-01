import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';

//Solo usuarios autenticados; si no, se envia al login
export const ProtectedRoute = () => {
  const { isAuthenticated } = useAuth();

  if (!isAuthenticated) {
    return <Navigate to="/" replace />;
  }
  return <Outlet />;
};

//Solo administradores (va dentro de ProtectedRoute); el resto vuelve al Home. La API tambien lo valida
export const AdminRoute = () => {
  const { user } = useAuth();

  if (user?.rol !== 'Administrador') {
    return <Navigate to="/Home" replace />;
  }
  return <Outlet />;
};

//Solo usuarios sin sesion (login); al iniciar sesion siempre se entra al Dashboard (Home)
export const GuestRoute = () => {
  const { isAuthenticated } = useAuth();

  if (isAuthenticated) {
    return <Navigate to="/Home" replace />;
  }
  return <Outlet />;
};
