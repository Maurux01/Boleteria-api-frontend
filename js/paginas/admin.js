import { pedir } from '../api.js';
import { prepararEncabezado, exigirRol, leerFormulario, mostrarErrores, mostrarErrorGeneral, limpiarErrores, avisar, conCarga } from '../ui.js';
import { validarEvento } from '../validaciones.js';
import { formatoPrecio, partesDeFecha, escapar } from '../formato.js';

prepararEncabezado();

if (exigirRol('ADMIN')) {
    const formulario = document.querySelector('#formulario-evento');
    const titulo = document.querySelector('#titulo-formulario');
    const botonGuardar = document.querySelector('#guardar-evento');
    const botonCancelar = document.querySelector('#cancelar-edicion');
    const lista = document.querySelector('#lista-eventos');
    const estado = document.querySelector('#estado-eventos');
    const dialogo = document.querySelector('#confirmar-eliminar');

    let eventos = [];
    let idEnEdicion = null;
    let idPorEliminar = null;

    async function cargarEventos() {
        try {
            eventos = await pedir('/api/eventos');
            estado.textContent = eventos.length === 0 ? 'Aún no hay eventos. Publica el primero con el formulario.' : '';
            lista.innerHTML = eventos.map(dibujarFila).join('');
        } catch (error) {
            estado.textContent = error.message;
            estado.classList.add('estado-error');
        }
    }

    function dibujarFila(evento) {
        const fecha = partesDeFecha(evento.fecha);
        const vendidas = evento.aforo - evento.disponibles;
        return `
            <li class="fila-evento">
                <div>
                    <h3>${escapar(evento.nombre)}</h3>
                    <p>${fecha.dia} de ${fecha.mes}, ${fecha.hora}, en ${escapar(evento.lugar)}</p>
                    <p>${formatoPrecio(evento.precio)}. Vendidas: ${vendidas} de ${evento.aforo}</p>
                </div>
                <div class="acciones">
                    <button class="boton-texto" type="button" data-editar="${evento.id}">Editar</button>
                    <button class="boton-texto peligro" type="button" data-eliminar="${evento.id}">Eliminar</button>
                </div>
            </li>`;
    }

    formulario.addEventListener('submit', async evento => {
        evento.preventDefault();
        const datos = leerFormulario(formulario);
        if (mostrarErrores(formulario, validarEvento(datos))) return;

        const cuerpo = {
            nombre: datos.nombre.trim(),
            descripcion: datos.descripcion.trim(),
            lugar: datos.lugar.trim(),
            fecha: datos.fecha,
            precio: Number(datos.precio),
            aforo: Number(datos.aforo)
        };
        try {
            await conCarga(botonGuardar, 'Guardando…', () => idEnEdicion
                ? pedir(`/api/eventos/${idEnEdicion}`, { metodo: 'PUT', cuerpo })
                : pedir('/api/eventos', { metodo: 'POST', cuerpo }));
            avisar(idEnEdicion ? 'Evento actualizado.' : 'Evento publicado.');
            salirDeEdicion();
            cargarEventos();
        } catch (error) {
            if (!mostrarErrores(formulario, error.campos)) mostrarErrorGeneral(formulario, error.message);
        }
    });

    lista.addEventListener('click', evento => {
        const editar = evento.target.closest('[data-editar]');
        const eliminar = evento.target.closest('[data-eliminar]');
        if (editar) entrarEnEdicion(Number(editar.dataset.editar));
        if (eliminar) {
            idPorEliminar = Number(eliminar.dataset.eliminar);
            const elegido = eventos.find(e => e.id === idPorEliminar);
            document.querySelector('#resumen-eliminar').textContent =
                `Vas a eliminar "${elegido.nombre}". Solo se puede si todavía no tiene boletas vendidas.`;
            dialogo.showModal();
        }
    });

    dialogo.addEventListener('close', async () => {
        if (dialogo.returnValue !== 'eliminar') return;
        try {
            await pedir(`/api/eventos/${idPorEliminar}`, { metodo: 'DELETE' });
            avisar('Evento eliminado.');
            cargarEventos();
        } catch (error) {
            avisar(error.message, 'error');
        }
    });

    function entrarEnEdicion(id) {
        const elegido = eventos.find(e => e.id === id);
        idEnEdicion = id;
        formulario.elements.nombre.value = elegido.nombre;
        formulario.elements.descripcion.value = elegido.descripcion ?? '';
        formulario.elements.lugar.value = elegido.lugar;
        formulario.elements.fecha.value = elegido.fecha.slice(0, 16);
        formulario.elements.precio.value = elegido.precio;
        formulario.elements.aforo.value = elegido.aforo;
        titulo.textContent = `Editar: ${elegido.nombre}`;
        botonGuardar.textContent = 'Guardar cambios';
        botonCancelar.hidden = false;
        limpiarErrores(formulario);
        formulario.elements.nombre.focus();
    }

    function salirDeEdicion() {
        idEnEdicion = null;
        formulario.reset();
        limpiarErrores(formulario);
        titulo.textContent = 'Nuevo evento';
        botonGuardar.textContent = 'Publicar evento';
        botonCancelar.hidden = true;
    }

    botonCancelar.addEventListener('click', salirDeEdicion);
    cargarEventos();
}
