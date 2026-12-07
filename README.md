# EmiShop

EmiShop es una tienda online de productos tecnológicos desarrollada con React, Vite y Firebase como proyecto final de Talento Tech.

La aplicación permite consultar un catálogo de productos, visualizar ofertas, registrarse, iniciar sesión, administrar productos, gestionar cupones de descuento y utilizar un carrito de compras.

**Aplicación publicada:** https://emishop0.netlify.app/

**Repositorio:** https://github.com/ERicci00/emishop

## Tecnologías utilizadas

- React
- Vite
- React Router DOM
- Firebase Authentication
- Cloud Firestore
- Context API
- React-Bootstrap
- Bootstrap 5
- styled-components
- React Icons
- React Helmet Async
- Oxlint

## Funcionalidades

### Usuarios y autenticación

- Registro con correo electrónico y contraseña.
- Inicio y cierre de sesión.
- Perfil personalizado con nombre y saludo.
- Protección de rutas privadas.
- Diferenciación entre usuarios y administrador.

### Productos

- Catálogo completo conectado a Firestore.
- Sección de ofertas en la página de inicio.
- Filtro de productos mediante el campo `oferta`.
- Búsqueda de productos por nombre.
- Paginación de seis productos por página.
- Alta de productos.
- Edición de productos existentes.
- Eliminación con confirmación.
- Validación de nombre, precio y stock.
- Imágenes mediante URL de internet o rutas locales.

### Gestión de productos

El administrador puede acceder a un panel independiente para agregar productos al catálogo.

También puede editar y eliminar productos desde sus respectivas tarjetas.

Los productos pueden marcarse como ofertas para que aparezcan en la página principal.

### Cupones de descuento

- Creación de cupones mediante Firebase Firestore.
- Listado de cupones almacenados en la base de datos.
- Eliminación de cupones.
- Actualización de la lista en tiempo real.
- Aplicación de cupones desde el carrito.
- Cálculo automático del porcentaje de descuento.

Cada cupón almacena un código y un porcentaje de descuento.

### Carrito de compras

- Agregar productos desde el catálogo.
- Modificar cantidades.
- Eliminar productos.
- Vaciar el carrito.
- Cálculo de subtotales y total.
- Control de cantidades según el stock.
- Aplicación y eliminación de cupones.
- Cálculo del total con descuento.

El carrito se administra mediante Context API. Actualmente, los datos se mantienen mientras la aplicación está abierta y se reinician al actualizar la página.

### Equipo

La sección «Nuestro equipo» obtiene sus integrantes desde Firebase Firestore.

La información se actualiza en tiempo real mediante `onSnapshot`.

## Administración y permisos

La aplicación diferencia dos tipos de acceso:

**Administrador**
- Agregar productos.
- Editar productos.
- Eliminar productos.
- Gestionar cupones.
- Acceder a los paneles de administración.

**Usuario**
- Consultar el catálogo.
- Visualizar ofertas.
- Registrarse e iniciar sesión.
- Consultar su perfil.
- Utilizar el carrito.
- Aplicar cupones disponibles.

Los permisos se controlan mediante Firebase Authentication y reglas de seguridad de Cloud Firestore.

## Rutas de la aplicación

| Ruta | Descripción | Acceso |
|---|---|---|
| `/` | Inicio y productos en oferta | Público |
| `/productos` | Catálogo completo | Público |
| `/login` | Inicio de sesión | Público |
| `/registro` | Registro de usuarios | Público |
| `/carrito` | Carrito de compras | Público |
| `/perfil` | Perfil del usuario | Autenticado |
| `/admin/productos` | Administración de productos | Administrador |
| `/admin/cupones` | Gestión de cupones | Administrador |

## Estructura de Firestore

La aplicación utiliza las siguientes colecciones:

### productos

| Campo | Tipo |
|---|---|
| nombre | String |
| precio | Number |
| stock | Number |
| emoji | String |
| oferta | Boolean |
| urlImagen | String (opcional) |
| creadoEn | Timestamp |

### cupones

| Campo | Tipo |
|---|---|
| codigo | String |
| porcentaje | Number |
| creadoEn | Timestamp |

### usuarios

Los perfiles se guardan utilizando el UID de Firebase Authentication como identificador del documento.

| Campo | Tipo |
|---|---|
| nombre | String |
| email | String |
| saludo | String |
| creadoEn | Timestamp |

### equipo

| Campo | Tipo |
|---|---|
| nombre | String |
| rol | String |

## Instalación y ejecución local

Se necesita Node.js 24.12.0 o superior y npm.

Clonar el repositorio:

```bash
git clone https://github.com/ERicci00/emishop.git
```

Ingresar a la carpeta del proyecto:

```bash
cd emishop
```

Instalar las dependencias:

```bash
npm ci
```

Iniciar el servidor de desarrollo:

```bash
npm run dev
```

## Configuración de Firebase

Para ejecutar el proyecto se necesita crear un proyecto en Firebase y habilitar:

- Authentication con correo electrónico y contraseña.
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

También se deben crear las colecciones `productos`, `cupones`, `usuarios` y `equipo`, según corresponda.

Las reglas de seguridad se encuentran en el archivo `firestore.rules`. Es necesario publicarlas en Firebase Console para que se apliquen en la base de datos.

El dominio utilizado para el despliegue debe estar autorizado en Firebase Authentication.

## Comandos disponibles

Compilar para producción:

```bash
npm run build
```

Visualizar la compilación:

```bash
npm run preview
```

Ejecutar el análisis estático del código:

```bash
npm run lint
```

## Despliegue

La aplicación se encuentra publicada en Netlify:

https://emishop0.netlify.app/

El repositorio está conectado al despliegue para permitir actualizar la aplicación mediante nuevos cambios publicados en la rama `main`.

## Autor

Proyecto desarrollado como parte de la entrega final de Talento Lab.

**Repositorio:** https://github.com/ERicci00/emishop
