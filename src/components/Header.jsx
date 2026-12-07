
import { Link } from "react-router-dom";
import styled from "styled-components";

import {
FiHome,
FiGrid,
FiPlusCircle,
FiUsers,
FiTag,
FiShoppingCart,
FiUser,
FiLogIn
} from "react-icons/fi";

import { useCarrito } from "../context/CarritoContext";
import { useAuth } from "../context/AuthContext";

const EnlaceCarrito = styled(Link)`
display: inline-flex;
align-items: center;
gap: 8px;
text-decoration: none;
`;

const ContadorCarrito = styled.span`
display: inline-flex;
align-items: center;
justify-content: center;
min-width: 24px;
height: 24px;
padding: 0 6px;
border-radius: 50px;
background: #e8edf5;
color: #182238;
font-size: 12px;
font-weight: 700;
`;

const SaludoUsuario = styled(Link)`
display: inline-flex;
align-items: center;
gap: 7px;
text-decoration: none;
font-weight: 600;
`;

const BotonLogin = styled(Link)`
&& {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 9px;
    padding: 10px 16px;
    border-radius: 9px;
    background: #182238;
    color: white;
    text-decoration: none;
    font-weight: 700;
    transition: background 0.2s, transform 0.2s;
}

&&:hover {
    background: #30466b;
    color: white;
    transform: translateY(-2px);
}

&&:focus-visible {
    outline: 3px solid #8ba9dc;
    outline-offset: 3px;
}
`;

export default function Header() {
const { totalItems } = useCarrito();
const { user, profile, isAdmin } = useAuth();

const nombre =
    profile?.nombre ||
    user?.displayName ||
    user?.email?.split("@")[0];

const saludo = profile?.saludo || "Te damos la bienvenida";

return (
    <header className="header">
    <Link className="marca" to="/">
        EmiShop
    </Link>

    <nav aria-label="Navegación principal">
        <Link to="/">
        <FiHome aria-hidden="true" />
        Inicio
        </Link>

        <Link to="/productos">
        <FiGrid aria-hidden="true" />
        Productos
        </Link>

        {isAdmin && (
        <Link to="/admin/productos">
        <FiPlusCircle aria-hidden="true" />
        Administrar productos
        </Link>
        )}
        
        {isAdmin && (
        <Link to="/admin/cupones">
        <FiTag aria-hidden="true" />
        Gestionar cupones
        </Link>
        )}

        <a href="/#equipo">
        <FiUsers aria-hidden="true" />
        Equipo
        </a>

        <EnlaceCarrito to="/carrito">
        <FiShoppingCart aria-hidden="true" />
        Carrito
        <ContadorCarrito>{totalItems}</ContadorCarrito>
        </EnlaceCarrito>

        {user ? (
        <SaludoUsuario to="/perfil">
            <FiUser aria-hidden="true" />
            {saludo}, {nombre}
        </SaludoUsuario>
        ) : (
        <BotonLogin to="/login">
            <FiLogIn aria-hidden="true" />
            Iniciar sesión
        </BotonLogin>
        )}
    </nav>
    </header>
);
}
