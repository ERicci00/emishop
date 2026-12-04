
import { useRef, useState } from "react";
import { addDoc, collection, serverTimestamp } from "firebase/firestore";
import { Link } from "react-router-dom";

import { db } from "../firebase/config";
import { useAuth } from "../context/AuthContext";

const valoresIniciales = {
  nombre: "",
  precio: "",
  stock: "",
  emoji: "📦",
};

export default function FormularioProducto() {
  const { user } = useAuth();

  const [datos, setDatos] = useState(valoresIniciales);
  const [imagen, setImagen] = useState(null);
  const [apiKey, setApiKey] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [mensaje, setMensaje] = useState("");
  const [error, setError] = useState("");
  const [urlImagen, setUrlImagen] = useState("");

  const inputImagen = useRef(null);

  function cambiarCampo(evento) {
    const { name, value } = evento.target;

    setDatos((anteriores) => ({
      ...anteriores,
      [name]: value,
    }));
  }

  async function enviarFormulario(evento) {
    evento.preventDefault();

    setMensaje("");
    setError("");
    setUrlImagen("");

    const precio = Number(datos.precio);
    const stock = Number(datos.stock);

    if (!datos.nombre.trim()) {
      setError("Ingresá el nombre del producto.");
      return;
    }

    if (!Number.isFinite(precio) || precio < 0) {
      setError("Ingresá un precio válido.");
      return;
    }

    if (!Number.isInteger(stock) || stock < 0) {
      setError("El stock debe ser un número entero mayor o igual a cero.");
      return;
    }

    if (imagen) {
      if (!apiKey.trim()) {
        setError("Ingresá tu clave de ImgBB para subir la imagen.");
        return;
      }

      if (!["image/jpeg", "image/png", "image/webp"].includes(imagen.type)) {
        setError("Seleccioná una imagen JPG, PNG o WebP.");
        return;
      }

      if (imagen.size > 5 * 1024 * 1024) {
        setError("La imagen debe pesar como máximo 5 MB.");
        return;
      }
    }

    setEnviando(true);

    try {
      let imagenSubida = "";

      // Subir imagen a ImgBB si se seleccionó una
      if (imagen) {
        setMensaje("Subiendo imagen a ImgBB...");

        const formularioImagen = new FormData();
        formularioImagen.append("image", imagen);

        const respuesta = await fetch(
          `https://api.imgbb.com/1/upload?key=${encodeURIComponent(apiKey.trim())}`,
          {
            method: "POST",
            body: formularioImagen,
          }
        );

        const resultado = await respuesta.json();

        if (!respuesta.ok || !resultado.success || !resultado.data?.url) {
          throw new Error("No se pudo subir la imagen a ImgBB.");
        }

        imagenSubida = resultado.data.url;
      }

      // Crear producto en Firestore
      const nuevoProducto = {
        nombre: datos.nombre.trim(),
        precio,
        stock,
        emoji: datos.emoji.trim() || "📦",
        creadoEn: serverTimestamp(),
      };

      if (imagenSubida) {
        nuevoProducto.urlImagen = imagenSubida;
      }

      await addDoc(collection(db, "productos"), nuevoProducto);

      setMensaje("¡Producto agregado correctamente a EmiShop!");
      setUrlImagen(imagenSubida);
      setDatos(valoresIniciales);
      setImagen(null);

      if (inputImagen.current) {
        inputImagen.current.value = "";
      }
    } catch (error) {
      console.error("Error al guardar el producto:", error);

      if (error.code === "permission-denied") {
        setError("No tenés permisos. Verificá que hayas iniciado sesión.");
      } else {
        setError(error.message || "No se pudo guardar el producto.");
      }

      setMensaje("");
    } finally {
      setEnviando(false);
    }
  }

  // Solo los usuarios autenticados pueden agregar productos
  if (!user) {
    return (
      <section id="formulario" className="seccion">
        <h2>Agregar producto</h2>
        <p>Para administrar el catálogo necesitás iniciar sesión.</p>
        <Link className="boton" to="/login">
          Iniciar sesión
        </Link>
      </section>
    );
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
                min="0"
                step="0.01"
                value={datos.precio}
                onChange={cambiarCampo}
                required
              />
            </label>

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

          <label htmlFor="producto-imagen">
            Imagen del producto (opcional)
            <input
              ref={inputImagen}
              id="producto-imagen"
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={(evento) => {
                setImagen(evento.target.files?.[0] ?? null);
                setUrlImagen("");
              }}
            />
          </label>

          <p className="ayuda">JPG, PNG o WebP. Máximo 5 MB.</p>

          <label htmlFor="imgbb-clave">
            Clave API de ImgBB
            <input
              id="imgbb-clave"
              type="password"
              value={apiKey}
              onChange={(evento) => setApiKey(evento.target.value)}
              autoComplete="off"
              placeholder="Ingresá tu clave si vas a subir una imagen"
            />
          </label>

          <p className="ayuda">
            La imagen se sube a ImgBB antes de guardar el producto.
          </p>

          <button className="boton" type="submit" disabled={enviando}>
            {enviando ? "Guardando producto..." : "Agregar producto"}
          </button>
        </fieldset>

        <div aria-live="polite">
          {mensaje && <p className="mensaje-exito">{mensaje}</p>}
        </div>

        {error && (
          <p role="alert" className="mensaje-error">
            {error}
          </p>
        )}

        {urlImagen && (
          <div className="resultado-imagen">
            <img src={urlImagen} alt={datos.nombre || "Imagen subida"} />
            <a href={urlImagen} target="_blank" rel="noreferrer">
              Ver imagen subida
            </a>
          </div>
        )}
      </form>
    </section>
  );
}
