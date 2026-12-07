
import { useState } from "react";
import { Link } from "react-router-dom";
import { Helmet } from "react-helmet-async";

import {
collection,
getDocs,
limit,
query,
where,
} from "firebase/firestore";

import Layout from "../components/Layout";
import { useCarrito } from "../context/CarritoContext";
import { db } from "../firebase/config";

export default function Carrito() {
const {
    items,
    removeFromCart,
    clearCart,
    updateQuantity,
    totalItems,
    totalPrice,
} = useCarrito();

const [codigoCupon, setCodigoCupon] = useState("");
const [cuponAplicado, setCuponAplicado] = useState(null);
const [validandoCupon, setValidandoCupon] = useState(false);
const [errorCupon, setErrorCupon] = useState("");
const [mensajeCupon, setMensajeCupon] = useState("");

const formatoPrecio = (precio) =>
    new Intl.NumberFormat("es-AR", {
    style: "currency",
    currency: "ARS",
    maximumFractionDigits: 0,
    }).format(precio);

  // Calcular automáticamente el descuento
const descuento = cuponAplicado
    ? totalPrice * (cuponAplicado.porcentaje / 100)
    : 0;

const totalFinal = Math.max(0, totalPrice - descuento);

  // Validar y aplicar cupón
async function aplicarCupon(evento) {
    evento.preventDefault();

    setErrorCupon("");
    setMensajeCupon("");

    const codigo = codigoCupon.trim().toUpperCase();

    if (!codigo) {
    setErrorCupon("Ingresá un código de cupón.");
    return;
    }

    setValidandoCupon(true);

    try {
    const referencia = collection(db, "cupones");

    const consulta = query(
        referencia,
        where("codigo", "==", codigo),
        limit(1)
    );

    const resultado = await getDocs(consulta);

    if (resultado.empty) {
        setCuponAplicado(null);
        setErrorCupon("El cupón ingresado no existe.");
        return;
    }

    const documento = resultado.docs[0];
    const datosCupon = documento.data();

    const porcentaje = Number(datosCupon.porcentaje);

    if (
        !Number.isFinite(porcentaje) ||
        porcentaje <= 0 ||
        porcentaje > 100
    ) {
        setErrorCupon("El porcentaje de este cupón no es válido.");
        return;
    }

    setCuponAplicado({
        id: documento.id,
        codigo: datosCupon.codigo,
        porcentaje,
    });

    setCodigoCupon(codigo);
    setMensajeCupon(
        `¡Cupón ${codigo} aplicado correctamente!`
    );
    } catch (error) {
    console.error("Error al validar el cupón:", error);

    setErrorCupon(
        error.code === "permission-denied"
        ? "No tenés permisos para consultar los cupones."
        : "No se pudo validar el cupón. Intentá nuevamente."
    );
    } finally {
    setValidandoCupon(false);
    }
}

function quitarCupon() {
    setCuponAplicado(null);
    setCodigoCupon("");
    setErrorCupon("");
    setMensajeCupon("");
}

function quitarProducto(productoId) {
    removeFromCart(productoId);

    if (items.length === 1) {
    quitarCupon();
    }
}

function vaciarCarrito() {
    clearCart();
    quitarCupon();
}

return (
    <Layout>
    <Helmet>
        <title>EmiShop | Mi carrito</title>
        <meta
        name="description"
        content="Revisá los productos y aplicá tus cupones de descuento en EmiShop."
        />
    </Helmet>

    <section className="seccion">
        <h1>Mi carrito</h1>

        {items.length === 0 ? (
        <div className="presentacion">
            <h2>Tu carrito está vacío</h2>
            <p>¡Todavía no agregaste productos!</p>

            <Link to="/productos" className="boton">
            Explorar productos
            </Link>
        </div>
        ) : (
        <>
            <p>Tenés {totalItems} unidades en tu carrito.</p>

            <div className="carrito-lista">
            {items.map((producto) => (
                <article
                key={producto.id}
                className="carrito-item"
                >
                <div className="carrito-imagen">
                    {producto.urlImagen ? (
                    <img
                        src={producto.urlImagen}
                        alt={producto.nombre}
                    />
                    ) : (
                    <span>{producto.emoji || "📦"}</span>
                    )}
                </div>

                <div className="carrito-info">
                    <h3>{producto.nombre}</h3>

                    <p>
                    Precio unitario: {formatoPrecio(producto.precio)}
                    </p>

                    <p>
                    Subtotal: {formatoPrecio(
                        producto.precio * producto.cantidad
                    )}
                    </p>

                    <div className="carrito-controles">
                    <button
                        type="button"
                        className="boton-secundario"
                        onClick={() =>
                        updateQuantity(
                            producto.id,
                            producto.cantidad - 1
                        )
                        }
                    >
                        -
                    </button>

                    <span>{producto.cantidad}</span>

                    <button
                        type="button"
                        className="boton-secundario"
                        onClick={() =>
                        updateQuantity(
                            producto.id,
                            producto.cantidad + 1
                        )
                        }
                        disabled={
                        producto.cantidad >= Number(producto.stock ?? 0)
                        }
                    >
                        +
                    </button>

                    <button
                        type="button"
                        className="boton boton-peligro"
                        onClick={() => quitarProducto(producto.id)}
                    >
                        Quitar del carrito
                    </button>
                    </div>
                </div>
                </article>
            ))}
            </div>

            {/* Aplicación de cupones */}
            <div className="cupon-carrito">
            <h2>¿Tenés un cupón de descuento?</h2>

            {!cuponAplicado ? (
                <form
                className="formulario-cupon"
                onSubmit={aplicarCupon}
                >
                <label htmlFor="codigo-cupon-carrito">
                    Código del cupón
                </label>

                <div className="campo-cupon">
                    <input
                    id="codigo-cupon-carrito"
                    type="text"
                    value={codigoCupon}
                    onChange={(evento) =>
                        setCodigoCupon(evento.target.value)
                    }
                    placeholder="Ejemplo: EMISHOP20"
                    maxLength={30}
                    disabled={validandoCupon}
                    />

                    <button
                    className="boton"
                    type="submit"
                    disabled={validandoCupon}
                    >
                    {validandoCupon ? "Validando..." : "Aplicar cupón"}
                    </button>
                </div>
                </form>
            ) : (
                <div className="cupon-aplicado">
                <div>
                    <strong>{cuponAplicado.codigo}</strong>
                    <p>
                    {cuponAplicado.porcentaje}% de descuento aplicado.
                    </p>
                </div>

                <button
                    type="button"
                    className="boton-secundario"
                    onClick={quitarCupon}
                >
                    Quitar cupón
                </button>
                </div>
            )}

            {mensajeCupon && (
                <p className="mensaje-exito" role="status">
                {mensajeCupon}
                </p>
            )}

            {errorCupon && (
                <p className="mensaje-error" role="alert">
                {errorCupon}
                </p>
            )}
            </div>

            {/* Resumen de compra */}
            <div className="carrito-resumen">
            <p>
                Subtotal: {formatoPrecio(totalPrice)}
            </p>

            {cuponAplicado && (
                <p className="descuento-cupon">
                Descuento ({cuponAplicado.porcentaje}%): -
                {formatoPrecio(descuento)}
                </p>
            )}

            <h2>Total: {formatoPrecio(totalFinal)}</h2>

            <button
                type="button"
                className="boton boton-peligro"
                onClick={vaciarCarrito}
            >
                Vaciar carrito
            </button>

            <Link to="/productos" className="boton">
                Seguir comprando
            </Link>
            </div>
        </>
        )}
    </section>
    </Layout>
);
}
