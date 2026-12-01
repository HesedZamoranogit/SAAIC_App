import { lazy, Suspense } from 'react'
import { Routes, Route, BrowserRouter, Navigate } from 'react-router-dom'
import { AdminRoute, GuestRoute, ProtectedRoute } from './components/auth/AuthRoutes'
import AppLayout from './components/layout/AppLayout'
import AuthProvider from './context/AuthProvider'

//Inicializacion de Lazy Loading
const Home = lazy(() => import('./pages/Home'));
const Login = lazy(() => import('./pages/Login'));
const Consultar = lazy(() => import('./pages/Consultar'));
const NuevaReserva = lazy(() => import('./pages/NuevaReserva'));
const MisReservas= lazy(() => import('./pages/MisReservas'));
const Reportes = lazy(() => import('./pages/Reportes'));
const Usuarios = lazy(() => import('./pages/Usuarios'));
const Catalogo = lazy(() => import('./pages/Catalogo'));
const Asistencia = lazy(() => import('./pages/Asistencia'));

function App() {

  //Enrutamiento basico
  return (
    <>
      <BrowserRouter>
        <AuthProvider>
          <Suspense fallback={<div>Loading...</div>}>
            <Routes>
              {/* Solo sin sesion */}
              <Route element={<GuestRoute />}>
                <Route path='/' element={<Login />} />
              </Route>

              {/* Solo con sesion, dentro del layout con Sidebar */}
              <Route element={<ProtectedRoute />}>
                <Route element={<AppLayout />}>
                  <Route path='/Home' element={<Home />} />
                  <Route path='/consultar-espacios' element={<Consultar />} />
                  <Route path='/reservas/nueva' element={<NuevaReserva />} />
                  <Route path='/reservas' element={<MisReservas />} />
                  <Route path='/asistencia' element={<Asistencia />} />

                  {/* Solo administrador */}
                  <Route element={<AdminRoute />}>
                    <Route path='/reportes' element={<Reportes />} />
                    <Route path='/usuarios' element={<Usuarios />} />
                    <Route path='/catalogos' element={<Catalogo />} />
                  </Route>
                </Route>
              </Route>

              {/* Rutas aun sin pagina */}
              <Route path='*' element={<Navigate to='/' replace />} />
            </Routes>
          </Suspense>
        </AuthProvider>
      </BrowserRouter>
    </>
  )
}

export default App
