import { useNavigate } from "react-router-dom";
import { Helmet } from "react-helmet-async";

import Layout from "../components/Layout";
import { useAuth } from "../context/AuthContext";

export default function Perfil() {
  const { user, profile, logout } = useAuth();
  const navigate = useNavigate();

  const nombre = profile?.nombre || user?.displayName || user?.email;
  const saludo = profile?.saludo || "Te damos la bienvenida";

  const handleLogout = async () => {
    try {
      await logout();
      navigate("/login");
    } catch (error) {
      console.error("Error al cerrar sesión:", error);
    }
  };

  return (
    <Layout>
      <Helmet>
        <title>EmiShop | Mi perfil</title>
        <meta
          name="description"
          content="Administrá tu cuenta de EmiShop."
        />
      </Helmet>

      <section className="presentacion">
        <span className="etiqueta">MI CUENTA</span>
        <h1>{saludo}, {nombre}</h1>
        <p>Sesión iniciada con: {user.email}</p>

        <button className="boton" type="button" onClick={handleLogout}>
          Cerrar sesión
        </button>
      </section>
    </Layout>
  );
}
