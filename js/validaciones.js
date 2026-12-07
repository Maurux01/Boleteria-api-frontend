const FORMATO_CORREO = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const FORMATO_CODIGO = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function validarCorreo(correo, errores) {
    if (!correo.trim()) errores.correo = 'El correo es obligatorio';
    else if (!FORMATO_CORREO.test(correo.trim())) errores.correo = 'El correo no tiene un formato válido';
}

export function validarRegistro({ nombre, correo, contrasena }) {
    const errores = {};
    if (!nombre.trim()) errores.nombre = 'El nombre es obligatorio';
    validarCorreo(correo, errores);
    if (!contrasena) errores.contrasena = 'La contraseña es obligatoria';
    else if (contrasena.length < 8 || contrasena.length > 72) errores.contrasena = 'La contraseña debe tener entre 8 y 72 caracteres';
    return errores;
}

export function validarIngreso({ correo, contrasena }) {
    const errores = {};
    if (!correo.trim()) errores.correo = 'El correo es obligatorio';
    if (!contrasena) errores.contrasena = 'La contraseña es obligatoria';
    return errores;
}

export function validarEvento({ nombre, descripcion, lugar, fecha, precio, aforo }) {
    const errores = {};
    if (!nombre.trim()) errores.nombre = 'El nombre es obligatorio';
    else if (nombre.trim().length > 80) errores.nombre = 'El nombre no puede pasar de 80 caracteres';
    if (descripcion.length > 500) errores.descripcion = 'La descripción no puede pasar de 500 caracteres';
    if (!lugar.trim()) errores.lugar = 'El lugar es obligatorio';
    if (!fecha) errores.fecha = 'La fecha es obligatoria';
    else if (new Date(fecha) <= new Date()) errores.fecha = 'La fecha debe ser futura';
    if (precio === '') errores.precio = 'El precio es obligatorio';
    else if (!Number.isInteger(Number(precio))) errores.precio = 'Escribe el precio en pesos, sin puntos ni comas';
    else if (Number(precio) < 0) errores.precio = 'El precio no puede ser negativo';
    if (aforo === '') errores.aforo = 'El aforo es obligatorio';
    else if (!Number.isInteger(Number(aforo))) errores.aforo = 'El aforo es un número entero';
    else if (Number(aforo) <= 0) errores.aforo = 'El aforo debe ser mayor que cero';
    return errores;
}

export function validarCodigo({ codigo }) {
    const errores = {};
    if (!codigo.trim()) errores.codigo = 'Escribe el código de la boleta';
    else if (!FORMATO_CODIGO.test(codigo.trim())) errores.codigo = 'El código tiene 36 caracteres, como 6635236a-6a68-49b2-946d-627990a38f78';
    return errores;
}
