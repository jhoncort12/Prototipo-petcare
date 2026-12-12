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

/* Ventana emergente reutilizable. Ui.modal({ titulo, html, alCerrar }) devuelve el contenedor; Ui.cerrarModal() la cierra. */
Ui.modal = function ({ titulo, html, alCerrar }) {
  Ui.cerrarModal();
  const fondo = document.createElement('div');
  fondo.className = 'modal-fondo';
  fondo.id = 'modal-activo';
  fondo.innerHTML = `<div class="modal" role="dialog" aria-modal="true" aria-label="${Ui.esc(titulo)}"><div class="modal-cab"><h2>${Ui.esc(titulo)}</h2><button type="button" class="modal-x" aria-label="Cerrar">×</button></div><div class="modal-cuerpo">${html}</div></div>`;
  document.body.appendChild(fondo);
  const tecla = e => { if (e.key === 'Escape') cerrar(); };
  const cerrar = () => { fondo.remove(); document.removeEventListener('keydown', tecla); if (alCerrar) alCerrar(); };
  fondo.addEventListener('click', e => { if (e.target === fondo) cerrar(); });
  fondo.querySelector('.modal-x').addEventListener('click', cerrar);
  document.addEventListener('keydown', tecla);
  fondo._cerrar = cerrar;
  return fondo;
};
Ui.cerrarModal = function () { const m = document.getElementById('modal-activo'); if (m && m._cerrar) m._cerrar(); };
