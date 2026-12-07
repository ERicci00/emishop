
import { useState } from "react";
import {
  deleteDoc,
  doc,
  updateDoc
} from "firebase/firestore";

import { db } from "../firebase/config";
import { useAuth } from "../context/AuthContext";
import { useCarrito } from "../context/CarritoContext";

// Validar URL de imagen o ruta local
function imagenValida(valor) {
  if (!valor.trim()) return true;

  if (valor.startsWith("/") && !valor.startsWith("//")) {
    return true;
  }

  try {
    const url = new URL(valor);

    return (
      url.protocol === "http:" ||
      url.protocol === "https:"
    );
  } catch {
    return false;
  }
}

// Formatear precios en pesos argentinos
function formatoPrecio(precio) {
  return new Intl.NumberFormat("es-AR", {
    style: "currency",
    currency: "ARS",
    maximumFractionDigits: 0,
  }).format(precio);
}

export default function Item({ producto }) {
  const { isAdmin } = useAuth();
  const { items, addToCart } = useCarrito();

  const [mensajeCarrito, setMensajeCarrito] = useState("");

  const cantidadEnCarrito =
    items.find((item) => item.id === producto.id)?.cantidad || 0;

  const stockDisponible = Number(producto.stock ?? 0);
  const puedeAgregar = cantidadEnCarrito < stockDisponible;

  const [modal, setModal] = useState(null);
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState("");

  const [datos, setDatos] = useState({
    nombre: "",
    precio: "",
    precioAnterior: "",
    stock: "",
    emoji: "📦",
    oferta: false,
    urlImagen: "",
  });

  // Calcular precios y descuentos
  const precioActual = Number(producto.precio);
  const precioAnteriorProducto = Number(producto.precioAnterior);

  const tieneOferta =
    producto.oferta === true &&
    Number.isFinite(precioAnteriorProducto) &&
    precioAnteriorProducto > precioActual &&
    precioActual > 0;

  const porcentajeDescuento = tieneOferta
    ? Math.round(
        ((precioAnteriorProducto - precioActual) /
          precioAnteriorProducto) * 100
      )
    : 0;

  function abrirEdicion() {
    setDatos({
      nombre: producto.nombre || "",
      precio: String(producto.precio ?? ""),
      precioAnterior: String(producto.precioAnterior ?? ""),
      stock: String(producto.stock ?? ""),
      emoji: producto.emoji || "📦",
      oferta: producto.oferta === true,
      urlImagen: producto.urlImagen || "",
    });

    setError("");
    setModal("editar");
  }

  function agregarAlCarrito() {
    if (!puedeAgregar) {
      setMensajeCarrito("No hay más unidades disponibles.");
      return;
    }

    addToCart(producto);
    setMensajeCarrito("¡Producto agregado al carrito!");
  }

  function cambiarCampo(evento) {
    const { name, value, type, checked } = evento.target;

    setDatos((anterior) => ({
      ...anterior,
      [name]: type === "checkbox" ? checked : value,
    }));
  }

  // Editar producto
  async function guardarCambios(evento) {
    evento.preventDefault();
    setError("");

    const precio = Number(datos.precio);
    const precioAnterior = Number(datos.precioAnterior);
    const stock = Number(datos.stock);

    if (!datos.nombre.trim()) {
      setError("Ingresá el nombre del producto.");
      return;
    }

    if (!Number.isFinite(precio) || precio <= 0) {
      setError("El precio debe ser mayor que cero.");
      return;
    }

    if (datos.oferta) {
      if (
        !Number.isFinite(precioAnterior) ||
        precioAnterior <= precio
      ) {
        setError(
          "El precio anterior debe ser mayor que el precio actual."
        );
        return;
      }
    }

    if (!Number.isInteger(stock) || stock < 0) {
      setError(
        "El stock debe ser un número entero mayor o igual a cero."
      );
      return;
    }

    if (!imagenValida(datos.urlImagen)) {
      setError(
        "Ingresá una URL válida o una ruta local de imagen."
      );
      return;
    }

    setGuardando(true);

    try {
      const referencia = doc(db, "productos", producto.id);

      await updateDoc(referencia, {
        nombre: datos.nombre.trim(),
        precio,
        precioAnterior: datos.oferta ? precioAnterior : null,
        stock,
        emoji: datos.emoji.trim() || "📦",
        oferta: datos.oferta,
        urlImagen: datos.urlImagen.trim(),
      });

      setModal(null);
    } catch (error) {
      console.error("Error al editar producto:", error);

      setError(
        error.code === "permission-denied"
          ? "No tenés permisos para editar este producto."
          : "No se pudo actualizar el producto."
      );
    } finally {
      setGuardando(false);
    }
  }

  // Eliminar producto
  async function eliminarProducto() {
    setGuardando(true);
    setError("");

    try {
      const referencia = doc(db, "productos", producto.id);

      await deleteDoc(referencia);

      setModal(null);
    } catch (error) {
      console.error("Error al eliminar producto:", error);

      setError("No se pudo eliminar el producto.");
    } finally {
      setGuardando(false);
    }
  }

  return (
    <>
      <article className="tarjeta-producto">
        <div className="producto-visual">
          {producto.urlImagen ? (
            <img
              src={producto.urlImagen}
              alt={producto.nombre}
            />
          ) : (
            <span role="img" aria-label={producto.nombre}>
              {producto.emoji || "📦"}
            </span>
          )}
        </div>

        <div className="producto-info">
          <h3>{producto.nombre}</h3>

          {/* Precios promocionales */}
          {tieneOferta ? (
            <div className="precios-producto">
              <span className="etiqueta-descuento">
                -{porcentajeDescuento}% OFF
              </span>

              <p className="precio-anterior">
                {formatoPrecio(precioAnteriorProducto)}
              </p>

              <p className="precio precio-oferta">
                {formatoPrecio(precioActual)}
              </p>
            </div>
          ) : (
            <p className="precio">
              {formatoPrecio(precioActual)}
            </p>
          )}

          <p>Stock disponible: {producto.stock}</p>

          {/* Carrito */}
          <button
            type="button"
            className="boton"
            onClick={agregarAlCarrito}
            disabled={!puedeAgregar}
          >
            {puedeAgregar
              ? "Agregar al carrito"
              : "Sin stock disponible"}
          </button>

          {mensajeCarrito && (
            <p role="status">{mensajeCarrito}</p>
          )}

          {/* Acciones exclusivas del administrador */}
          {isAdmin && (
            <div className="acciones-producto">
              <button
                type="button"
                className="boton"
                onClick={abrirEdicion}
              >
                Editar
              </button>

              <button
                type="button"
                className="boton boton-peligro"
                onClick={() => {
                  setError("");
                  setModal("eliminar");
                }}
              >
                Eliminar
              </button>
            </div>
          )}
        </div>
      </article>

      {/* Modal de administración */}
      {modal && (
        <div
          className="modal-overlay"
          onClick={(evento) => {
            if (
              evento.target === evento.currentTarget &&
              !guardando
            ) {
              setModal(null);
            }
          }}
        >
          <div
            className="modal-producto"
            role="dialog"
            aria-modal="true"
            aria-labelledby="titulo-modal"
          >
            {modal === "editar" ? (
              <>
                <h2 id="titulo-modal">Editar producto</h2>

                <form onSubmit={guardarCambios}>
                  <label>
                    Nombre
                    <input
                      name="nombre"
                      value={datos.nombre}
                      onChange={cambiarCampo}
                      required
                    />
                  </label>

                  <label>
                    Precio actual
                    <input
                      name="precio"
                      type="number"
                      min="0.01"
                      step="0.01"
                      value={datos.precio}
                      onChange={cambiarCampo}
                      required
                    />
                  </label>

                  {datos.oferta && (
                    <label>
                      Precio anterior
                      <input
                        name="precioAnterior"
                        type="number"
                        min="0.01"
                        step="0.01"
                        value={datos.precioAnterior}
                        onChange={cambiarCampo}
                        required
                      />
                    </label>
                  )}

                  <label>
                    Stock
                    <input
                      name="stock"
                      type="number"
                      min="0"
                      step="1"
                      value={datos.stock}
                      onChange={cambiarCampo}
                      required
                    />
                  </label>

                  <label>
                    Emoji
                    <input
                      name="emoji"
                      value={datos.emoji}
                      onChange={cambiarCampo}
                    />
                  </label>

                  <label>
                    URL de la imagen
                    <input
                      name="urlImagen"
                      type="text"
                      value={datos.urlImagen}
                      onChange={cambiarCampo}
                      placeholder="https://... o /images/monitor.jpeg"
                    />
                  </label>

                  <label>
                    <input
                      name="oferta"
                      type="checkbox"
                      checked={datos.oferta}
                      onChange={cambiarCampo}
                    />
                    Mostrar en productos en oferta
                  </label>

                  {error && (
                    <p className="mensaje-error" role="alert">
                      {error}
                    </p>
                  )}

                  <div className="modal-acciones">
                    <button
                      type="button"
                      className="boton-secundario"
                      onClick={() => setModal(null)}
                      disabled={guardando}
                    >
                      Cancelar
                    </button>

                    <button
                      type="submit"
                      className="boton"
                      disabled={guardando}
                    >
                      {guardando
                        ? "Guardando..."
                        : "Guardar cambios"}
                    </button>
                  </div>
                </form>
              </>
            ) : (
              <>
                <h2 id="titulo-modal">Eliminar producto</h2>

                <p>
                  ¿Estás seguro de que querés eliminar
                  <strong> {producto.nombre}</strong>?
                </p>

                <p>Esta acción no se puede deshacer.</p>

                {error && (
                  <p className="mensaje-error" role="alert">
                    {error}
                  </p>
                )}

                <div className="modal-acciones">
                  <button
                    type="button"
                    className="boton-secundario"
                    onClick={() => setModal(null)}
                    disabled={guardando}
                  >
                    Cancelar
                  </button>

                  <button
                    type="button"
                    className="boton boton-peligro"
                    onClick={eliminarProducto}
                    disabled={guardando}
                  >
                    {guardando
                      ? "Eliminando..."
                      : "Sí, eliminar"}
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </>
  );
}
