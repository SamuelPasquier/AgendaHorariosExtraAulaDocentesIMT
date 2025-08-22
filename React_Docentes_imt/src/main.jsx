import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { CrearUsuarios } from './pages/CrearUsuarios.jsx';
import { Login } from './pages/Login.jsx';
import { DocentesRegistroSesiones } from './pages/DocenteRegistroSesiones.jsx';
import { Sesiones } from './pages/Sesiones.jsx';
import { GestionSesiones } from './pages/GestionSesiones.jsx';
import { EstudiantesSesionesReserva } from './pages/EstudiantesSesionesReserva.jsx';
import { FormularioReserva } from './pages/FormularioReserva.jsx';
import { Marketing } from './pages/Marketing.jsx';
import { HistorialSesiones } from './pages/HistorialSesiones.jsx';
import { GestionUsuariosDocentes } from './pages/GestionUsuariosDocentes.jsx';
import { DocentesHistorial } from './pages/DocentesHistorial.jsx';
// Componente para mostrar un mensaje de error en la página de login
const LoginWithError = ({ error }) => {
  return <Login errorMessage={error} />;
};

// Ruta privada con verificación de autenticación y estado de actividad
const PrivateRoute = ({ element: Component }) => {
  const usuario = localStorage.getItem('usuario');
  const isAuthenticated = !!usuario;

  if (!isAuthenticated) {
    // Si no está autenticado, redirige al login
    return <Navigate to="/login" />;
  }

  const usuarioData = JSON.parse(usuario);
  const { actividad } = usuarioData;

  if (actividad !== 'activo') {
    // Si el usuario no está activo, redirige al login con mensaje de error
    return <Navigate to="/login" replace state={{ error: "Su usuario no se encuentra activo" }} />;
  }

  // Si está autenticado y activo, renderiza el componente
  return <Component />;
};
const root = ReactDOM.createRoot(document.getElementById('root'));

root.render(
  <React.StrictMode>
    <BrowserRouter>
      <Routes>
        <Route path='/createusers' element={<CrearUsuarios />} />
        <Route
          path='/login'
          element={<LoginWithError error={location.state?.error} />} // Pasamos el mensaje de error si lo hay
        />
        <Route path='/docentes_registro_sesiones' element={<PrivateRoute element={DocentesRegistroSesiones} />} />
        <Route path='/sesiones' element={<PrivateRoute element={Sesiones} />} />
        <Route path='/gestionsesiones' element={<PrivateRoute element={GestionSesiones} />} />
        <Route path='/reservasesionesimt' element={<EstudiantesSesionesReserva />} />
        <Route path='/formulariosesionesimt' element={<FormularioReserva />} />
        <Route path="/marketing" element={<Marketing />} />
        <Route path="/historialsesionesimt" element={<HistorialSesiones />} />
        <Route path="/historialdocentessesionesimt" element={<DocentesHistorial/>} />
        <Route path='/gestionusuariosdocentesimt' element={<PrivateRoute element={GestionUsuariosDocentes} />} />
      </Routes>
    </BrowserRouter>
  </React.StrictMode>,
)
