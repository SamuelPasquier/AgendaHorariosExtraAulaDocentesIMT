import React, { useState, useEffect } from 'react';
import { Table, Button, Container, Row, Col, Modal, Form } from 'react-bootstrap';
import { HeaderPage } from '../components/HeaderPage.jsx';
import { getProgramarSesiones, getMateria } from '../api/tasks.api.js';
import { useNavigate } from 'react-router-dom';

import Calendar from 'react-calendar'; // Modificación: Se importa el componente Calendar
import 'react-calendar/dist/Calendar.css'; // Modificación: Se añade el CSS necesario para el calendario


export const EstudiantesSesionesReserva = () => {

    const [sesiones, setSesiones] = useState([]); // Estado para almacenar las sesiones
    const [showModal, setShowModal] = useState(false); // Estado para controlar el popup
    const [selectedSesion, setSelectedSesion] = useState(null); // Estado para almacenar la sesión seleccionada
    const navigate = useNavigate();

    const [departamentos, setDepartamentos] = useState([]); // Estado para los departamentos
    const [materias, setMaterias] = useState([]); // Estado para las materias
    const [selectedDepartamento, setSelectedDepartamento] = useState(''); // Estado para el departamento seleccionado
    const [selectedMateria, setSelectedMateria] = useState(''); // Estado para la materia seleccionada

    const [selectedDate, setSelectedDate] = useState(new Date());

    useEffect(() => {
        const fetchSesiones = async () => {
            try {
                const res = await getProgramarSesiones(); // Obtener datos de sesiones desde la base de datos
                setSesiones(res.data);
            } catch (error) {
                console.error('Error al obtener sesiones:', error);
            }
        };
        const fetchMaterias = async () => {
            try {
                const res = await getMateria(); // Obtener datos de materias desde la base de datos
                const materiasData = res.data;
                const departamentosData = [...new Set(materiasData.map(m => m.departamento))];
                setDepartamentos(departamentosData);
                setMaterias(materiasData);
            } catch (error) {
                console.error('Error al obtener materias:', error);
            }
        };

        fetchSesiones();
        fetchMaterias();
    }, []);

    const adjustDateForTimezone = (date) => {
        const adjustedDate = new Date(date);
        adjustedDate.setDate(adjustedDate.getDate() - 1); // Ajustamos la fecha hacia adelante para compensar la diferencia de zona horaria
        return adjustedDate;
    };


    // Filtrar sesiones según los filtros seleccionados
    const sesionesFiltradas = sesiones.filter(sesion => {
        return (
            (selectedDepartamento ? sesion.departamento === selectedDepartamento : true) &&
            (selectedMateria ? sesion.materia === selectedMateria : true) &&
            sesion.estado === 'Aceptado' &&
            new Date(sesion.fecha).toDateString() === adjustDateForTimezone(selectedDate).toDateString()
        );
    });



    // Generar contenido de la columna Descripción
    const generarDescripcion = (sesion) => {
        const { modalidad, plataforma, ambiente, detalleambiente } = sesion;
        let descripcion = '';

        if (modalidad === 'Virtual') {
            if (plataforma === 'Otro') {
                descripcion = `La sesión es <b>virtual</b> cuyo medio es definido por el docente, si reserva la sesión recibirá un mensaje de confirmación y detalles una vez se confirme la misma.`;
            } else {
                descripcion = `La sesión es <b>virtual</b> mediante la plataforma de <b>${plataforma}</b>, si reserva la sesión recibirá un mensaje de confirmación y detalles una vez se confirme la misma.`;
            }
        } else if (modalidad === 'Presencial') {
            if (ambiente === 'Otro') {
                descripcion = `La sesión es <b>presencial</b> cuyo ambiente es definido por el docente con la siguiente descripción previa: <b>${detalleambiente}</b>, si reserva la sesión recibirá un mensaje de confirmación y detalles una vez se confirme la misma.`;
            } else {
                descripcion = detalleambiente === 'none'
                    ? `La sesión es <b>presencial</b> en el siguiente ambiente: <b>${ambiente}</b>, si reserva la sesión recibirá un mensaje de confirmación y detalles una vez se confirme la misma.`
                    : `La sesión es <b>presencial</b> en el siguiente ambiente: <b>${ambiente}</b> - <b>${detalleambiente}</b>, si reserva la sesión recibirá un mensaje de confirmación y detalles una vez se confirme la misma.`;
            }
        } else if (modalidad === 'Ambos') {
            if (plataforma === 'Otro' && ambiente === 'Otro') {
                descripcion = `La sesión es <b>virtual</b> cuyo medio es definido por el docente y <b>presencial</b> cuyo ambiente es definido por el docente con la siguiente descripción previa: <b>${detalleambiente}</b>, si reserva la sesión recibirá un mensaje de confirmación y detalles una vez se confirme la misma.`;
            } else if (plataforma === 'Otro') {
                descripcion = `La sesión es <b>virtual</b> cuyo medio es definido por el docente y <b>presencial</b> en el siguiente ambiente: <b>${ambiente}</b>, si reserva la sesión recibirá un mensaje de confirmación y detalles una vez se confirme la misma.`;
            } else if (ambiente === 'Otro') {
                descripcion = `La sesión es <b>virtual</b> mediante la plataforma de <b>${plataforma}</b> y <b>presencial</b> cuyo ambiente es definido por el docente con la siguiente descripción previa: <b>${detalleambiente}</b>, si reserva la sesión recibirá un mensaje de confirmación y detalles una vez se confirme la misma.`;
            } else {
                descripcion = detalleambiente === 'none'
                    ? `La sesión es <b>virtual</b> mediante la plataforma de <b>${plataforma}</b> y <b>presencial</b> en el siguiente ambiente: <b>${ambiente}</b>, si reserva la sesión recibirá un mensaje de confirmación y detalles una vez se confirme la misma.`
                    : `La sesión es <b>virtual</b> mediante la plataforma de <b>${plataforma}</b> y <b>presencial</b> en el siguiente ambiente: <b>${ambiente}</b> - <b>${detalleambiente}</b>, si reserva la sesión recibirá un mensaje de confirmación y detalles una vez se confirme la misma.`;
            }
        }

        return descripcion;
    };

    // Función para formatear la hora y quitar los segundos
    const formatearHora = (hora) => {
        return hora.slice(0, 5); // Quita los segundos de la hora
    };

    // Función para abrir el modal
    const handleReservaClick = (sesion) => {
        setSelectedSesion(sesion);
        setShowModal(true);
    };

    // Función para cerrar el modal
    const handleClose = () => {
        setShowModal(false);
        setSelectedSesion(null);
    };

    // Función para confirmar la reserva y redirigir
    const handleConfirmar = () => {
        // Redirigir a la página de formulario de sesiones
        navigate('/formulariosesionesimt', {
            state: { docente: selectedSesion.docente, fecha: selectedSesion.fecha, materia: selectedSesion.materia, horaInicio: selectedSesion.horaInicio, horaFin: selectedSesion.horaFin, modalidad: selectedSesion.modalidad } // Pasar datos de fecha y materia
        });
    };

    // Manejar el cambio en el filtro de departamento
    const handleDepartamentoChange = (event) => {
        setSelectedDepartamento(event.target.value);
        setSelectedMateria(''); // Limpiar materia cuando se cambia el departamento
    };

    // Manejar el cambio en el filtro de materia
    const handleMateriaChange = (event) => {
        setSelectedMateria(event.target.value);
    };

    // Manejar el cambio en el filtro de fecha
    const handleDateChange = (date) => { // Manejar el cambio en el filtro de fecha
        setSelectedDate(date);
    };

    return (
        <>
            {/* Header */}
            <HeaderPage
                header1="Reserva de Sesiones"
                paragraph="Bienvenido al Panel para Reservar Sesiones"
            />

            <Container fluid style={{ padding: '20px' }}>
                <Row>
                    <Col>
                        <Form>
                            <Form.Group controlId="formDepartamento">
                                <Form.Label>Departamento</Form.Label>
                                <Form.Control
                                    as="select"
                                    value={selectedDepartamento}
                                    onChange={handleDepartamentoChange}
                                >
                                    <option value="">Todos los departamentos</option>
                                    {departamentos.map(departamento => (
                                        <option key={departamento} value={departamento}>{departamento}</option>
                                    ))}
                                </Form.Control>
                            </Form.Group>

                            <Form.Group controlId="formMateria">
                                <Form.Label>Materia</Form.Label>
                                <Form.Control
                                    as="select"
                                    value={selectedMateria}
                                    onChange={handleMateriaChange}
                                    disabled={!selectedDepartamento} // Habilitar solo si hay un departamento seleccionado
                                >
                                    <option value="">Todas las materias</option>
                                    {materias.filter(materia => materia.departamento === selectedDepartamento).map(materia => (
                                        <option key={materia.materia} value={materia.materia}>{materia.materia}</option>
                                    ))}
                                </Form.Control>
                            </Form.Group>
                            <Form.Group controlId="formFecha">
                                <h3 style={{ textAlign: 'center', paddingTop: '5%' }}>Seleccione la Fecha</h3>
                                {/* **Modificación**: Mostrar el componente Calendar */}
                                <div style={{ display: 'flex', justifyContent: 'center', marginTop: '20px' }}>
                                    <Calendar
                                        onChange={handleDateChange}
                                        value={selectedDate}
                                        /* **Modificación**: Se añaden estilos inline para centrar y estilizar el calendario */
                                        style={{
                                            borderRadius: '25px', // Bordes redondeados
                                            backgroundColor: '#f0f0f0', // Fondo gris claro
                                            border: '1px solid #ddd', // Borde suave
                                            boxShadow: '0px 4px 8px rgba(0, 0, 0, 0.1)', // Sombra ligera
                                            padding: '10px',
                                            fontSize: '28px', // Hacer más grande el texto
                                        }}
                                    />
                                </div>
                            </Form.Group>
                        </Form>
                    </Col>
                    <Col md={8}>
                        <h2 style={{ textAlign: 'center', fontWeight: 'bold' }}>Sesiones disponibles del día seleccionado</h2>
                        <div className="table-responsive">
                            <Table striped bordered hover>
                                <thead>
                                    <tr>
                                        <th>Docente</th>
                                        <th>Departamento</th>
                                        <th>Materia</th>
                                        <th>Fecha</th>
                                        <th>Hora</th>
                                        <th>Descripción</th>
                                        <th>Reservación</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {sesionesFiltradas.map(sesion => (
                                        <tr key={sesion.id}>
                                            <td>{sesion.docente}</td>
                                            <td>{sesion.departamento}</td>
                                            <td>{sesion.materia}</td>
                                            <td>{new Date(sesion.fecha + 'T00:00:00').toLocaleDateString()}</td>
                                            <td>{formatearHora(sesion.horaInicio)} - {formatearHora(sesion.horaFin)}</td>
                                            <td dangerouslySetInnerHTML={{ __html: generarDescripcion(sesion) }} />
                                            <td>
                                                {sesion.nombreestudiante === 'none' && sesion.carreraestudiante === 'none' && sesion.semestreestudiante === 'none' && sesion.atencion === 'none' && sesion.temaconsulta === 'none' ? (
                                                    <Button variant="primary" onClick={() => handleReservaClick(sesion)}>Reserva Aquí</Button>
                                                ) : (
                                                    <i style={{ textAlign: 'center' }}><strong>Reservado</strong></i>
                                                )}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </Table>
                        </div>
                    </Col>
                </Row>


                {/* Modal de confirmación */}
                <Modal show={showModal} onHide={handleClose}>
                    <Modal.Header closeButton>
                        <Modal.Title>Confirmar Reserva</Modal.Title>
                    </Modal.Header>
                    <Modal.Body>
                        <p>¿Deseas confirmar la reserva de esta sesión?</p>
                        {selectedSesion && (
                            <ul>
                                <li>Docente: {selectedSesion.docente}</li>
                                <li>Materia: {selectedSesion.materia}</li>
                                <li>Fecha: {new Date(selectedSesion.fecha + 'T00:00:00').toLocaleDateString()}</li>
                                <li>Hora: {formatearHora(selectedSesion.horaInicio)} - {formatearHora(selectedSesion.horaFin)}</li>
                                <li>Modalidad: {selectedSesion.modalidad}</li>
                            </ul>
                        )}
                    </Modal.Body>
                    <Modal.Footer>
                        <Button variant="secondary" onClick={handleClose}>
                            Cancelar
                        </Button>
                        <Button variant="primary" onClick={handleConfirmar}>
                            Confirmar
                        </Button>
                    </Modal.Footer>
                </Modal>
            </Container >
        </>
    )
}