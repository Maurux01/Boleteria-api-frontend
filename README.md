# Boletería Central · Frontend

Frontend web estático para **Boletería Central**, una cartelera de eventos y venta de boletas. Se conecta a la API REST **Boletería API Backend**, construida con Spring Boot y PostgreSQL.

- **Backend:** [Maurux01/Boleteria-api-backend](https://github.com/Maurux01/Boleteria-api-backend)
- **Repositorio:** [Maurux01/Boleteria-api-frontend](https://github.com/Maurux01/Boleteria-api-frontend)
- **API de producción:** `https://boleteria-api-backend.onrender.com`
- **Idioma de la interfaz:** español
- **Arquitectura:** HTML, CSS y JavaScript nativo; sin frameworks ni paso de compilación

---

## Tabla de contenido

1. [Resumen](#resumen)
2. [Características](#características)
3. [Páginas](#páginas)
4. [Roles y permisos](#roles-y-permisos)
5. [Requisitos](#requisitos)
6. [Puesta en marcha](#puesta-en-marcha)
7. [Conexión con el backend](#conexión-con-el-backend)
8. [Endpoints utilizados](#endpoints-utilizados)
9. [Autenticación y sesión](#autenticación-y-sesión)
10. [Estructura del proyecto](#estructura-del-proyecto)
11. [Módulos JavaScript](#módulos-javascript)
12. [Configuración](#configuración)
13. [Despliegue](#despliegue)
14. [Accesibilidad y calidad](#accesibilidad-y-calidad)
15. [Contribución](#contribución)
16. [Licencia](#licencia)

---

## Resumen

Este repositorio contiene el cliente web de **Boletería Central**. No requiere npm, paquetes de runtime, variables de entorno ni etapa de build: basta servir la raíz del repositorio por HTTP(S) y tener disponible el backend.

```text
Boletería API Frontend  →  Boletería API Backend  →  PostgreSQL
        HTML/CSS/JS             Spring Boot              Datos
```

La interfaz permite explorar eventos, crear cuentas, iniciar sesión, comprar boletas, consultar y copiar códigos, validar entradas y administrar eventos según el rol del usuario. Toda la lógica de persistencia, verificación del JWT, aforo, precios, unicidad de boletas y permisos reales pertenece al backend; las restricciones de navegación del frontend no sustituyen la autorización del servidor.

---

## Características

### Cartelera pública

- Listado de eventos próximos obtenidos desde `GET /api/eventos`.
- Nombre, descripción, lugar, fecha y hora, precio y cupos disponibles.
- Precio formateado en **COP** con `Intl.NumberFormat('es-CO', …)`; un precio de `0` se muestra como **Entrada libre**.
- Estados **Quedan N**, **Agotado** y eventos vacíos.
- Fechas en español (`es-CO`), con día, mes corto, hora, día de la semana y fecha completa.
- Compra con diálogo de confirmación y resumen del evento.
- Botón de compra deshabilitado cuando no quedan cupos.
- Compra para usuarios autenticados; los visitantes son redirigidos al inicio de sesión.
- Contenido dinámico insertado con `textContent` o escapado con `escapar()` antes de usar HTML.

### Cuentas

- Registro con nombre, correo y contraseña.
- Validación en el navegador del nombre, formato de correo y contraseña de **8 a 72 caracteres**.
- Inicio de sesión con correo y contraseña.
- Registro automático seguido de inicio de sesión para conservar la sesión recién creada.
- Errores por campo (`campos`) y error general (`mensaje`) devueltos por la API.
- Mensajes específicos para sesión vencida, permisos insuficientes, problemas de conexión y respuestas inválidas.
- Redirección segura después del login mediante `?volver=…`, limitada a nombres `.html` locales.
- Redirección inicial según rol: `ADMIN` → Eventos, `TAQUILLA` → Taquilla, resto → Cartelera.
- Cierre de sesión desde el encabezado.
- Páginas protegidas redirigen al login cuando no hay sesión; las páginas de rol muestran un aviso si la cuenta no tiene permiso en la interfaz.

### Mis boletas

- Listado de boletas compradas por el usuario autenticado.
- Evento, lugar, fecha, hora y código único.
- Estado **Lista para usar**, **Ya se usó en la entrada** y sello **Usada**.
- Botón **Copiar código** para boletas pendientes mediante `navigator.clipboard`.
- Estado vacío con acceso a la cartelera.
- Cada boleta se valida una sola vez (regla aplicada por el backend).

### Taquilla

- Acceso para roles `TAQUILLA` y `ADMIN`.
- Campo para escribir o pegar el código de la boleta.
- Validación local del UUID de 36 caracteres.
- Envío del código en minúsculas, sin espacios al inicio o final.
- Resultado **Puede entrar** con evento, fecha, hora y correo del comprador.
- Resultado **No puede entrar** con el mensaje devuelto por la API.
- Reinicio del formulario tras una validación correcta.
- Región `aria-live` para anunciar el resultado.

### Administración de eventos

- Acceso para rol `ADMIN`.
- Crear eventos con:
  - **Nombre:** obligatorio, máximo 80 caracteres.
  - **Descripción:** opcional, máximo 500 caracteres.
  - **Lugar:** obligatorio.
  - **Fecha y hora:** obligatoria, debe ser futura.
  - **Precio en pesos:** entero no negativo; `0` para entrada libre.
  - **Aforo:** entero mayor que cero.
- Editar eventos existentes sin perder los campos actuales.
- Cancelar la edición.
- Publicar cambios con `POST /api/eventos` o `PUT /api/eventos/{id}`.
- Eliminar eventos con diálogo de confirmación y `DELETE /api/eventos/{id}`.
- Aviso de que solo se pueden eliminar eventos sin boletas vendidas; la comprobación definitiva corresponde al backend.
- Listado con boletas vendidas calculadas como `aforo - disponibles`.
- Conteo **Vendidas: N de M** y disponibilidad.
- Notificaciones temporales de éxito o error (`avisar`, cinco segundos).
- Estados de carga en botones y `conCarga`, evitando envíos repetidos mientras la petición está en curso.

---

## Páginas

| Archivo | Título | Función | Acceso en la interfaz |
|---|---|---|---|
| `index.html` | Cartelera · Boletería Central | Cartelera y compra de boletas | Público; comprar requiere sesión |
| `registro.html` | Crear cuenta · Boletería Central | Registro de cuentas de cliente | Sin sesión requerida |
| `ingresar.html` | Ingresar · Boletería Central | Login con JWT | Sin sesión requerida; cierra la sesión previa al cargar |
| `mis-boletas.html` | Mis boletas · Boletería Central | Boletas del usuario y códigos | Cualquier usuario autenticado |
| `taquilla.html` | Taquilla · Boletería Central | Validar una boleta en la entrada | `TAQUILLA`, `ADMIN` |
| `admin.html` | Eventos · Boletería Central | Administración de eventos | `ADMIN` |

Todas las páginas comparten:

- Encabezado **Boletería Central**.
- Navegación: Cartelera, Mis boletas, Taquilla y Eventos.
- Enlaces y acciones mostrados según `data-ver`, sesión y rol.
- Enlace **Ingresar** sin sesión; usuario, rol y **Salir** con sesión.
- Enlace **Saltar al contenido**.
- Pie de página **Boletería Central, Bogotá**.
- Estilos comunes y fuente **Archivo** (con respaldo `system-ui, sans-serif`), cargada desde Google Fonts.
- Enlace `aria-current="page"` en la página activa.
- `aria-live="polite"` para avisos y resultados relevantes.
- Los destinos de navegación son páginas `.html` relativas; los activos CSS y JS también son relativos.

---

## Roles y permisos

El frontend reconoce los siguientes roles en el claim `rol` del JWT:

| Rol en el JWT | Nombre mostrado | Funciones habilitadas en la interfaz |
|---|---|---|
| `CLIENTE` | Cliente | Cartelera, compra, Mis boletas y cuenta |
| `TAQUILLA` | Taquilla | Acceso anterior + validar boletas en Taquilla |
| `ADMIN` | Administración | Acceso anterior + validar boletas + administrar eventos |

> **Importante:** `exigirRol`, `data-ver` y el ocultamiento de enlaces son controles de interfaz, **no son una medida de seguridad**. El backend debe validar el JWT y autorizar cada operación. Consulta el README del [repositorio backend](https://github.com/Maurux01/Boleteria-api-backend) para conocer el estado actual de la autorización por roles.

El registro público de este frontend no permite elegir rol; el backend determina la cuenta creada (en la implementación documentada, una cuenta `CLIENTE`). Los roles `TAQUILLA` y `ADMIN` deben ser asignados por el sistema o por una cuenta autorizada.

---

## Requisitos

### Para usar la aplicación

- Navegador moderno con soporte para:
  - **ES modules** (`<script type="module">`).
  - `fetch`, `Promise`, `FormData`, `sessionStorage`.
  - `Intl.NumberFormat` e `Intl.DateTimeFormat`.
  - `<dialog>`.
  - `navigator.clipboard` para copiar códigos (normalmente requiere contexto seguro, como HTTPS o `localhost`).
- Un servidor web. **No abras `index.html` con `file://`**, porque los módulos ES y las peticiones pueden bloquearse por restricciones del navegador.
- Conexión opcional a internet para cargar la fuente desde Google Fonts; existe respaldo tipográfico local.
- Backend **Boletería API Backend** accesible desde el navegador, con CORS habilitado para el origen del frontend.

### Backend local

Para desarrollo contra la implementación documentada en el repositorio backend:

- **JDK 17** o superior.
- **PostgreSQL 14** o superior.
- Base de datos `boleteria`.
- Maven no necesita instalarse por separado si se usan `mvnw` / `mvnw.cmd`.
- El backend escucha por defecto en `http://localhost:8080`.

No necesitas instalar dependencias npm para este repositorio.

---

## Puesta en marcha

### 1. Clonar el frontend

```bash
git clone https://github.com/Maurux01/Boleteria-api-frontend.git
cd Boleteria-api-frontend
```

### 2. Servir la raíz por HTTP

Con Python:

```bash
python -m http.server 5500
```

Después abre:

```text
http://localhost:5500
```

En Windows también puedes usar `py -m http.server 5500`. Cualquier servidor estático equivalente (VS Code Live Server, `npx serve`, Nginx, etc.) funciona; no existe un build que ejecutar.

### 3. Levantar el backend

Clona y arranca por separado el proyecto [Boleteria-api-backend](https://github.com/Maurux01/Boleteria-api-backend), siguiendo su README. Sus instrucciones incluyen crear la base de datos `boleteria`, revisar `DB_URL`, `DB_USERNAME`, `DB_PASSWORD`, `JWT_SECRETO`, `JWT_MINUTOS`, configurar PostgreSQL y ejecutar, desde la carpeta que contiene `pom.xml`:

```bash
./mvnw spring-boot:run        # macOS / Linux
```

```powershell
.\mvnw.cmd spring-boot:run    # Windows PowerShell
```

### 4. Verificar la conexión

1. Confirma que el backend responde en `http://localhost:8080`.
2. Abre la cartelera; `GET /api/eventos` debe responder `200`.
3. Crea una cuenta o inicia sesión.
4. Revisa la consola del navegador (`F12`) si aparece el error de conexión o CORS.

Con el frontend en `http://localhost:5500`, `js/config.js` selecciona automáticamente `http://localhost:8080`. Si usas otro puerto o dirección para el backend, edita `API_URL`.

---

## Conexión con el backend

### Repositorio

La API correspondiente es **[Boleteria-api-backend](https://github.com/Maurux01/Boleteria-api-backend)**. Este frontend no contiene servicios, base de datos ni lógica de persistencia propios.

El backend documenta, entre otros:

- API REST bajo `/api`.
- JWT con encabezado `Authorization: Bearer <token>`.
- Registro e inicio de sesión.
- Eventos con `nombre`, `descripcion`, `lugar`, `fecha`, `precio`, `aforo` y `disponibles`.
- Boletas con `codigo`, `eventoId`, `evento`, `lugar`, `fechaEvento`, `correoComprador`, `fechaCompra` y `usada`.
- Códigos de boleta UUID.
- Reglas de aforo, fechas, precios, eventos y validación única.
- Swagger UI local en `http://localhost:8080/swagger-ui.html`.
- Formato de error `{ status, mensaje, campos }`.

### URL base

`js/config.js` selecciona la API automáticamente:

```js
const enMiComputador = ['localhost', '127.0.0.1'].includes(location.hostname);

export const API_URL = enMiComputador
    ? 'http://localhost:8080'
    : 'https://boleteria-api-backend.onrender.com/';
```

| Condición | `API_URL` |
|---|---|
| El frontend se abre en `localhost` o `127.0.0.1`, en cualquier puerto | `http://localhost:8080` |
| El frontend se sirve desde cualquier otro hostname | `https://boleteria-api-backend.onrender.com/` |

Las rutas pasadas a `pedir()` comienzan con `/api`, y se concatenan directamente con `API_URL`. Para usar otro backend, cambia `API_URL`; no hace falta crear `.env`.

> **Problema verificado en la configuración actual:** `API_URL` de producción termina en `/`, mientras cada ruta pasada a `pedir()` empieza por `/`. Con la concatenación directa se genera `https://boleteria-api-backend.onrender.com//api/eventos`. Se comprobó que `GET /api/eventos` responde `200`, pero `GET //api/eventos` responde `400`. La corrección mínima sería quitar la `/` final de `API_URL`, o construir la URL con `new URL()` sin duplicar separadores. Este repositorio se deja sin cambios de código porque la tarea solicitada es documentarlo.

La versión desplegada apunta al backend publicado en **Render**. Una petición inicial puede tardar hasta aproximadamente un minuto si el servicio está inactivo; el propio mensaje de error del frontend contempla que Render esté despertando. El error también sugiere revisar CORS y la consola. Si el servidor responde `403`, el frontend informa que la cuenta no tiene permiso.

### Requisitos HTTP

- Todas las respuestas se esperan como JSON, excepto `204 No Content`.
- Cuando hay cuerpo, se envía JSON con `Content-Type: application/json`.
- El cuerpo se serializa con `JSON.stringify`.
- Si existe un token válido y no vencido, se envía `Authorization: Bearer <token>`.
- Un `401` con token activo elimina la sesión local y pide volver a ingresar.
- Un `401`, `403`, `404`, `400` u otro error usa `mensaje` si el backend lo proporciona; `campos` se usa para errores por campo.
- Los errores de red se convierten en `ErrorApi` con `status: 0`.
- Un fallo de conexión no se confunde con un error de validación.

---

## Endpoints utilizados

Las siguientes rutas son las que este frontend consume realmente. Los nombres de permisos describen los controles conocidos; el backend siempre debe aplicar la autorización definitiva.

### Cuentas

| Método | Ruta | Cuerpo | Uso | Autenticación |
|---|---|---|---|---|
| `POST` | `/api/auth/registro` | `{ nombre, correo, contrasena }` | Crear cuenta | Pública |
| `POST` | `/api/auth/login` | `{ correo, contrasena }` | Obtener `{ token }` | Pública |

El registro envía `nombre`, `correo` y `contrasena`; el nombre y correo se recortan. No se envían espacios al inicio o final del correo. La contraseña no se recorta. El login recorta el correo y conserva la contraseña.

### Eventos

| Método | Ruta | Cuerpo | Uso | Autenticación |
|---|---|---|---|---|
| `GET` | `/api/eventos` | — | Cartelera y lista administrativa | Pública |
| `POST` | `/api/eventos` | Ver abajo | Crear evento | JWT; en la interfaz, `ADMIN` |
| `PUT` | `/api/eventos/{id}` | Ver abajo | Editar evento | JWT; en la interfaz, `ADMIN` |
| `DELETE` | `/api/eventos/{id}` | — | Eliminar evento sin boletas vendidas | JWT; en la interfaz, `ADMIN` |

Cuerpo para crear o editar:

```json
{
  "nombre": "Concierto de Rock al Parque",
  "descripcion": "Tres bandas locales en tarima abierta",
  "lugar": "Parque Simón Bolívar",
  "fecha": "2027-03-20T18:00:00",
  "precio": 45000,
  "aforo": 300
}
```

El formulario usa `datetime-local`; el valor de `fecha` se envía sin conversión explícita. `nombre`, `descripcion` y `lugar` se recortan. `precio` y `aforo` se convierten a número. `descripcion` puede ser una cadena vacía. Al editar, `fecha` se carga con sus primeros 16 caracteres para `datetime-local`.

### Boletas

| Método | Ruta | Cuerpo | Uso | Autenticación |
|---|---|---|---|---|
| `POST` | `/api/boletas` | `{ eventoId }` | Comprar una boleta | JWT |
| `GET` | `/api/boletas/mias` | — | Boletas del usuario | JWT |
| `POST` | `/api/boletas/{codigo}/validar` | — | Marcar una boleta como usada | JWT; en la interfaz, `TAQUILLA` / `ADMIN` |

`eventoId` es numérico. `codigo` es un UUID; la página recorta los espacios, convierte a minúsculas y valida el formato antes de enviarlo. No se puede indicar otro comprador: la boleta queda a nombre del usuario autenticado por el backend.

### Validaciones del navegador

- **Registro:** nombre no vacío; correo obligatorio y con formato válido; contraseña obligatoria de 8 a 72 caracteres.
- **Ingreso:** correo y contraseña obligatorios; aquí solo se comprueba presencia antes de consultar al servidor.
- **Evento:** nombre obligatorio de máximo 80 caracteres; descripción de máximo 500; lugar obligatorio; fecha obligatoria y futura; precio obligatorio, entero y no negativo; aforo obligatorio, entero y mayor que cero.
- **Boleta:** código obligatorio; UUID de 36 caracteres con el patrón `8-4-4-4-12`, por ejemplo `6635236a-6a68-49b2-946d-627990a38f78`.

Los mensajes de validación están en español. `mostrarErrores()` marca `aria-invalid`, completa los elementos `.campo-error` con id `error-<campo>`, limpia errores anteriores y enfoca el primer campo inválido. Los errores globales se muestran en `.error-general`; en formularios, `error.campos` tiene prioridad sobre `error.mensaje`.

---

## Autenticación y sesión

### JWT

1. `POST /api/auth/registro` crea la cuenta.
2. `POST /api/auth/login` recibe correo y contraseña.
3. La respuesta contiene `token`.
4. El token se guarda con `guardarToken()`.
5. Las peticiones posteriores incluyen `Authorization: Bearer <token>` si `leerToken()` considera que sigue vigente.
6. `cerrarSesion()` elimina el token; **Salir** también redirige a `index.html`.
7. `ingresar.html` limpia cualquier token anterior al cargar.

### Almacenamiento

- Clave: `boleteria.token`.
- Mecanismo: **`sessionStorage`**, no `localStorage`.
- La sesión suele durar mientras dure la pestaña/sesión del navegador; se comparte según las reglas del navegador para `sessionStorage`, no necesariamente entre pestañas.
- No se guardan contraseñas.
- No se envía el token como query parameter ni en el cuerpo; se usa el encabezado Bearer.
- Los tokens se asocian al origen del sitio por las reglas del navegador.

### Lectura local del token

`leerToken()` decodifica la parte `payload` del JWT en base64url y parsea JSON para obtener información local. **No verifica la firma**; esa verificación corresponde al backend. Antes de reutilizar el token, comprueba que `exp * 1000` no haya pasado; los tokens inválidos o vencidos se eliminan. Si el token sigue vigente, `usuarioActual()` devuelve:

```js
{
    correo: datos.sub,
    rol: datos.rol
}
```

Claims utilizados por el frontend: `sub`, `rol` y `exp`. `sub` contiene el correo del usuario. Los roles reconocidos son `CLIENTE`, `TAQUILLA` y `ADMIN`. Una respuesta `401`, `403`, mensaje de servidor o problema de red no se confunde con una sesión local válida.

---

## Estructura del proyecto

```text
.
├── admin.html                 # Administración de eventos
├── index.html                 # Cartelera y compra
├── ingresar.html              # Inicio de sesión
├── mis-boletas.html           # Boletas del usuario
├── registro.html              # Creación de cuenta
├── taquilla.html              # Validación en la entrada
├── README.md                  # Documentación del proyecto
├── css/
│   └── estilos.css            # Sistema visual, responsive y accesibilidad
├── js/
│   ├── api.js                 # Cliente HTTP + errores + JWT Bearer
│   ├── config.js              # URL base del backend
│   ├── formato.js             # Fechas, precio y escapado
│   ├── sesion.js              # Token, expiración y usuario actual
│   ├── ui.js                  # Header, roles, formularios y avisos
│   ├── validaciones.js       # Validación cliente de formularios
│   └── paginas/
│       ├── admin.js           # CRUD de eventos
│       ├── cartelera.js       # Eventos y compra
│       ├── ingresar.js        # Login y redirección
│       ├── mis-boletas.js     # Boletas propias y copiar código
│       ├── registro.js        # Registro + login automático
│       └── taquilla.js        # Validar boletas
```

No hay `package.json`, carpeta `src`, bundler, transpilador, framework, tests automatizados ni recursos de imágenes locales en el repositorio.

---

## Módulos JavaScript

| Módulo | Exports principales | Responsabilidad |
|---|---|---|
| `js/api.js` | `pedir`, `ErrorApi` | `fetch`, JSON, Bearer, `Content-Type`, `204`, errores HTTP/red, `mensaje`, `campos`, sesión vencida |
| `js/config.js` | `API_URL` | Base URL local o de producción |
| `js/sesion.js` | `guardarToken`, `leerToken`, `usuarioActual`, `cerrarSesion` | `sessionStorage`, JWT payload, expiración, correo y rol |
| `js/ui.js` | `prepararEncabezado`, `exigirRol`, `leerFormulario`, `mostrarErrores`, `limpiarErrores`, `mostrarErrorGeneral`, `avisar`, `conCarga` | Header, navegación, acceso por rol, formularios, errores, notificaciones, estados de carga |
| `js/formato.js` | `formatoPrecio`, `partesDeFecha`, `escapar` | COP, fechas es-CO, HTML escape |
| `js/validaciones.js` | `validarRegistro`, `validarIngreso`, `validarEvento`, `validarCodigo` | Validación cliente antes de llamar a la API |
| `js/paginas/*.js` | — | Lógica específica de cada página; se cargan con `type="module"` |

Ejemplos de uso:

```js
import { pedir } from './api.js';

const eventos = await pedir('/api/eventos');

await pedir('/api/boletas', {
    metodo: 'POST',
    cuerpo: { eventoId: 1 }
});
```

```js
import { exigirRol } from '../ui.js';

if (exigirRol('TAQUILLA', 'ADMIN')) {
    // Inicializar la página.
}
```

---

## Configuración

### Cambiar la API

Edita `js/config.js`:

```js
export const API_URL = 'https://api.tu-dominio.example';
```

Opciones reales del repositorio:

```js
// Desarrollo local
'http://localhost:8080'

// Producción incluida
'https://boleteria-api-backend.onrender.com/'

// Backend propio
'https://api.tu-dominio.example'
```

- No hay variables `.env`, `VITE_*`, `REACT_APP_*`, secretos ni claves JWT en el frontend.
- El `JWT_SECRETO`, `JWT_MINUTOS`, `DB_URL`, `DB_USERNAME`, `DB_PASSWORD` y demás configuración sensible pertenecen al **backend**, no a este sitio estático.
- La API key no existe; la autenticación usa JWT.
- Si cambias `API_URL`, revisa CORS en el backend para permitir el origen del frontend (`http://localhost:5500`, dominio de producción, etc.).
- Si sirves la aplicación bajo una ruta no raíz, revisa los enlaces y activos relativos contra la configuración real del servidor; no se requiere rebuild, pero la URL base del backend debe seguir siendo absoluta.
- El idioma, fechas, moneda, nombre del sitio y textos están integrados en el código; no hay sistema i18n.

### Formatos

- `formatoPrecio(45000)` → `$ 45.000` (pesos colombianos, sin decimales).
- `formatoPrecio(0)` → `Entrada libre`.
- Fechas se renderizan con `Intl.DateTimeFormat` en `es-CO`.
- Los precios son pesos enteros, no céntimos.
- La boleta tiene precio de evento; este frontend no implementa pasarela de pagos, reembolsos ni facturación.
- La tipografía es **Archivo**, con `system-ui` como respaldo; el código de boleta usa fuente monoespaciada.

---

## Despliegue

Es un sitio **estático**. No hay proceso persistente ni servidor Node requerido.

### Cualquier hosting estático

Ejemplos: GitHub Pages, Netlify, Vercel Static, Cloudflare Pages, Nginx, Apache, Render Static Site o un servidor web propio.

Configuración típica:

```text
Repositorio:      https://github.com/Maurux01/Boleteria-api-frontend
Raíz del sitio:   /            (raíz del repositorio)
Build command:    (vacío / no requiere build)
Output directory: (vacío / publicar la raíz)
                  .            (si el hosting pide una carpeta, usar la raíz)
```

Requisitos de despliegue:

1. Servir `index.html`, las demás páginas, `css/` y `js/` por HTTPS o HTTP.
2. Conservar las extensiones `.js`, los `import` relativos y los `Content-Type` correctos (`text/javascript`, `text/css`, `text/html`).
3. Apuntar `API_URL` al backend de producción.
4. Configurar el backend para permitir CORS desde el origen exacto del frontend.
5. Configurar el backend, no este repositorio, con JWT y credenciales privadas.
6. Usar un backend HTTPS accesible públicamente cuando el frontend también está en internet.
7. Verificar `sessionStorage`, `navigator.clipboard`, fuentes externas y dominios en el navegador real.

### Backend de producción incluido

Fuera de `localhost` / `127.0.0.1`, este repositorio usa:

```text
https://boleteria-api-backend.onrender.com/
```

Para usar otra API, reemplaza la URL en `js/config.js`. No es necesario recompilar porque no hay bundle, pero sí volver a publicar los archivos estáticos modificados.

---

## Accesibilidad y calidad

- HTML semántico con `lang="es"`, encabezados, navegación etiquetada, `<main>`, `<footer>`, `<section>`, listas y formularios.
- `<label>` asociado a cada campo; `autocomplete` apropiado; `aria-describedby`; `aria-invalid`; `aria-live`; `role="status"`; `role="alert"`.
- Enlace inicial **Ir al contenido**.
- `<dialog>` nativo para confirmar compra, eliminación y otros flujos; botones Cancelar.
- Botones reales en lugar de elementos clicables inertes; controles deshabilitados cuando corresponde.
- Foco al primer campo con error; foco devuelto al campo de taquilla tras cada intento; restauración del texto y `disabled` de botones tras peticiones.
- Mensajes de error y éxito claros, en español.
- Contenido dinámico insertado con `textContent` o escapado con `escapar()` antes de usar HTML.
- Validación en el cliente y, requerida para integridad, validación en el backend.
- Restricción de páginas y roles en la interfaz; autorización real en servidor.
- Diseño responsive (`max-width` 960px y 560px).
- `prefers-reduced-motion: reduce`.
- Estilos de `.campo-error`, `.error-general`, `.aviso`, `.agotado`, `.boleta-usada`, `.resultado-ok`, `.resultado-error`, `aria-current`, `hidden`, etc.
- Sin tests automatizados incluidos. Antes de enviar cambios, probar manualmente contra el backend local:
  - cartelera con eventos vacíos, disponibles, agotados y con error;
  - registro, login, logout y sesión vencida;
  - compra con y sin sesión, cupos agotados y errores `campos`;
  - listado, copia y estado `usada` de boletas;
  - validar boleta pendiente, inválida, ya usada y no encontrada;
  - crear, editar, cancelar y eliminar eventos con permisos correctos.

---

## Contribución

1. Haz un **fork** o crea una rama a partir de `main`.
2. Nombra la rama según el cambio, por ejemplo `feature/mejora-cartelera` o `fix/validacion-codigo`.
3. Mantén el estilo actual: **JavaScript nativo, ES modules, HTML semántico, CSS existente, nombres y mensajes en español**; no añadas un framework ni dependencias sin acuerdo.
4. No inventes endpoints ni campos que el backend no proporciona; revisa el README y el código de [Boleteria-api-backend](https://github.com/Maurux01/Boleteria-api-backend).
5. Conserva validación, escapado, accesibilidad, restricciones por rol y mensajes de error.
6. No incluyas tokens, contraseñas, `.env`, credenciales ni datos reales de usuarios.
7. Prueba los cambios sirviendo la raíz y conectando el backend local.
8. Abre un **Pull Request** describiendo qué cambió, por qué, cómo se probó y qué queda pendiente.

No hay una suite de tests configurada en este repositorio; la verificación actual es manual contra el backend.

---

## Licencia

Este repositorio **no incluye un archivo `LICENSE` ni declara una licencia**. No asumas permiso para reutilizar, modificar o distribuir el código; solicita autorización al propietario del repositorio antes de hacerlo. Consulta también la licencia del backend y de las dependencias externas (por ejemplo, fuentes) si reutilizas componentes.

---

## Créditos

- Proyecto: **Boletería Central**.
- Frontend repo: [Maurux01/Boleteria-api-frontend](https://github.com/Maurux01/Boleteria-api-frontend).
- Backend repo: [Maurux01/Boleteria-api-backend](https://github.com/Maurux01/Boleteria-api-backend).
- Backend stack documentado: Spring Boot, PostgreSQL, JWT, JPA/Hibernate, springdoc-openapi.
- Tipografía: [Archivo](https://fonts.google.com/specimen/Archivo) mediante Google Fonts.
