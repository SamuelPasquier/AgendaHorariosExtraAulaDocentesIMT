import React, { useState } from "react";
import { Container, Form, Button, Card, Alert, Navbar, Nav } from "react-bootstrap";
import { useNavigate, useLocation } from "react-router-dom";
import { HeaderPage } from "../components/HeaderPage.jsx";
import { getUsersDocentes } from "../api/tasks.api.js"
export const Login = () => {
    const [correo, setCorreo] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [sugerencias, setSugerencias] = useState([]);
    const navigate = useNavigate();
    const location = useLocation();

    useState(() => {
        if (location.state?.error) {
            setError(location.state.error);
        }
    }, [location.state]);
    // Función para obtener sugerencias de correos
    const handleCorreoChange = async (e) => {
        const inputCorreo = e.target.value;
        setCorreo(inputCorreo);

        if (inputCorreo.length >= 1) { // Mostrar sugerencias a partir de 2 caracteres
            try {
                const res = await getUsersDocentes(); // Obtener la lista de docentes
                const docentes = res.data;

                // Filtrar docentes cuyos correos contengan el valor ingresado
                const correosFiltrados = docentes
                    .map(docente => docente.correo)
                    .filter(correo => correo.toLowerCase().includes(inputCorreo.toLowerCase()));

                setSugerencias(correosFiltrados); // Actualizar las sugerencias
            } catch (error) {
                console.error("Error al obtener usuarios:", error);
            }
        } else {
            setSugerencias([]); // Limpiar sugerencias si el input es muy corto
        }
    };

    const handleSugerenciaClick = (correoSeleccionado) => {
        setCorreo(correoSeleccionado);
        setSugerencias([]); // Limpiar las sugerencias cuando se selecciona una
    };

    const handleLogin = async (e) => {
        e.preventDefault();
        try {
            const res = await getUsersDocentes();
            const docentes = res.data;
            const docente = docentes.find(d => d.correo === correo && d.password === password);
            if (docente) {
                // Almacenar los datos del usuario en localStorage
                localStorage.setItem('usuario', JSON.stringify(docente));
                // Redirigir a la página de registro de sesiones
                navigate("/sesiones", { state: { nombre: docente.nombre } });
            } else {
                setError("Credenciales Incorrectas, por favor verificar y reintentar");
            }
        } catch (error) {
            console.error("Error al obtener usuarios:", error);
            setError("Ocurrió un error al intentar iniciar sesión. Por favor, inténtelo de nuevo más tarde.");
        }
    };
    return (
        <>
            {/* Header */}
            <HeaderPage
                header1="Iniciar Sesión"
                paragraph="Bienvenido, ingrese sus credenciales para ingresar."
            />
            {/* Formulario */}
            <Container className="d-flex justify-content-center mt-4">
                <Card style={{ width: '30rem', padding: '1rem', boxShadow: '0 4px 8px rgba(0,0,0,0.8)', borderRadius: '30px' }}>
                    <Card.Body>
                        <h1 className="mb-4">Login Docentes</h1>
                        {error && <Alert variant="danger">{error}</Alert>}
                        <Form onSubmit={handleLogin}>
                            <Form.Group controlId="formCorreo" className="mb-3">
                                <Form.Label>Correo Institucional</Form.Label>
                                <Form.Control
                                    type="email"
                                    placeholder="Ingrese su correo institucional"
                                    value={correo}
                                    onChange={handleCorreoChange}
                                    required
                                />
                                {/* Mostrar sugerencias de correos */}
                                {sugerencias.length > 0 && (
                                    <ul style={{ listStyleType: 'none', padding: 0, marginTop: '10px', backgroundColor: '#f8f9fa', borderRadius: '5px', boxShadow: '0 4px 8px rgba(0,0,0,0.1)' }}>
                                        {sugerencias.map((sugerencia, index) => (
                                            <li key={index}
                                                style={{ padding: '10px', cursor: 'pointer' }}
                                                onClick={() => handleSugerenciaClick(sugerencia)}>
                                                {sugerencia}
                                            </li>
                                        ))}
                                    </ul>
                                )}
                            </Form.Group>
                            <Form.Group controlId="formPassword" className="mb-3">
                                <Form.Label>Contraseña</Form.Label>
                                <Form.Control
                                    type="password"
                                    placeholder="Ingrese su contraseña"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    required
                                />
                            </Form.Group>
                            <Button type="submit" className="w-100" variant="success">Iniciar Sesión</Button>
                        </Form>
                        <div className="mt-3 text-center">
                            <p>Si no tienes cuenta, <a href="/createusers" style={{ color: 'blue', textDecoration: 'underline' }}>crea una</a></p>
                        </div>
                    </Card.Body>
                </Card>
            </Container>
        </>
    )
}
