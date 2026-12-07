import { pedir } from '../api.js';
import { usuarioActual } from '../sesion.js';
import { prepararEncabezado, avisar, conCarga } from '../ui.js';
import { formatoPrecio, partesDeFecha, escapar } from '../formato.js';

prepararEncabezado();

const lista = document.querySelector('#cartelera');
const estado = document.querySelector('#estado-cartelera');
const dialogo = document.querySelector('#confirmar-compra');
const resumen = document.querySelector('#resumen-compra');
const errorCompra = dialogo.querySelector('.error-general');
const botonComprar = document.querySelector('#boton-comprar');

let eventos = [];
let eventoElegido = null;

async function cargarCartelera() {
    try {
        eventos = await pedir('/api/eventos');
        if (eventos.length === 0) {
            estado.textContent = 'Todavía no hay eventos publicados. Vuelve pronto.';
            return;
        }
        estado.textContent = '';
        lista.innerHTML = eventos.map(dibujarEvento).join('');
    } catch (error) {
        estado.textContent = error.message;
        estado.classList.add('estado-error');
    }
}

function dibujarEvento(evento) {
    const fecha = partesDeFecha(evento.fecha);
    const agotado = evento.disponibles <= 0;
    return `
        <li class="boleta">
            <div class="talon">
                <span class="mes">${fecha.mes}</span>
                <span class="dia">${fecha.dia}</span>
                <span class="hora">${fecha.hora}</span>
            </div>
            <div class="cuerpo">
                <h2>${escapar(evento.nombre)}</h2>
                <p class="lugar">${escapar(evento.lugar)}</p>
                <p class="cuando">${fecha.completa}</p>
                ${evento.descripcion ? `<p class="descripcion">${escapar(evento.descripcion)}</p>` : ''}
                <div class="pie-boleta">
                    <p class="precio">${formatoPrecio(evento.precio)}</p>
                    <p class="cupos${agotado ? ' agotado' : ''}">${agotado ? 'Agotado' : `Quedan ${evento.disponibles}`}</p>
                    <button class="boton" type="button" data-comprar="${evento.id}" ${agotado ? 'disabled' : ''}>Comprar boleta</button>
                </div>
            </div>
        </li>`;
}

lista.addEventListener('click', evento => {
    const boton = evento.target.closest('[data-comprar]');
    if (!boton) return;
    if (!usuarioActual()) {
        location.href = 'ingresar.html?volver=index.html';
        return;
    }
    eventoElegido = eventos.find(e => e.id === Number(boton.dataset.comprar));
    const fecha = partesDeFecha(eventoElegido.fecha);
    resumen.textContent = `${eventoElegido.nombre}, ${fecha.completa} a las ${fecha.hora}, en ${eventoElegido.lugar}. Valor: ${formatoPrecio(eventoElegido.precio)}.`;
    errorCompra.textContent = '';
    dialogo.showModal();
});

botonComprar.addEventListener('click', async evento => {
    evento.preventDefault();
    try {
        await conCarga(botonComprar, 'Comprando…', () =>
            pedir('/api/boletas', { metodo: 'POST', cuerpo: { eventoId: eventoElegido.id } }));
        dialogo.close();
        avisar('Boleta comprada. La encuentras en Mis boletas.');
        cargarCartelera();
    } catch (error) {
        errorCompra.textContent = error.message;
    }
});

cargarCartelera();
