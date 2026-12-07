import { pedir } from '../api.js';
import { prepararEncabezado, exigirRol, leerFormulario, mostrarErrores, limpiarErrores, conCarga } from '../ui.js';
import { validarCodigo } from '../validaciones.js';
import { partesDeFecha, escapar } from '../formato.js';

prepararEncabezado();

if (exigirRol('TAQUILLA', 'ADMIN')) {
    const formulario = document.querySelector('#formulario-taquilla');
    const boton = formulario.querySelector('button[type="submit"]');
    const resultado = document.querySelector('#resultado');

    formulario.addEventListener('submit', async evento => {
        evento.preventDefault();
        resultado.hidden = true;
        const datos = leerFormulario(formulario);
        if (mostrarErrores(formulario, validarCodigo(datos))) return;

        const codigo = datos.codigo.trim().toLowerCase();
        try {
            const boleta = await conCarga(boton, 'Validando…', () =>
                pedir(`/api/boletas/${codigo}/validar`, { metodo: 'POST' }));
            const fecha = partesDeFecha(boleta.fechaEvento);
            mostrarResultado('resultado-ok', 'Puede entrar', `
                <p><strong>${escapar(boleta.evento)}</strong>, ${fecha.completa} a las ${fecha.hora}.</p>
                <p>Boleta de ${escapar(boleta.correoComprador)}.</p>`);
            formulario.reset();
            limpiarErrores(formulario);
        } catch (error) {
            mostrarResultado('resultado-error', 'No puede entrar', `<p>${escapar(error.message)}</p>`);
        }
        formulario.elements.codigo.focus();
    });

    function mostrarResultado(clase, titulo, detalle) {
        resultado.className = `resultado ${clase}`;
        resultado.innerHTML = `<h2>${titulo}</h2>${detalle}`;
        resultado.hidden = false;
    }
}
