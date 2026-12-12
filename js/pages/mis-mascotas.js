/* Mis mascotas: listar, agregar y editar las mascotas del dueño (apoya HU04) */
(() => {
  const yo = Auth.proteger('dueno');
  if (!yo) return;
  const $ = id => document.getElementById(id);
  const esc = Ui.esc;
  const ESPECIES = ['Perro', 'Gato', 'Otro'];
  const params = new URLSearchParams(location.search);
  const volver = (params.get('volver') || '').startsWith('solicitud.html') ? params.get('volver') : '';
  const propias = () => PetCare.leer('mascotas').filter(m => m.duenoId === yo.id);

  function pintar() {
    const lista = propias();
    $('contenido').innerHTML = lista.length
      ? '<div class="grid g3">' + lista.map(m => `<div class="card"><img src="img/foto-mascota.png" alt="${esc(m.nombre)}"><div class="body"><h3>${esc(m.nombre)}</h3><span class="tag">${esc(m.especie)}</span><p class="data"><b>Raza:</b> ${esc(m.raza || 'No registrada')}<br><b>Edad:</b> ${esc(m.edad || 'No registrada')}</p><button class="btn" type="button" data-id="${esc(m.id)}">Ver / editar</button></div></div>`).join('') + '</div>'
      : '<div class="empty"><div class="circle">🐾</div><h2>Aún no has registrado mascotas</h2><p>Registra a tu primera mascota para poder solicitar servicios para ella.</p><button class="btn btn-primary btn-lg" type="button" data-nueva style="height:46px;padding:0 32px;font-size:15px">Registrar mi primera mascota</button></div>';
  }

  function formulario(m) {
    const v = m || {};
    const modal = Ui.modal({
      titulo: m ? 'Editar mascota' : 'Agregar mascota',
      html: `<form id="form-mascota" novalidate>
        <div class="field"><label for="m-nombre">Nombre</label><input id="m-nombre" name="nombre" type="text" value="${esc(v.nombre)}" placeholder="Nombre de tu mascota"></div>
        <div class="field" style="margin-top:16px"><label for="m-especie">Especie</label><select id="m-especie" name="especie"><option value="">Selecciona una especie</option>${ESPECIES.map(e => `<option${v.especie === e ? ' selected' : ''}>${e}</option>`).join('')}</select></div>
        <div class="row2" style="margin-top:16px"><div class="field"><label for="m-raza">Raza <small>(opcional)</small></label><input id="m-raza" name="raza" type="text" value="${esc(v.raza)}"></div>
        <div class="field"><label for="m-edad">Edad <small>(opcional)</small></label><input id="m-edad" name="edad" type="text" value="${esc(v.edad)}" placeholder="Ej: 3 años"></div></div>
        <p class="error" id="error-mascota" hidden style="margin-top:16px"></p>
        <div class="modal-acciones" style="margin-top:20px"><button class="btn" type="button" data-cancelar>Cancelar</button><button class="btn btn-primary" type="submit">${m ? 'Guardar cambios' : 'Guardar mascota'}</button></div></form>`
    });
    modal.querySelector('[data-cancelar]').addEventListener('click', Ui.cerrarModal);
    modal.querySelector('#form-mascota').addEventListener('submit', e => {
      e.preventDefault();
      const f = e.target.elements;
      const nombre = f.nombre.value.trim();
      if (!nombre) return Ui.mostrarError('Escribe el nombre de tu mascota.', 'error-mascota');
      if (!f.especie.value) return Ui.mostrarError('Selecciona la especie.', 'error-mascota');
      const todas = PetCare.leer('mascotas');
      const datos = { nombre, especie: f.especie.value, raza: f.raza.value.trim(), edad: f.edad.value.trim() };
      if (m) Object.assign(todas.find(x => x.id === m.id), datos);
      else todas.push({ id: PetCare.nuevoId('mascota'), duenoId: yo.id, ...datos });
      PetCare.guardar('mascotas', todas);
      if (volver) { location.href = volver; return; }
      Ui.cerrarModal();
      pintar();
      Ui.aviso(m ? 'Cambios guardados.' : 'Mascota registrada correctamente.');
    });
  }

  $('btn-agregar').addEventListener('click', () => formulario(null));
  $('contenido').addEventListener('click', e => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.hasAttribute('data-nueva')) formulario(null);
    else if (b.dataset.id) formulario(propias().find(m => m.id === b.dataset.id));
  });
  pintar();
  if (params.get('nueva')) formulario(null);
})();
