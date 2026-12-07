
import { useEffect, useState } from "react";
import {
addDoc,
collection,
deleteDoc,
doc,
onSnapshot,
serverTimestamp,
} from "firebase/firestore";

import { Helmet } from "react-helmet-async";
import { db } from "../firebase/config";
import Layout from "../components/Layout";

export default function GestionCupones() {
const [cupones, setCupones] = useState([]);
const [codigo, setCodigo] = useState("");
const [porcentaje, setPorcentaje] = useState("");
const [cargando, setCargando] = useState(true);
const [enviando, setEnviando] = useState(false);
const [error, setError] = useState("");
const [mensaje, setMensaje] = useState("");

  // Leer los cupones en tiempo real desde Firestore
useEffect(() => {
    const referencia = collection(db, "cupones");

    const cancelarSuscripcion = onSnapshot(
    referencia,
    (snapshot) => {
        const cuponesFirebase = snapshot.docs.map((documento) => ({
        id: documento.id,
        ...documento.data(),
        }));

        setCupones(cuponesFirebase);
        setCargando(false);
        setError("");
    },
    (error) => {
        console.error("Error al obtener cupones:", error);
        setError("No se pudieron cargar los cupones.");
        setCargando(false);
    }
    );

    return () => cancelarSuscripcion();
}, []);

  // Crear un nuevo cupón
async function crearCupon(evento) {
    evento.preventDefault();

    setError("");
    setMensaje("");

    const codigoNormalizado = codigo.trim().toUpperCase();
    const descuento = Number(porcentaje);

    if (!codigoNormalizado) {
    setError("Ingresá el código del cupón.");
    return;
    }

    if (!Number.isFinite(descuento) || descuento <= 0 || descuento > 100) {
    setError("El descuento debe ser mayor a 0 y no superar el 100%.");
    return;
    }

    if (
    cupones.some(
        (cupon) => cupon.codigo?.toUpperCase() === codigoNormalizado
    )
    ) {
    setError("Ya existe un cupón con ese código.");
    return;
    }

    setEnviando(true);

    try {
    await addDoc(collection(db, "cupones"), {
        codigo: codigoNormalizado,
        porcentaje: descuento,
        creadoEn: serverTimestamp(),
    });

    setCodigo("");
    setPorcentaje("");
    setMensaje("Cupón creado correctamente.");
    } catch (error) {
    console.error("Error al crear cupón:", error);

    setError(
        error.code === "permission-denied"
        ? "No tenés permisos para crear cupones."
        : "No se pudo crear el cupón."
    );
    } finally {
    setEnviando(false);
    }
}

  // Eliminar un cupón existente
async function eliminarCupon(cuponId) {
    const confirmar = window.confirm(
    "¿Estás seguro de que querés eliminar este cupón?"
    );

    if (!confirmar) return;

    setError("");
    setMensaje("");

    try {
    await deleteDoc(doc(db, "cupones", cuponId));
    setMensaje("Cupón eliminado correctamente.");
    } catch (error) {
    console.error("Error al eliminar cupón:", error);
    setError(
        error.code === "permission-denied"
        ? "No tenés permisos para eliminar cupones."
        : "No se pudo eliminar el cupón."
    );
    }
}

return (
    <Layout>
    <Helmet>
        <title>EmiShop | Gestión de cupones</title>
        <meta
        name="description"
        content="Administración de cupones de descuento de EmiShop."
        />
    </Helmet>

    <section className="seccion gestion-cupones">
        <h1>Gestión de cupones</h1>
        <p>Creá y administrá los cupones de descuento de EmiShop.</p>

        <form className="formulario" onSubmit={crearCupon}>
        <label htmlFor="codigo-cupon">
            Código del cupón
            <input
            id="codigo-cupon"
            type="text"
            value={codigo}
            onChange={(evento) => setCodigo(evento.target.value)}
            placeholder="Ejemplo: EMISHOP20"
            maxLength={30}
            required
            />
        </label>

        <label htmlFor="porcentaje-cupon">
            Porcentaje de descuento
            <input
            id="porcentaje-cupon"
            type="number"
            min="0.01"
            max="100"
            step="0.01"
            value={porcentaje}
            onChange={(evento) => setPorcentaje(evento.target.value)}
            placeholder="Ejemplo: 20"
            required
            />
        </label>

        <button
            className="boton"
            type="submit"
            disabled={enviando}
        >
            {enviando ? "Guardando..." : "Crear cupón"}
        </button>
        </form>

        {mensaje && (
        <p className="mensaje-exito" role="status">
            {mensaje}
        </p>
        )}

        {error && (
        <p className="mensaje-error" role="alert">
            {error}
        </p>
        )}

        <h2>Cupones disponibles</h2>

        {cargando && <p role="status">Cargando cupones...</p>}

        {!cargando && !error && cupones.length === 0 && (
        <p>Todavía no hay cupones registrados.</p>
        )}

        {!cargando && cupones.length > 0 && (
        <div className="lista-cupones">
            {cupones.map((cupon) => (
            <article className="tarjeta-cupon" key={cupon.id}>
                <div>
                <h3>{cupon.codigo}</h3>
                <p>{cupon.porcentaje}% de descuento</p>
                </div>

                <button
                className="boton boton-peligro"
                type="button"
                onClick={() => eliminarCupon(cupon.id)}
                >
                Eliminar
                </button>
            </article>
            ))}
        </div>
        )}
    </section>
    </Layout>
);
}
