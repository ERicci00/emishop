
import Layout from "../components/Layout";
import { useCarrito } from "../context/CarritoContext";
import { Link } from "react-router-dom";
import { Helmet } from "react-helmet-async";

export default function Carrito() {
const {
    items,
    removeFromCart,
    clearCart,
    updateQuantity,
    totalItems,
    totalPrice,
} = useCarrito();

const formatoPrecio = (precio) =>
    new Intl.NumberFormat("es-AR", {
    style: "currency",
    currency: "ARS",
    maximumFractionDigits: 0,
    }).format(precio);

return (
    <Layout>
        <Helmet>
<title>EmiShop | Mi carrito</title>
<meta
    name="description"
    content="Revisá los productos agregados a tu carrito de EmiShop."
/>
</Helmet>
    <section className="seccion">
        <h1>Mi carrito</h1>

        {items.length === 0 ? (
        <div className="presentacion">
            <h2>Tu carrito está vacío</h2>
            <p>¡Todavía no agregaste productos!</p>
            <Link to="/" className="boton">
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
                        onClick={() =>
                        removeFromCart(producto.id)
                        }
                    >
                        Quitar del carrito
                    </button>
                    </div>
                </div>
                </article>
            ))}
            </div>

            <div className="carrito-resumen">
            <h2>Total: {formatoPrecio(totalPrice)}</h2>

            <button
                type="button"
                className="boton boton-peligro"
                onClick={clearCart}
            >
                Vaciar carrito
            </button>

            <Link to="/" className="boton">
                Seguir comprando
            </Link>
            </div>
        </>
        )}
    </section>
    </Layout>
);
}
