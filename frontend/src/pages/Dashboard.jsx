import { useNavigate } from 'react-router-dom';
import { Box, Typography, Button, Container } from '@mui/material';

const Dashboard = () => {
  const navigate = useNavigate();
  // Recuperamos los datos del usuario para personalizar el saludo
  const user = JSON.parse(localStorage.getItem('user'));

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login');
  };

  return (
    <Container>
      <Box sx={{ mt: 8, textAlign: 'center' }}>
        <Typography variant="h4" gutterBottom>
          ¡Bienvenido, {user?.email}!
        </Typography>
        <Typography variant="body1" color="textSecondary" paragraph>
          Has ingresado exitosamente con tu JWT. Pronto aquí estarán tus tareas.
        </Typography>
        <Button variant="outlined" color="secondary" onClick={handleLogout}>
          Cerrar Sesión
        </Button>
      </Box>
    </Container>
  );
};

export default Dashboard;