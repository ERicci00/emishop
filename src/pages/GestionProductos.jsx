
import { Helmet } from "react-helmet-async";

import Layout from "../components/Layout";
import FormularioProducto from "../components/FormularioProducto";

export default function GestionProductos() {
return (
    <Layout>
    <Helmet>
        <title>EmiShop | Administrar productos</title>
        <meta
        name="description"
        content="Administración del catálogo de productos de EmiShop."
        />
    </Helmet>

    <section className="seccion">
        <h1>Administrar productos</h1>
        <p>Desde acá podés agregar productos al catálogo de EmiShop.</p>

        <FormularioProducto />
    </section>
    </Layout>
);
}
