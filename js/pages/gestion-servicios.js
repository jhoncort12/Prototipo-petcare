/* Gestión de servicios del proveedor: agregar, editar, eliminar y publicar/desactivar.
   Alimenta HU02 (búsqueda) y HU03 (perfil del proveedor), que solo muestran servicios "Publicado". */
(() => {
  const yo = Auth.proteger('proveedor');
  if (!yo) return;
  const $ = id => document.getElementById(id);
  const esc = Ui.esc;
  const propios = () => PetCare.leer('servicios').filter(s => s.proveedorId === yo.id);

  function pintar() {
    const lista = propios();
    $('contenido').innerHTML = lista.length
      ? '<div class="grid g2">' + lista.map(s => {
        const on = s.estado === 'Publicado';
        return `<div class="scard${on ? '' : ' off'}"><div class="top"><span class="tag">${esc(s.categoria)}</span><span class="pub ${on ? 'on' : 'off'}"><i></i>${esc(s.estado)}</span></div><h3>${esc(s.nombre)}</h3><p>${esc(s.descripcion)}</p><span class="price${s.precio == null ? ' none' : ''}">${esc(PetCare.precio(s.precio))}</span><div class="acts"><button class="btn" type="button" data-editar="${esc(s.id)}">Editar</button><button class="btn btn-danger" type="button" data-eliminar="${esc(s.id)}">Eliminar</button></div></div>`;
      }).join('') + '</div>'
      : '<div class="empty"><div class="circle">🛠️</div><h2>Aún no has publicado servicios</h2><p>Agrega tu primer servicio para que los dueños puedan encontrarte y solicitarlo.</p><button class="btn btn-primary btn-lg" type="button" data-nuevo style="height:46px;padding:0 32px;font-size:15px">+ Agregar servicio</button></div>';
  }

  function formulario(s) {
    const v = s || { estado: 'Publicado' };
    const m = Ui.modal({
      titulo: s ? 'Editar servicio' : 'Agregar servicio',
      html: `<form id="form-servicio" novalidate>
        <div class="field"><label for="s-nombre">Nombre del servicio</label><input id="s-nombre" name="nombre" type="text" value="${esc(v.nombre)}"></div>
        <div class="field" style="margin-top:16px"><label for="s-cat">Categoría</label><select id="s-cat" name="categoria"><option value="">Selecciona una categoría</option>${PetCare.CATEGORIAS.map(c => `<option${v.categoria === c ? ' selected' : ''}>${esc(c)}</option>`).join('')}</select></div>
        <div class="field" style="margin-top:16px"><label for="s-desc">Descripción</label><textarea id="s-desc" name="descripcion" style="height:100px">${esc(v.descripcion)}</textarea></div>
        <div class="row2" style="margin-top:16px"><div class="field"><label for="s-precio">Precio <small>(opcional)</small></label><input id="s-precio" name="precio" type="number" min="0" step="1000" value="${v.precio == null ? '' : esc(v.precio)}"></div>
        <div class="field"><label for="s-estado">Estado</label><select id="s-estado" name="estado"><option${v.estado === 'Publicado' ? ' selected' : ''}>Publicado</option><option${v.estado === 'Inactivo' ? ' selected' : ''}>Inactivo</option></select></div></div>
        <p class="error" id="error-servicio" hidden style="margin-top:16px"></p>
        <div class="modal-acciones" style="margin-top:20px"><button class="btn" type="button" data-cancelar>Cancelar</button><button class="btn btn-primary" type="submit">${s ? 'Guardar cambios' : 'Guardar servicio'}</button></div></form>`
    });
    m.querySelector('[data-cancelar]').addEventListener('click', Ui.cerrarModal);
    m.querySelector('#form-servicio').addEventListener('submit', e => {
      e.preventDefault();
      const f = e.target.elements;
      const nombre = f.nombre.value.trim(), descripcion = f.descripcion.value.trim();
      if (!nombre) return Ui.mostrarError('Escribe el nombre del servicio.', 'error-servicio');
      if (!f.categoria.value) return Ui.mostrarError('Selecciona la categoría.', 'error-servicio');
      if (!descripcion) return Ui.mostrarError('Escribe una descripción breve.', 'error-servicio');
      if (f.precio.value !== '' && Number(f.precio.value) < 0) return Ui.mostrarError('El precio no puede ser negativo.', 'error-servicio');
      const datos = { nombre, categoria: f.categoria.value, descripcion, precio: f.precio.value === '' ? null : Number(f.precio.value), estado: f.estado.value };
      const todos = PetCare.leer('servicios');
      if (s) Object.assign(todos.find(x => x.id === s.id), datos);
      else todos.push({ id: PetCare.nuevoId('serv'), proveedorId: yo.id, ...datos });
      PetCare.guardar('servicios', todos);
      if (!yo.categoria) { // primera categoría del proveedor
        const us = PetCare.leer('usuarios'); us.find(u => u.id === yo.id).categoria = datos.categoria; PetCare.guardar('usuarios', us); yo.categoria = datos.categoria;
      }
      Ui.cerrarModal();
      pintar();
      Ui.aviso(s ? 'Cambios guardados.' : 'Servicio agregado correctamente.');
    });
  }

  function eliminar(id) {
    const s = propios().find(x => x.id === id);
    if (!s) return;
    const conSolicitudes = PetCare.leer('solicitudes').some(x => x.servicioId === id);
    const m = Ui.modal(conSolicitudes ? {
      titulo: 'No se puede eliminar',
      html: `<p>«${esc(s.nombre)}» ya tiene solicitudes registradas, así que no se puede eliminar. Puedes dejarlo como <b>Inactivo</b> para que deje de aparecer en las búsquedas.</p><div class="modal-acciones"><button class="btn" type="button" data-no>Cancelar</button><button class="btn btn-primary" type="button" data-si>Dejar inactivo</button></div>`
    } : {
      titulo: 'Eliminar servicio',
      html: `<p>¿Seguro que quieres eliminar «${esc(s.nombre)}»? Esta acción no se puede deshacer.</p><div class="modal-acciones"><button class="btn" type="button" data-no>Cancelar</button><button class="btn btn-danger" type="button" data-si>Sí, eliminar</button></div>`
    });
    m.querySelector('[data-no]').addEventListener('click', Ui.cerrarModal);
    m.querySelector('[data-si]').addEventListener('click', () => {
      let todos = PetCare.leer('servicios');
      if (conSolicitudes) todos.find(x => x.id === id).estado = 'Inactivo';
      else todos = todos.filter(x => x.id !== id);
      PetCare.guardar('servicios', todos);
      Ui.cerrarModal();
      pintar();
      Ui.aviso(conSolicitudes ? 'El servicio quedó inactivo.' : 'Servicio eliminado.');
    });
  }

  $('btn-agregar').addEventListener('click', () => formulario(null));
  $('contenido').addEventListener('click', e => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.hasAttribute('data-nuevo')) formulario(null);
    else if (b.dataset.editar) formulario(propios().find(x => x.id === b.dataset.editar));
    else if (b.dataset.eliminar) eliminar(b.dataset.eliminar);
  });
  pintar();
})();
