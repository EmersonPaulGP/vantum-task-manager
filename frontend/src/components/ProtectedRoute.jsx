import { Navigate } from 'react-router-dom';

const ProtectedRoute = ({ children }) => {
  // Buscamos el token en el almacenamiento local del navegador
  const token = localStorage.getItem('token');

  // Si no hay token, lo mandamos al login inmediatamente y reemplazamos el historial
  // para que no pueda usar el botón de "Atrás" del navegador para volver a entrar.
  if (!token) {
    return <Navigate to="/login" replace />;
  }

  // Si hay token, renderizamos el componente hijo (en nuestro caso, el Dashboard)
  return children;
};

export default ProtectedRoute;