/* PetCare - utilidades de interfaz compartidas */
const Ui = {
  esc(t) { // evita inyectar HTML al pintar datos
    return String(t == null ? '' : t).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  },
  aviso(mensaje, tipo = 'ok') { // mensaje flotante temporal
    let el = document.getElementById('aviso');
    if (!el) { el = document.createElement('div'); el.id = 'aviso'; document.body.appendChild(el); }
    el.className = 'aviso ' + tipo;
    el.textContent = mensaje;
    el.hidden = false;
    clearTimeout(Ui._t);
    Ui._t = setTimeout(() => { el.hidden = true; }, 3500);
  },
  mostrarError(mensaje, id = 'error') { // párrafo <p class="error" id="error" hidden>
    const el = document.getElementById(id);
    if (!el) return Ui.aviso(mensaje, 'error');
    el.textContent = mensaje;
    el.hidden = !mensaje;
  }
};
