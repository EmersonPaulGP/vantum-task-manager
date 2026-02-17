import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    Box, Typography, Button, Container, Paper,
    Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
    Dialog, DialogTitle, DialogContent, DialogActions, TextField, MenuItem,
    IconButton, Chip, Tooltip, AppBar, Toolbar, TablePagination, Divider, CircularProgress, Backdrop
} from '@mui/material';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import AddTaskIcon from '@mui/icons-material/AddTask';
import LogoutIcon from '@mui/icons-material/Logout';
import DownloadIcon from '@mui/icons-material/Download';
import AssessmentIcon from '@mui/icons-material/Assessment';
import api from '../services/api';

const Dashboard = () => {
    const navigate = useNavigate();
    const user = JSON.parse(localStorage.getItem('user'));

    const [tasks, setTasks] = useState([]);
    const [openModal, setOpenModal] = useState(false);
    const [isEditing, setIsEditing] = useState(false);
    const [loading, setLoading] = useState(false);
    // currentTask ya tiene assignee y due_date listos
    const [currentTask, setCurrentTask] = useState({
        id: null, title: '', description: '', status: 'To Do', assignee: '', due_date: ''
    });

    const [page, setPage] = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(5);

    const handleChangePage = (event, newPage) => {
        setPage(newPage);
    };

    const handleChangeRowsPerPage = (event) => {
        setRowsPerPage(parseInt(event.target.value, 10));
        setPage(0);
    };

    useEffect(() => {
        fetchTasks();
    }, []);

    const fetchTasks = async () => {
        setLoading(true);
        try {
            const response = await api.get('/tasks?skip=0&limit=100');
            setTasks(response.data);
        } catch (error) {
            console.error("Error cargando tareas:", error);
        } finally {
            setLoading(false);
        }
    };

    const handleLogout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        navigate('/login');
    };

    const handleOpenNew = () => {
        setCurrentTask({ id: null, title: '', description: '', status: 'To Do', assignee: '', due_date: '' });
        setIsEditing(false);
        setOpenModal(true);
    };

    const handleOpenEdit = (task) => {
        setCurrentTask({ 
            id: task.id, 
            title: task.title, 
            description: task.description, 
            status: task.status,
            assignee: task.assignee,
            due_date: task.due_date
        });
        setIsEditing(true);
        setOpenModal(true);
    };

    const handleCloseModal = () => setOpenModal(false);

    const handleSaveTask = async () => {
        setLoading(true);
        try {
            if (isEditing) {
                await api.put(`/tasks/${currentTask.id}`, currentTask);
            } else {
                await api.post('/tasks', currentTask);
            }
            fetchTasks();
            handleCloseModal();
        } catch (error) {
            console.error("Error guardando tarea:", error);
            alert("Error: Verifica que los datos sean correctos.");
        } finally {
            setLoading(false);
        }
    };

    const handleDeleteTask = async (id) => {
        if (window.confirm("¿Estás seguro de eliminar esta tarea permanentemente?")) {
            setLoading(true); 
            try {
                await api.delete(`/tasks/${id}`);
                fetchTasks();
            } catch (error) {
                console.error("Error eliminando tarea:", error);
            } finally {
                setLoading(false); 
            }
        }
    };

    const handleExportLooker = async () => {
        try {
            const response = await api.get('/tasks/export', { responseType: 'blob' });

            const url = window.URL.createObjectURL(new Blob([response.data]));
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', 'tareas_looker_studio.csv');
            document.body.appendChild(link);
            link.click();
            link.remove();
        } catch (error) {
            console.error("Error exportando a CSV:", error);
            alert("No se pudo exportar el archivo.");
        }
    };

    const getStatusChip = (status) => {
        const statusConfig = {
            'To Do': { color: 'default', label: 'Por Hacer' },
            'In Progress': { color: 'info', label: 'En Progreso' },
            'Done': { color: 'success', label: 'Completado' }
        };
        const config = statusConfig[status] || statusConfig['To Do'];
        return <Chip label={config.label} color={config.color} size="small" sx={{ fontWeight: 'bold' }} />;
    };

    return (
        <Box sx={{ flexGrow: 1, bgcolor: '#f4f6f8', minHeight: '100vh', pb: 5 }}>
            <AppBar position="static" color="primary" elevation={0}>
                <Toolbar>
                    <Typography variant="h6" component="div" sx={{ flexGrow: 1, fontWeight: 'bold' }}>
                        Vantum Workspace
                    </Typography>
                    <Typography variant="body2" sx={{ mr: 3 }}>
                        {user?.email}
                    </Typography>
                    <Tooltip title="Cerrar Sesión">
                        <IconButton color="inherit" onClick={handleLogout}>
                            <LogoutIcon />
                        </IconButton>
                    </Tooltip>
                </Toolbar>
            </AppBar>

            <Container maxWidth="lg" sx={{ mt: 5 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
                    <Typography variant="h5" fontWeight="bold" color="text.primary">
                        Mis Tareas
                    </Typography>
                    <Box gap={2} display="flex">
                        <Button variant="outlined" color="secondary" startIcon={<DownloadIcon />} onClick={handleExportLooker}>
                            Exportar para Looker
                        </Button>
                        <Button variant="contained" color="primary" startIcon={<AddTaskIcon />} onClick={handleOpenNew} disableElevation>
                            Nueva Tarea
                        </Button>
                    </Box>
                </Box>

                <TableContainer component={Paper} elevation={2} sx={{ borderRadius: 2, overflow: 'hidden' }}>
                    <Table sx={{ minWidth: 650 }}>
                        <TableHead sx={{ bgcolor: '#ffffff' }}>
                            <TableRow>
                                <TableCell sx={{ fontWeight: 'bold', color: 'text.secondary' }}>ID</TableCell>
                                <TableCell sx={{ fontWeight: 'bold', color: 'text.secondary' }}>Título</TableCell>
                                <TableCell sx={{ fontWeight: 'bold', color: 'text.secondary' }}>Descripción</TableCell>
                                <TableCell sx={{ fontWeight: 'bold', color: 'text.secondary' }}>Asignado A</TableCell>
                                <TableCell sx={{ fontWeight: 'bold', color: 'text.secondary' }}>Vencimiento</TableCell>
                                <TableCell sx={{ fontWeight: 'bold', color: 'text.secondary' }}>Estado</TableCell>
                                <TableCell align="right" sx={{ fontWeight: 'bold', color: 'text.secondary' }}>Acciones</TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody sx={{ bgcolor: '#ffffff' }}>
                            {tasks.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={7} align="center" sx={{ py: 5, color: 'text.secondary' }}>
                                        No tienes tareas pendientes. ¡Buen trabajo!
                                    </TableCell>
                                </TableRow>
                            ) : (
                                tasks.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage).map((task) => (
                                    <TableRow key={task.id} hover sx={{ '&:last-child td, &:last-child th': { border: 0 } }}>
                                        <TableCell>{task.id}</TableCell>
                                        <TableCell sx={{ fontWeight: 500 }}>{task.title}</TableCell>
                                        <TableCell sx={{ color: 'text.secondary', maxWidth: 200, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                            {task.description || 'Sin descripción'}
                                        </TableCell>
                                        <TableCell>{task.assignee || '-'}</TableCell>
                                        <TableCell>{task.due_date || '-'}</TableCell>
                                        <TableCell>{getStatusChip(task.status)}</TableCell>
                                        <TableCell align="right">
                                            <Tooltip title="Editar">
                                                <IconButton color="primary" onClick={() => handleOpenEdit(task)} size="small" sx={{ mr: 1 }}>
                                                    <EditOutlinedIcon />
                                                </IconButton>
                                            </Tooltip>
                                            <Tooltip title="Eliminar">
                                                <IconButton color="error" onClick={() => handleDeleteTask(task.id)} size="small">
                                                    <DeleteOutlineIcon />
                                                </IconButton>
                                            </Tooltip>
                                        </TableCell>
                                    </TableRow>
                                ))
                            )}
                        </TableBody>
                    </Table>
                    
                    <TablePagination
                        rowsPerPageOptions={[5, 10, 25]}
                        component="div"
                        count={tasks.length}
                        rowsPerPage={rowsPerPage}
                        page={page}
                        onPageChange={handleChangePage}
                        onRowsPerPageChange={handleChangeRowsPerPage}
                        labelRowsPerPage="Tareas por página:"
                    />
                </TableContainer>

                <Box sx={{ mt: 6, mb: 4 }}>
                    <Typography variant="h5" fontWeight="bold" color="text.primary" sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                        <AssessmentIcon sx={{ mr: 1, color: 'primary.main' }} />
                        Health Monitor del Equipo
                    </Typography>
                    <Divider sx={{ mb: 3 }} />
                    <Paper elevation={2} sx={{ p: 2, borderRadius: 2, height: '400px', backgroundColor: '#fff', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
                        <iframe
                            width="100%"
                            height="100%"
                            src="https://lookerstudio.google.com/embed/reporting/00000000-0000-0000-0000-000000000000/page/1M"
                            frameBorder="0"
                            style={{ border: 0 }}
                            allowFullScreen
                            sandbox="allow-storage-access-by-user-activation allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox"
                            title="Looker Studio Report">
                        </iframe>
                    </Paper>
                </Box>

                <Dialog open={openModal} onClose={handleCloseModal} fullWidth maxWidth="sm" PaperProps={{ sx: { borderRadius: 2 } }}>
                    <DialogTitle sx={{ fontWeight: 'bold', pb: 1 }}>
                        {isEditing ? 'Editar Tarea' : 'Crear Nueva Tarea'}
                    </DialogTitle>
                    <DialogContent>
                        <TextField
                            autoFocus margin="dense" label="Título de la tarea" fullWidth variant="outlined"
                            value={currentTask.title}
                            onChange={(e) => setCurrentTask({ ...currentTask, title: e.target.value })}
                            sx={{ mb: 2, mt: 1 }}
                        />
                        <TextField
                            margin="dense" label="Descripción (Opcional)" fullWidth variant="outlined" multiline rows={3}
                            value={currentTask.description}
                            onChange={(e) => setCurrentTask({ ...currentTask, description: e.target.value })}
                            sx={{ mb: 2 }}
                        />
                        <TextField
                            margin="dense" label="Asignado a (Email/Nombre)" fullWidth variant="outlined"
                            value={currentTask.assignee || ''}
                            onChange={(e) => setCurrentTask({ ...currentTask, assignee: e.target.value })}
                            sx={{ mb: 2 }}
                        />
                        <TextField
                            margin="dense" label="Fecha de Vencimiento" type="date" fullWidth variant="outlined"
                            value={currentTask.due_date || ''}
                            onChange={(e) => setCurrentTask({ ...currentTask, due_date: e.target.value })}
                            InputLabelProps={{ shrink: true }}
                            sx={{ mb: 2 }}
                        />
                        <TextField
                            select margin="dense" label="Estado" fullWidth variant="outlined"
                            value={currentTask.status}
                            onChange={(e) => setCurrentTask({ ...currentTask, status: e.target.value })}
                        >
                            <MenuItem value="To Do">Por Hacer</MenuItem>
                            <MenuItem value="In Progress">En Progreso</MenuItem>
                            <MenuItem value="Done">Completado</MenuItem>
                        </TextField>
                    </DialogContent>
                    <DialogActions sx={{ px: 3, pb: 3 }}>
                        <Button onClick={handleCloseModal} color="inherit" sx={{ fontWeight: 'bold' }}>Cancelar</Button>
                        <Button onClick={handleSaveTask} variant="contained" color="primary" disableElevation sx={{ fontWeight: 'bold' }}>
                            {isEditing ? 'Actualizar' : 'Guardar Tarea'}
                        </Button>
                    </DialogActions>
                </Dialog>

                {/* El Backdrop que bloquea la pantalla mientras procesa la carga/guardado */}
                <Backdrop sx={{ color: '#fff', zIndex: (theme) => theme.zIndex.drawer + 1 }} open={loading}>
                    <CircularProgress color="inherit" />
                </Backdrop>

            </Container>
        </Box>
    );
};

export default Dashboard;