
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import Layout from "../components/Layout";
import { useAuth } from "../context/AuthContext";
import { Helmet } from "react-helmet-async";


export default function Login() {
const { login } = useAuth();
const navigate = useNavigate();

const [email, setEmail] = useState("");
const [password, setPassword] = useState("");
const [error, setError] = useState("");
const [loading, setLoading] = useState(false);

const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
    await login(email, password);
    navigate("/perfil");
    } catch (err) {
    if (
        err.code === "auth/invalid-credential" ||
        err.code === "auth/user-not-found" ||
        err.code === "auth/wrong-password"
    ) {
        setError("El correo electrónico o la contraseña son incorrectos.");
    } else {
        setError("No se pudo iniciar sesión. Intentá nuevamente.");
        console.error(err);
    }
    } finally {
    setLoading(false);
    }
};

return (
    <Layout>
        <Helmet>
<title>EmiShop | Iniciar sesión</title>
<meta
    name="description"
    content="Ingresá a tu cuenta de EmiShop."
/>
</Helmet>
    <section className="presentacion">
        <h1>Iniciar sesión</h1>
        <p>Ingresá a tu cuenta de EmiShop.</p>

        <form className="auth-form" onSubmit={handleSubmit}>
        <label htmlFor="email">Correo electrónico</label>
        <input
            id="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="tu@email.com"
            autoComplete="email"
            required
        />

        <label htmlFor="password">Contraseña</label>
        <input
            id="password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Tu contraseña"
            autoComplete="current-password"
            required
        />

        {error && <p role="alert">{error}</p>}

        <button className="boton" type="submit" disabled={loading}>
            {loading ? "Ingresando..." : "Ingresar"}
        </button>
        </form>

        <p>
        ¿Todavía no tenés cuenta? <Link to="/registro">Registrate acá</Link>
        </p>
    </section>
    </Layout>
);
}
