import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { ThemeProvider, createTheme, CssBaseline } from '@mui/material';

// Importamos nuestras páginas (aunque aún estén vacías, las preparamos)
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import ProtectedRoute from './components/ProtectedRoute';

// Puntos extra: Tema básico de Material UI
const theme = createTheme({
  palette: {
    mode: 'light',
    primary: {
      main: '#1976d2', // Azul profesional
    },
    secondary: {
      main: '#dc004e',
    },
    background: {
      default: '#f4f6f8'
    }
  },
});

function App() {
  return (
    <ThemeProvider theme={theme}>
      {/* CssBaseline normaliza los estilos del navegador */}
      <CssBaseline /> 
      <Router>
        <Routes>
          {/* Ruta pública */}
          <Route path="/login" element={<Login />} />

          {/* Ruta protegida: El Dashboard vive dentro de ProtectedRoute */}
          <Route 
            path="/dashboard" 
            element={
              <ProtectedRoute>
                <Dashboard />
              </ProtectedRoute>
            } 
          />

          {/* Redirección por defecto: si entras a "/", te manda al dashboard (y de ahí, si no hay token, te botará al login) */}
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </Router>
    </ThemeProvider>
  );
}

export default App;