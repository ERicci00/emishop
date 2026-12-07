
import { useEffect, useState } from "react";
import { collection, onSnapshot } from "firebase/firestore";

import { db } from "../firebase/config";

const ANIO_ACTUAL = new Date().getFullYear();

export default function Footer() {
const [equipo, setEquipo] = useState([]);
const [cargando, setCargando] = useState(true);
const [error, setError] = useState("");

  // Obtener integrantes desde Firestore
useEffect(() => {
    const referencia = collection(db, "equipo");

    const cancelarSuscripcion = onSnapshot(
    referencia,
    (snapshot) => {
        const integrantes = snapshot.docs.map((documento) => ({
        id: documento.id,
        ...documento.data(),
        }));

        setEquipo(integrantes);
        setCargando(false);
        setError("");
    },
    (error) => {
        console.error("Error al obtener el equipo:", error);
        setError("No se pudo cargar la información del equipo.");
        setCargando(false);
    }
    );

    return () => cancelarSuscripcion();
}, []);

return (
    <footer id="equipo" className="footer">
    <div className="contenedor">
        <h2>Nuestro equipo</h2>

        <p>En EmiShop te ayudamos a encontrar tu próximo accesorio.</p>

        {cargando && (
        <p role="status">Cargando integrantes del equipo...</p>
        )}

        {error && (
        <p role="alert" className="mensaje-error">
            {error}
        </p>
        )}

        {!cargando && !error && equipo.length === 0 && (
        <p>Todavía no hay integrantes registrados.</p>
        )}

        {!cargando && !error && equipo.length > 0 && (
        <div className="equipo">
            {equipo.map((persona) => (
            <article className="tarjeta-equipo" key={persona.id}>
                <h3>{persona.nombre}</h3>
                <p>{persona.rol}</p>
            </article>
            ))}
        </div>
        )}

        <p className="copyright">
        © {ANIO_ACTUAL} EmiShop · Tienda de tecnología
        </p>
    </div>
    </footer>
);
}
