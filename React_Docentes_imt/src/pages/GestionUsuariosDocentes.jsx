import React, { useState, useEffect } from 'react'
import { Container, Dropdown, Table, Form, Button, Card, Alert, Navbar, Nav } from "react-bootstrap";
import { useNavigate } from "react-router-dom";
import { HeaderPage } from "../components/HeaderPage.jsx";
import { getUsersDocentes, editarUsersDocentes } from '../api/tasks.api.js';
export const GestionUsuariosDocentes = () => {
    const navigate = useNavigate();

    const [nombreDocente, setNombreDocente] = useState('');
    const [tipoDocente, setTipoDocente] = useState('');
    const [docentes, setDocentes] = useState([]);
    const [docentesModificados, setDocentesModificados] = useState({});
    const [mensajeExito, setMensajeExito] = useState(false);

    useEffect(() => {
        const usuarioLogueado = localStorage.getItem('usuario');
        if (!usuarioLogueado) {
            navigate('/login');
        } else {
            const usuariologin = JSON.parse(usuarioLogueado)
            setNombreDocente(usuariologin.nombre);
            setTipoDocente(usuariologin.tipodocente);
        }
        const cargarDocentes = async () => {
            try {
                const response = await getUsersDocentes(); // Llamada a la API para obtener docentes
                setDocentes(response.data); // Almacenar los datos de los docentes en el estado
            } catch (error) {
                console.error('Error al cargar docentes:', error);
            }
        };

        cargarDocentes();
    }, [navigate]);

    // Función para manejar el cambio en el switch
    const handleSwitchChange = (id, isActive) => {
        setDocentesModificados(prevState => ({
            ...prevState,
            [id]: isActive ? 'activo' : 'inactivo' // Guardar el estado modificado del switch
        }));
    };

    // Función para aplicar los cambios
    const handleAplicarCambios = async () => {
        try {
            for (const id in docentesModificados) {
                const nuevoEstado = docentesModificados[id];
                await editarUsersDocentes(id, { actividad: nuevoEstado }); // Llamada a la API para editar los docentes
            }
            // Recargar la lista de docentes después de aplicar los cambios
            const response = await getUsersDocentes();
            setDocentes(response.data);
            setDocentesModificados({});
            // Mostrar mensaje de éxito y ocultarlo después de 3 segundos
            setMensajeExito(true);
            setTimeout(() => {
                setMensajeExito(false);
            }, 3000);
        } catch (error) {
            console.error('Error al aplicar cambios:', error);
        }
    };

    const handleLogout = () => {
        localStorage.removeItem('usuario');
        navigate('/login');
    };

    const handleRegistro = () => {
        navigate('/docentes_registro_sesiones');
    };
    const handleSesiones = () => {
        navigate('/sesiones');
    };
    const handleGestionSesiones = () => {
        navigate('/gestionsesiones');
    };
    const handleHistorial = () => {
        navigate('/historialsesionesimt');
    };

    return (
        <>
            {/* Header */}
            <HeaderPage
                header1="Gestión de Usuarios"
                paragraph="Bienvenido al Panel donde Gestiona el Estado de Actividad de los Docentes"
            />
            {/* Navbar */}
            <Navbar variant="light" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
                <Nav className="me-auto">
                    <Navbar.Text style={{ color: 'rgba(0,0,0,1)', fontSize: '1.2rem', fontWeight: '700', paddingLeft: '40px' }}>
                        Bienvenido(a) {nombreDocente}
                    </Navbar.Text>
                </Nav>
                <Nav className="ms-auto">
                    <Nav.Link onClick={handleLogout} style={{ color: 'rgba(0,0,0,1)', fontSize: '1.2rem', fontWeight: '700', paddingRight: '30px' }}>
                        Cerrar Sesión
                    </Nav.Link>
                    {tipoDocente === 'Director de Carrera' &&
                        <Dropdown drop="start" style={{ paddingRight: '15px' }}>
                            <Dropdown.Toggle variant="link" style={{ color: 'rgba(0,0,0,1)', fontSize: '1.2rem', fontWeight: '700' }} />
                            <Dropdown.Menu>
                                <Dropdown.Item onClick={handleRegistro}>Registro Sesiones</Dropdown.Item>
                                <Dropdown.Item onClick={handleGestionSesiones}>Gestionar Sesiones</Dropdown.Item>
                                <Dropdown.Item onClick={handleSesiones}>Sesiones</Dropdown.Item>
                                <Dropdown.Item onClick={handleHistorial}>Historial</Dropdown.Item>
                            </Dropdown.Menu>
                        </Dropdown>
                    }
                </Nav>
            </Navbar>
            <Container className="mt-4">
                <h2 className="text-center"
                    style={{
                        fontSize: '3rem',
                        fontWeight: 'bold'
                    }}>Usuarios Activos</h2>

                {/* Mensaje de éxito a la derecha del botón */}
                {mensajeExito && (
                    <Alert variant="success" className="text-center mt-3">
                        Los cambios se aplicaron con éxito.
                    </Alert>
                )}

                <Button
                    className="mt-3"
                    onClick={handleAplicarCambios}
                    style={{ fontSize: '1.1rem', width: '100%', height: '50px', marginBottom: '30px' }}
                >
                    Aplicar Cambios
                </Button>

                <Table striped bordered hover responsive>
                    <thead>
                        <tr>
                            <th>Nombre del docente</th>
                            <th>Tipo Docente</th>
                            <th>Estado</th>
                        </tr>
                    </thead>
                    <tbody>
                        {docentes.length > 0 ? (
                            docentes.map(docente => (
                                <tr key={docente.id}>
                                    <td>{docente.nombre}</td>
                                    <td>{docente.tipodocente}</td>
                                    <td>
                                        {/* Mostrar el estado de actividad */}
                                        {docente.actividad}
                                        <br />
                                        {/* Switch debajo del estado */}
                                        <Form.Check
                                            type="switch"
                                            id={`switch-${docente.id}`}
                                            label=""
                                            checked={docentesModificados[docente.id] !== undefined ? docentesModificados[docente.id] === 'activo' : docente.actividad === 'activo'}
                                            onChange={(e) => handleSwitchChange(docente.id, e.target.checked)}
                                        />
                                    </td>
                                </tr>
                            ))
                        ) : (
                            <tr><td colSpan="3" className="text-center">No hay docentes disponibles</td></tr>
                        )}
                    </tbody>
                </Table>
                {/* Mensaje de éxito a la derecha del botón */}
                {mensajeExito && (
                    <Alert variant="success" className="text-center mt-3">
                        Los cambios se aplicaron con éxito.
                    </Alert>
                )}

                <Button
                    className="mt-3"
                    onClick={handleAplicarCambios}
                    style={{ fontSize: '1.1rem', width: '100%', height: '50px', marginBottom: '30px' }}
                >
                    Aplicar Cambios
                </Button>
            </Container>
        </>
    );
}