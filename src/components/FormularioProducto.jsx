
import { useState } from "react";
import {
  addDoc,
  collection,
  serverTimestamp
} from "firebase/firestore";

import { db } from "../firebase/config";
import { useAuth } from "../context/AuthContext";

const valoresIniciales = {
  nombre: "",
  precio: "",
  precioAnterior: "",
  stock: "",
  emoji: "📦",
  oferta: false,
  urlImagen: "",
};

function imagenValida(valor) {
  if (!valor.trim()) return true;

  if (valor.startsWith("/")) return true;

  try {
    const url = new URL(valor);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}

export default function FormularioProducto() {
  const { isAdmin } = useAuth();

  const [datos, setDatos] = useState(valoresIniciales);
  const [enviando, setEnviando] = useState(false);
  const [mensaje, setMensaje] = useState("");
  const [error, setError] = useState("");

  function cambiarCampo(evento) {
    const { name, value, type, checked } = evento.target;

    setDatos((anteriores) => ({
      ...anteriores,
      [name]: type === "checkbox" ? checked : value,
    }));
  }

  async function enviarFormulario(evento) {
    evento.preventDefault();

    setMensaje("");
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
      setError("El stock debe ser un número entero mayor o igual a cero.");
      return;
    }

    if (!imagenValida(datos.urlImagen)) {
      setError("Ingresá una URL válida o una ruta local de imagen.");
      return;
    }

    setEnviando(true);

    try {
      const nuevoProducto = {
        nombre: datos.nombre.trim(),
        precio,
        precioAnterior: datos.oferta ? precioAnterior : null,
        stock,
        emoji: datos.emoji.trim() || "📦",
        oferta: datos.oferta,
        creadoEn: serverTimestamp(),
      };

      if (datos.urlImagen.trim()) {
        nuevoProducto.urlImagen = datos.urlImagen.trim();
      }

      await addDoc(collection(db, "productos"), nuevoProducto);

      setMensaje("¡Producto agregado correctamente a EmiShop!");
      setDatos(valoresIniciales);
    } catch (error) {
      console.error("Error al guardar el producto:", error);

      if (error.code === "permission-denied") {
        setError("No tenés permisos para agregar productos.");
      } else {
        setError("No se pudo guardar el producto. Intentá nuevamente.");
      }
    } finally {
      setEnviando(false);
    }
  }

  if (!isAdmin) {
    return null;
  }

  return (
    <section id="formulario" className="seccion">
      <h2>Agregar producto</h2>
      <p>Completá los datos para publicar un nuevo producto.</p>

      <form className="formulario" onSubmit={enviarFormulario}>
        <fieldset disabled={enviando}>
          <div className="campos-formulario">
            <label htmlFor="producto-nombre">
              Nombre
              <input
                id="producto-nombre"
                name="nombre"
                value={datos.nombre}
                onChange={cambiarCampo}
                placeholder="Ejemplo: Monitor"
                required
              />
            </label>

            <label htmlFor="producto-precio">
              Precio
              <input
                id="producto-precio"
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
  <label htmlFor="producto-precio-anterior">
    Precio anterior
    <input
      id="producto-precio-anterior"
      name="precioAnterior"
      type="number"
      min="0.01"
      step="0.01"
      value={datos.precioAnterior}
      onChange={cambiarCampo}
      placeholder="Ejemplo: 300000"
      required
    />
  </label>
)}

            <label htmlFor="producto-stock">
              Stock
              <input
                id="producto-stock"
                name="stock"
                type="number"
                min="0"
                step="1"
                value={datos.stock}
                onChange={cambiarCampo}
                required
              />
            </label>

            <label htmlFor="producto-emoji">
              Emoji del producto
              <input
                id="producto-emoji"
                name="emoji"
                value={datos.emoji}
                onChange={cambiarCampo}
                placeholder="📦"
              />
            </label>
          </div>

          <label htmlFor="producto-oferta">
            <input
              id="producto-oferta"
              name="oferta"
              type="checkbox"
              checked={datos.oferta}
              onChange={cambiarCampo}
            />
            Mostrar en productos en oferta
          </label>

          <label htmlFor="producto-imagen">
            URL de la imagen (opcional)
            <input
              id="producto-imagen"
              name="urlImagen"
              type="text"
              value={datos.urlImagen}
              onChange={cambiarCampo}
              placeholder="https://... o /images/monitor.jpeg"
            />
          </label>

          <p className="ayuda">
            Podés ingresar una URL de internet o una ruta local dentro de public.
          </p>

          <button className="boton" type="submit" disabled={enviando}>
            {enviando ? "Guardando producto..." : "Agregar producto"}
          </button>
        </fieldset>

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
      </form>
    </section>
  );
}
