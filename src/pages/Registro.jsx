
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Helmet } from "react-helmet-async";

import Layout from "../components/Layout";
import { useAuth } from "../context/AuthContext";

export default function Registro() {
const { register } = useAuth();
const navigate = useNavigate();

const [nombre, setNombre] = useState("");
const [email, setEmail] = useState("");
const [password, setPassword] = useState("");
const [confirmPassword, setConfirmPassword] = useState("");
const [saludo, setSaludo] = useState("Te damos la bienvenida");

const [error, setError] = useState("");
const [loading, setLoading] = useState(false);

const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!nombre.trim()) {
    setError("Ingresá tu nombre.");
    return;
    }

    if (password.length < 6) {
    setError("La contraseña debe tener al menos 6 caracteres.");
    return;
    }

    if (password !== confirmPassword) {
    setError("Las contraseñas no coinciden.");
    return;
    }

    setLoading(true);

    try {
    await register(
        nombre.trim(),
        email,
        password,
        saludo
    );

    navigate("/perfil");
    } catch (err) {
    console.error("Error al registrar usuario:", err);

    if (err.code === "auth/email-already-in-use") {
        setError("Este correo electrónico ya está registrado.");
    } else if (err.code === "auth/weak-password") {
        setError("La contraseña es demasiado débil.");
    } else if (err.code === "auth/invalid-email") {
        setError("El correo electrónico no es válido.");
    } else if (err.code === "permission-denied") {
        setError("No tenés permisos para guardar tu perfil.");
    } else {
        setError("No se pudo crear la cuenta. Intentá nuevamente.");
    }
    } finally {
    setLoading(false);
    }
};

return (
    <Layout>
    <Helmet>
        <title>EmiShop | Crear cuenta</title>
        <meta
        name="description"
        content="Registrate en EmiShop y descubrí nuestros productos."
        />
    </Helmet>

    <section className="presentacion">
        <h1>Crear cuenta</h1>
        <p>Completá tus datos para registrarte en EmiShop.</p>

        <form className="auth-form" onSubmit={handleSubmit}>
        <label htmlFor="nombre">
            Nombre
        </label>

        <input
            id="nombre"
            type="text"
            value={nombre}
            onChange={(e) => setNombre(e.target.value)}
            placeholder="Tu nombre"
            autoComplete="given-name"
            maxLength={50}
            required
        />

        
        <label htmlFor="saludo">
            ¿Cómo preferís que te saludemos?
        </label>

        <select
            id="saludo"
            value={saludo}
            onChange={(e) => setSaludo(e.target.value)}
            required
        >
        <option value="Bienvenido">Masculino</option>
        <option value="Bienvenida">Femenino</option>
        <option value="Te damos la bienvenida">Neutro</option>
        </select>


        <label htmlFor="email">
            Correo electrónico
        </label>

        <input
            id="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="tu@email.com"
            autoComplete="email"
            required
        />

        <label htmlFor="password">
            Contraseña
        </label>

        <input
            id="password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Mínimo 6 caracteres"
            autoComplete="new-password"
            required
        />

        <label htmlFor="confirmPassword">
            Confirmar contraseña
        </label>

        <input
            id="confirmPassword"
            type="password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            placeholder="Repetí tu contraseña"
            autoComplete="new-password"
            required
        />

        {error && (
            <p role="alert" className="mensaje-error">
            {error}
            </p>
        )}

        <button className="boton" type="submit" disabled={loading}>
            {loading ? "Creando cuenta..." : "Registrarme"}
        </button>
        </form>

        <p>
        ¿Ya tenés cuenta? <Link to="/login">Iniciá sesión</Link>
        </p>
    </section>
    </Layout>
);
}
