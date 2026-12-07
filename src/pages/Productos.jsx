import { Helmet } from "react-helmet-async";

import Layout from "../components/Layout";
import ItemListContainer from "./ItemListContainer";

export default function Productos() {
return (
    <Layout>
    <Helmet>
        <title>EmiShop | Productos</title>
        <meta
        name="description"
        content="Consultá todos los productos disponibles en EmiShop."
        />
    </Helmet>

    <ItemListContainer />
    </Layout>
);
}