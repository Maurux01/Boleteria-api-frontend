import { pedir } from '../api.js';
import { prepararEncabezado, exigirRol, avisar } from '../ui.js';
import { partesDeFecha, escapar } from '../formato.js';

prepararEncabezado();

if (exigirRol()) {
    const lista = document.querySelector('#boletas');
    const estado = document.querySelector('#estado-boletas');

    try {
        const boletas = await pedir('/api/boletas/mias');
        if (boletas.length === 0) {
            estado.innerHTML = 'Todavía no tienes boletas. <a href="index.html">Mira la cartelera</a> y compra la primera.';
        } else {
            estado.textContent = '';
            lista.innerHTML = boletas.map(dibujarBoleta).join('');
        }
    } catch (error) {
        estado.textContent = error.message;
        estado.classList.add('estado-error');
    }

    lista.addEventListener('click', async evento => {
        const boton = evento.target.closest('[data-copiar]');
        if (!boton) return;
        await navigator.clipboard.writeText(boton.dataset.copiar);
        avisar('Código copiado.');
    });
}

function dibujarBoleta(boleta) {
    const fecha = partesDeFecha(boleta.fechaEvento);
    return `
        <li class="boleta${boleta.usada ? ' boleta-usada' : ''}">
            <div class="talon">
                <span class="mes">${fecha.mes}</span>
                <span class="dia">${fecha.dia}</span>
                <span class="hora">${fecha.hora}</span>
            </div>
            <div class="cuerpo">
                <h2>${escapar(boleta.evento)}</h2>
                <p class="lugar">${escapar(boleta.lugar)}</p>
                <p class="cuando">${fecha.completa}</p>
                <p class="codigo">${boleta.codigo}</p>
                <div class="pie-boleta">
                    <p class="cupos">${boleta.usada ? 'Ya se usó en la entrada' : 'Lista para usar'}</p>
                    ${boleta.usada ? '' : `<button class="boton boton-claro" type="button" data-copiar="${boleta.codigo}">Copiar código</button>`}
                </div>
            </div>
            ${boleta.usada ? '<span class="sello" aria-hidden="true">Usada</span>' : ''}
        </li>`;
}
