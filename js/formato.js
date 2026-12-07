const pesos = new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 });
const diaCompleto = new Intl.DateTimeFormat('es-CO', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
const hora = new Intl.DateTimeFormat('es-CO', { hour: 'numeric', minute: '2-digit' });
const mesCorto = new Intl.DateTimeFormat('es-CO', { month: 'short' });

export function formatoPrecio(valor) {
    return valor === 0 ? 'Entrada libre' : pesos.format(valor);
}

export function partesDeFecha(texto) {
    const fecha = new Date(texto);
    return {
        dia: fecha.getDate(),
        mes: mesCorto.format(fecha).replace('.', ''),
        hora: hora.format(fecha),
        completa: diaCompleto.format(fecha)
    };
}

export function escapar(texto) {
    const div = document.createElement('div');
    div.textContent = texto ?? '';
    return div.innerHTML;
}
