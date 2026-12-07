
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";

import { Helmet } from "react-helmet-async";

import Layout from "./components/Layout";
import ItemListContainer from "./pages/ItemListContainer";
import Login from "./pages/Login";
import Registro from "./pages/Registro";
import Carrito from "./pages/Carrito";
import Perfil from "./pages/Perfil";
import { useAuth } from "./context/AuthContext";
import GestionCupones from "./pages/GestionCupones";
import Productos from "./pages/Productos";
import GestionProductos from "./pages/GestionProductos";

import "./App.css";

// Página de inicio: muestra solamente productos en oferta
function Inicio() {
  return (
    <Layout>
      <Helmet>
        <title>EmiShop | Inicio</title>
        <meta
          name="description"
          content="Encontrá accesorios tecnológicos para equipar tu espacio en EmiShop."
        />
      </Helmet>

      <section className="presentacion">
        <span className="etiqueta">TECNOLOGÍA PARA TU DÍA A DÍA</span>

        <h1>Tu próximo upgrade empieza acá, en EmiShop.</h1>

        <p>
          Encontrá accesorios para equipar tu espacio con comodidad y estilo.
        </p>

        <a className="boton" href="#productos">
          Explorar productos
        </a>
      </section>

      <ItemListContainer soloOfertas />
    </Layout>
  );
}

// Protección para usuarios autenticados
function RutaProtegida({ children }) {
  const { user, loading } = useAuth();

  if (loading) {
    return <p role="status">Verificando sesión...</p>;
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return children;
}

// Protección exclusiva para administradores
function RutaAdmin({ children }) {
  const { user, loading, isAdmin } = useAuth();

  if (loading) {
    return <p role="status">Verificando permisos...</p>;
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (!isAdmin) {
    return <Navigate to="/" replace />;
  }

  return children;
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route
          path="/"
          element={<Inicio />}
        />

        <Route
          path="/productos"
          element={<Productos />}
        />

        <Route
          path="/login"
          element={<Login />}
        />

        <Route
          path="/registro"
          element={<Registro />}
        />

        <Route
          path="/perfil"
          element={
            <RutaProtegida>
              <Perfil />
            </RutaProtegida>
          }
        />

        <Route
          path="/carrito"
          element={<Carrito />}
        />

        <Route
          path="/admin/cupones"
          element={
            <RutaAdmin>
              <GestionCupones />
            </RutaAdmin>
          }
        />

        <Route
          path="/admin/productos"
          element={
            <RutaAdmin>
              <GestionProductos />
            </RutaAdmin>
          }
        />
        <Route
          path="*"
          element={<Navigate to="/" replace />}
        />
      </Routes>
    </BrowserRouter>
  );
}
