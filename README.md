# EmiShop

EmiShop es un proyecto de ecommerce desarrollado con React y Vite para la entrega final de Talento Lab.

La aplicación permite consultar un catálogo de productos tecnológicos, crear una cuenta, iniciar sesión, administrar productos y utilizar un carrito de compras.

## Tecnologías utilizadas

- React
- Vite
- React Router DOM
- Firebase Authentication
- Cloud Firestore
- Context API
- React-Bootstrap (componente Pagination)
- Bootstrap 5
- styled-components
- React Icons
- React Helmet Async

## Funcionalidades

### Usuarios
- Registro con correo electrónico y contraseña.
- Inicio y cierre de sesión.
- Perfil de usuario.
- Protección de rutas mediante autenticación.

### Productos
- Listado de productos desde Firestore.
- Alta de nuevos productos.
- Edición de productos existentes.
- Eliminación con confirmación.
- Validación de los datos ingresados.
- Actualización del catálogo en tiempo real.
- Carga opcional de imágenes mediante ImgBB.

### Carrito de compras
- Agregar productos.
- Modificar cantidades.
- Quitar productos.
- Vaciar el carrito.
- Cálculo automático de subtotales y total.
- Control de cantidades según el stock disponible.

El carrito se administra mediante Context API. Actualmente, los datos se mantienen mientras la aplicación está abierta y se reinician al actualizar la página.

### Catálogo
- Búsqueda de productos por nombre.
- Filtrado en tiempo real.
- Paginación de seis productos por página.

## Instalación

Para ejecutar el proyecto localmente se necesita Node.js 24.12.0 o superior y npm. La versión mínima de Node.js se debe a las dependencias de Firebase incluidas en el archivo de bloqueo.

Primero, clonar el repositorio:

```bash
git clone https://github.com/ERicci00/emishop.git
```

Ingresar a la carpeta:

```bash
cd emishop
```

Instalar las dependencias:

```bash
npm install
```

## Configuración de Firebase

Para utilizar la aplicación se necesita crear un proyecto en Firebase y habilitar:

- Authentication con el método de correo electrónico y contraseña.
- Cloud Firestore.

Luego, completar el archivo `src/firebase/config.js` con los datos de configuración de la aplicación web:

```javascript
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "TU_API_KEY",
  authDomain: "TU_AUTH_DOMAIN",
  projectId: "TU_PROJECT_ID",
  storageBucket: "TU_STORAGE_BUCKET",
  messagingSenderId: "TU_MESSAGING_SENDER_ID",
  appId: "TU_APP_ID"
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);
```

También es necesario crear una colección llamada `productos` en Firestore.

Los documentos utilizan los siguientes campos:

| Campo | Tipo |
|---|---|
| nombre | String |
| precio | Number |
| stock | Number |
| emoji | String |
| urlImagen | String (opcional) |
| creadoEn | Timestamp (opcional) |

Las reglas de Firestore deben permitir la lectura del catálogo y controlar las operaciones de escritura según la autenticación del usuario. Los perfiles se guardan en la colección `usuarios`, con el UID de Firebase Authentication como identificador del documento. Cada usuario puede consultar y modificar únicamente su propio perfil, de acuerdo con las reglas publicadas.

## Ejecutar el proyecto

Para iniciar el servidor de desarrollo:

```bash
npm run dev
```

Para generar la versión de producción:

```bash
npm run build
```

Para visualizar la compilación:

```bash
npm run preview
```

Para ejecutar el análisis estático del código:

```bash
npm run lint
```

## Estructura del proyecto

```text
.
├── .gitignore
├── index.html
├── package.json
├── package-lock.json
├── README.md
├── public/
│   ├── favicon.svg
│   └── icons.svg
└── src/
    ├── components/
    │   ├── Header.jsx
    │   ├── Footer.jsx
    │   ├── Layout.jsx
    │   ├── Item.jsx
    │   └── FormularioProducto.jsx
    ├── context/
    │   ├── AuthContext.jsx
    │   └── CarritoContext.jsx
    ├── firebase/
    │   └── config.js
    ├── pages/
    │   ├── ItemListContainer.jsx
    │   ├── Login.jsx
    │   ├── Registro.jsx
    │   ├── Perfil.jsx
    │   └── Carrito.jsx
    ├── App.jsx
    ├── App.css
    ├── index.css
    └── main.jsx
```

## Autor

Proyecto desarrollado como parte de la entrega final de Talento Lab.

**Repositorio:** https://github.com/ERicci00/emishop