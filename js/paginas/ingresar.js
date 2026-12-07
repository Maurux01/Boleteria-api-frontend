import { pedir } from '../api.js';
import { guardarToken, usuarioActual, cerrarSesion } from '../sesion.js';
import { prepararEncabezado, leerFormulario, mostrarErrores, mostrarErrorGeneral, conCarga } from '../ui.js';
import { validarIngreso } from '../validaciones.js';

cerrarSesion();
prepararEncabezado();

const formulario = document.querySelector('#formulario-ingreso');
const boton = formulario.querySelector('button[type="submit"]');

formulario.addEventListener('submit', async evento => {
    evento.preventDefault();
    const datos = leerFormulario(formulario);
    if (mostrarErrores(formulario, validarIngreso(datos))) return;

    try {
        const respuesta = await conCarga(boton, 'Ingresando…', () =>
            pedir('/api/auth/login', { metodo: 'POST', cuerpo: { correo: datos.correo.trim(), contrasena: datos.contrasena } }));
        guardarToken(respuesta.token);
        location.href = paginaSiguiente();
    } catch (error) {
        if (!mostrarErrores(formulario, error.campos)) mostrarErrorGeneral(formulario, error.message);
    }
});

function paginaSiguiente() {
    const volver = new URLSearchParams(location.search).get('volver');
    if (volver && /^[a-z-]+\.html$/.test(volver)) return volver;
    const rol = usuarioActual().rol;
    if (rol === 'ADMIN') return 'admin.html';
    if (rol === 'TAQUILLA') return 'taquilla.html';
    return 'index.html';
}
