/* HU04 - Solicitar reserva: servicio, mascota, fecha, horario y confirmar */
(() => {
  const yo = Auth.proteger('dueno');
  if (!yo) return;
  const $ = id => document.getElementById(id);
  const esc = Ui.esc;
  const params = new URLSearchParams(location.search);
  const raiz = $('contenido');
  const prov = PetCare.leer('usuarios').find(u => u.id === params.get('proveedor') && u.rol === 'proveedor');
  const servicios = prov ? PetCare.leer('servicios').filter(s => s.proveedorId === prov.id && s.estado === 'Publicado') : [];

  if (!prov || !servicios.length) {
    raiz.innerHTML = '<section class="section"><div class="empty"><div class="circle">🐾</div><h2>No encontramos el servicio que buscas</h2><p>Elige un proveedor desde los resultados para solicitar uno de sus servicios.</p><a class="btn btn-primary btn-lg" href="resultados.html" style="height:46px;padding:0 32px;font-size:15px">Buscar servicios</a></div></section>';
    return;
  }
  const mascotas = PetCare.leer('mascotas').filter(m => m.duenoId === yo.id);
  const preseleccion = servicios.some(s => s.id === params.get('servicio')) ? params.get('servicio') : servicios[0].id;
  const d = new Date();
  const hoy = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const volver = encodeURIComponent('solicitud.html' + location.search);
  document.title = 'PetCare - Solicitar servicio';

  raiz.innerHTML = `
    <a class="back" href="perfil-proveedor.html?id=${encodeURIComponent(prov.id)}">← Volver al perfil del proveedor</a>
    <section style="padding:16px var(--pad) 0"><h1>Solicitar servicio</h1><p class="lead">Completa los datos de tu mascota y la fecha que prefieres.</p></section>
    <div class="layout">
      <form class="form-card" id="form-solicitud" novalidate>
        <div class="field"><label for="servicio">Servicio</label><select id="servicio" name="servicio">${servicios.map(s => `<option value="${esc(s.id)}"${s.id === preseleccion ? ' selected' : ''}>${esc(s.nombre)}</option>`).join('')}</select></div>
        <div class="field"><label for="mascota">Mascota</label>
          <select id="mascota" name="mascota"><option value="">Selecciona una mascota</option>${mascotas.map(m => `<option value="${esc(m.id)}">${esc(m.nombre)} (${esc(m.especie)})</option>`).join('')}</select>
          <a class="link" href="mis-mascotas.html?nueva=1&volver=${volver}">+ Agregar mascota</a></div>
        <div class="row2">
          <div class="field"><label for="fecha">Fecha</label><input id="fecha" name="fecha" type="date" min="${hoy}"></div>
          <div class="field"><label for="hora">Hora solicitada</label><input id="hora" name="hora" type="time"></div>
        </div>
        <p class="note">La fecha y la hora que elijas son una preferencia. Tu solicitud no es una reserva confirmada.</p>
        <div class="field"><label for="info">Información adicional<small>(opcional)</small></label><textarea id="info" name="info" placeholder="Escribe indicaciones o comentarios sobre tu mascota."></textarea></div>
        <p class="error" id="error" hidden></p>
        <button class="btn btn-primary btn-lg" type="submit" style="align-self:flex-start">Enviar solicitud</button>
      </form>
      <aside class="summary">
        <h2>Resumen de la solicitud</h2>
        <div style="display:flex;align-items:center;gap:16px"><img src="img/foto-proveedor.png" alt="" style="width:72px;height:72px;border-radius:12px;object-fit:cover"><div><strong style="font-size:18px;font-weight:500">${esc(prov.establecimiento)}</strong><br><span class="zone">📍 ${esc(prov.zona)}</span></div></div>
        <div class="sum-row"><span>Servicio</span><span id="res-servicio"></span></div>
        <div class="sum-row"><span>Precio</span><span class="price" id="res-precio"></span></div>
      </aside>
    </div>`;

  const f = $('form-solicitud').elements;
  function resumen() {
    const s = servicios.find(x => x.id === f.servicio.value);
    $('res-servicio').textContent = s.nombre;
    $('res-precio').textContent = PetCare.precio(s.precio);
  }
  f.servicio.addEventListener('change', resumen);
  resumen();

  $('form-solicitud').addEventListener('submit', e => {
    e.preventDefault();
    if (!f.mascota.value) return Ui.mostrarError(mascotas.length ? 'Selecciona la mascota para la solicitud.' : 'Primero registra una mascota con «+ Agregar mascota».');
    if (!f.fecha.value) return Ui.mostrarError('Selecciona la fecha.');
    if (f.fecha.value < hoy) return Ui.mostrarError('La fecha no puede estar en el pasado.');
    if (!f.hora.value) return Ui.mostrarError('Selecciona la hora.');
    const s = servicios.find(x => x.id === f.servicio.value);
    const solicitud = { id: PetCare.nuevoId('sol'), duenoId: yo.id, mascotaId: f.mascota.value, proveedorId: prov.id, servicioId: s.id, fecha: f.fecha.value, hora: f.hora.value, comentarios: f.info.value.trim(), estado: PetCare.ESTADOS.PENDIENTE, creadaEn: new Date().toISOString() };
    const todas = PetCare.leer('solicitudes');
    todas.push(solicitud);
    PetCare.guardar('solicitudes', todas);
    location.href = 'confirmacion.html?id=' + encodeURIComponent(solicitud.id);
  });
})();
