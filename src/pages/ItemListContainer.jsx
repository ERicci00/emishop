
import { useEffect, useState } from "react";
import {
  collection,
  onSnapshot,
  query,
  where
} from "firebase/firestore";

import { db } from "../firebase/config";
import Item from "../components/Item";
import Pagination from "react-bootstrap/Pagination";

const PRODUCTOS_POR_PAGINA = 6;

export default function ItemListContainer({ soloOfertas = false }) {
  const [productos, setProductos] = useState([]);
  const [busqueda, setBusqueda] = useState("");
  const [pagina, setPagina] = useState(1);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");

  const [enLinea, setEnLinea] = useState(
    typeof navigator === "undefined" ? true : navigator.onLine
  );

  // Detectar cuando se pierde o recupera la conexión.
  useEffect(() => {
    function manejarDesconexion() {
      setEnLinea(false);
      setProductos([]);
      setCargando(false);
    }

    function manejarConexion() {
      setEnLinea(true);
      setError("");
      setCargando(true);
    }

    window.addEventListener("offline", manejarDesconexion);
    window.addEventListener("online", manejarConexion);

    return () => {
      window.removeEventListener("offline", manejarDesconexion);
      window.removeEventListener("online", manejarConexion);
    };
  }, []);

  // Obtener productos desde Firestore.
  useEffect(() => {
    setProductos([]);
    setCargando(true);
    setError("");

    const referenciaProductos = collection(db, "productos");

    const consulta = soloOfertas
      ? query(referenciaProductos, where("oferta", "==", true))
      : referenciaProductos;

    const cancelarSuscripcion = onSnapshot(
      consulta,
      (snapshot) => {
        if (!navigator.onLine) return;

        const productosFirebase = snapshot.docs.map((documento) => ({
          id: documento.id,
          ...documento.data(),
        }));

        setProductos(productosFirebase);
        setError("");
        setCargando(false);
      },
      (errorFirebase) => {
        console.error("Error al obtener productos:", errorFirebase);

        setProductos([]);
        setError(
          "No se pudieron cargar los productos. Verificá tu conexión e intentá nuevamente."
        );
        setCargando(false);
      }
    );

    return () => cancelarSuscripcion();
  }, [soloOfertas]);

  const productosFiltrados = productos.filter((producto) =>
    producto.nombre
      ?.toLocaleLowerCase("es")
      .includes(busqueda.trim().toLocaleLowerCase("es"))
  );

  const totalPaginas = Math.ceil(
    productosFiltrados.length / PRODUCTOS_POR_PAGINA
  );

  const paginaActual = Math.min(pagina, Math.max(totalPaginas, 1));

  const indiceInicial = (paginaActual - 1) * PRODUCTOS_POR_PAGINA;

  const productosVisibles = productosFiltrados.slice(
    indiceInicial,
    indiceInicial + PRODUCTOS_POR_PAGINA
  );

  function cambiarBusqueda(evento) {
    setBusqueda(evento.target.value);
    setPagina(1);
  }

  const mensajeError = !enLinea
    ? "No hay conexión a Internet. Verificá tu conexión e intentá nuevamente."
    : error;

  return (
    <section id="productos" className="seccion">
      <h2>
        {soloOfertas ? "Productos en oferta" : "Todos los productos"}
      </h2>

      <p>
        {soloOfertas
          ? "Aprovechá nuestras ofertas disponibles."
          : "Explorá nuestro catálogo completo."}
      </p>

      {!cargando && !mensajeError && (
        <div className="busqueda-productos">
          <label htmlFor="buscar-producto">
            Buscar productos
          </label>

          <input
            id="buscar-producto"
            type="search"
            placeholder="Escribí el nombre de un producto..."
            value={busqueda}
            onChange={cambiarBusqueda}
          />
        </div>
      )}

      {cargando && (
        <p role="status" aria-live="polite">
          Cargando productos...
        </p>
      )}

      {mensajeError && (
        <p role="alert" className="mensaje-error">
          {mensajeError}
        </p>
      )}

      {!cargando && !mensajeError && productosFiltrados.length === 0 && (
        <p>
          {soloOfertas
            ? "Actualmente no hay productos en oferta."
            : busqueda
              ? "No encontramos productos con esa búsqueda."
              : "Todavía no hay productos disponibles."}
        </p>
      )}

      {!cargando && !mensajeError && productosFiltrados.length > 0 && (
        <>
          <div className="catalogo">
            {productosVisibles.map((producto) => (
              <Item key={producto.id} producto={producto} />
            ))}
          </div>

          {totalPaginas > 1 && (
            <nav
              className="paginacion"
              aria-label="Paginación de productos"
            >
              <Pagination className="mb-0">
                <Pagination.Prev
                  aria-label="Página anterior"
                  disabled={paginaActual === 1}
                  onClick={() => setPagina(paginaActual - 1)}
                />

                {Array.from(
                  { length: totalPaginas },
                  (_, indice) => indice + 1
                ).map((numero) => (
                  <Pagination.Item
                    key={numero}
                    active={paginaActual === numero}
                    onClick={() => setPagina(numero)}
                  >
                    {numero}
                  </Pagination.Item>
                ))}

                <Pagination.Next
                  aria-label="Página siguiente"
                  disabled={paginaActual === totalPaginas}
                  onClick={() => setPagina(paginaActual + 1)}
                />
              </Pagination>
            </nav>
          )}
        </>
      )}
    </section>
  );
}
