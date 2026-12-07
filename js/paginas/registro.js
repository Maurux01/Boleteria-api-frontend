import { pedir } from '../api.js';
import { guardarToken } from '../sesion.js';
import { prepararEncabezado, leerFormulario, mostrarErrores, mostrarErrorGeneral, conCarga } from '../ui.js';
import { validarRegistro } from '../validaciones.js';

prepararEncabezado();

const formulario = document.querySelector('#formulario-registro');
const boton = formulario.querySelector('button[type="submit"]');

formulario.addEventListener('submit', async evento => {
    evento.preventDefault();
    const datos = leerFormulario(formulario);
    if (mostrarErrores(formulario, validarRegistro(datos))) return;

    const cuenta = { nombre: datos.nombre.trim(), correo: datos.correo.trim(), contrasena: datos.contrasena };
    try {
        await conCarga(boton, 'Creando tu cuenta…', async () => {
            await pedir('/api/auth/registro', { metodo: 'POST', cuerpo: cuenta });
            const respuesta = await pedir('/api/auth/login', {
                metodo: 'POST',
                cuerpo: { correo: cuenta.correo, contrasena: cuenta.contrasena }
            });
            guardarToken(respuesta.token);
        });
        location.href = 'index.html';
    } catch (error) {
        if (!mostrarErrores(formulario, error.campos)) mostrarErrorGeneral(formulario, error.message);
    }
});
