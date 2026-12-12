/* HU05 - Consultar reserva: solicitudes del dueño con su estado */
(() => {
  const yo = Auth.proteger('dueno');
  if (!yo) return;
  const $ = id => document.getElementById(id);
  const esc = Ui.esc;
  const E = PetCare.ESTADOS;
  const FILTROS = [['', 'Todas'], [E.PENDIENTE, 'Pendientes'], [E.ACEPTADA, 'Aceptadas'], [E.RECHAZADA, 'Rechazadas'], [E.FINALIZADA, 'Finalizadas']];
  const CLASE = { [E.PENDIENTE]: 'st-pend', [E.ACEPTADA]: 'st-acep', [E.RECHAZADA]: 'st-rech', [E.FINALIZADA]: 'st-comp' };
  const MENSAJE = {
    [E.PENDIENTE]: 'Estamos esperando la respuesta del proveedor.',
    [E.ACEPTADA]: 'El proveedor aceptó tu solicitud.',
    [E.RECHAZADA]: 'El proveedor no pudo atender esta solicitud. Puedes buscar otro proveedor.',
    [E.FINALIZADA]: 'El servicio ya se realizó.'
  };
  const icono = esp => esp === 'Perro' ? '🐶' : esp === 'Gato' ? '🐱' : '🐾';
  let filtro = '';

  function datos() {
    const usuarios = PetCare.leer('usuarios'), servicios = PetCare.leer('servicios'), mascotas = PetCare.leer('mascotas');
    return PetCare.leer('solicitudes').filter(s => s.duenoId === yo.id)
      .sort((a, b) => (b.fecha + b.hora).localeCompare(a.fecha + a.hora))
      .map(s => ({ s, prov: usuarios.find(u => u.id === s.proveedorId) || {}, serv: servicios.find(x => x.id === s.servicioId) || {}, masc: mascotas.find(m => m.id === s.mascotaId) || {} }));
  }

  function pintar() {
    const todas = datos();
    $('filtros').innerHTML = FILTROS.map(([v, t]) => `<button type="button" class="chip${v === filtro ? ' on' : ''}" data-f="${esc(v)}">${t}</button>`).join('');
    const lista = filtro ? todas.filter(x => x.s.estado === filtro) : todas;
    if (!todas.length) {
      $('lista').innerHTML = '<div class="empty"><div class="circle">📋</div><h2>Aún no tienes solicitudes</h2><p>Cuando solicites un servicio para tu mascota, lo verás aquí junto con su estado.</p><a class="btn btn-primary btn-lg" href="home.html" style="height:46px;padding:0 32px;font-size:15px">Explorar servicios</a></div>';
    } else if (!lista.length) {
      $('lista').innerHTML = `<div class="empty"><div class="circle">📋</div><h2>No tienes solicitudes ${esc(FILTROS.find(f => f[0] === filtro)[1].toLowerCase())}</h2><p>Prueba con otro filtro para ver el resto de tus solicitudes.</p></div>`;
    } else {
      $('lista').innerHTML = lista.map(({ s, prov, serv, masc }) => `<div class="req"><div><h3>${esc(prov.establecimiento)}</h3><div class="sn">${esc(serv.nombre)}</div><div class="meta"><span>${icono(masc.especie)} ${esc(masc.nombre)}</span><span>📅 ${esc(PetCare.fechaHora(s.fecha, s.hora))}</span></div></div><div class="side"><span class="st ${CLASE[s.estado]}">${esc(s.estado)}</span><button class="btn" type="button" data-id="${esc(s.id)}">Ver detalles</button></div></div>`).join('');
    }
  }

  function detalle(id) {
    const x = datos().find(d => d.s.id === id);
    if (!x) return;
    const { s, prov, serv, masc } = x;
    const fila = (k, v) => `<div class="detalle-fila"><span>${k}</span><span>${v}</span></div>`;
    Ui.modal({
      titulo: 'Detalle de la solicitud',
      html: `<div><span class="st ${CLASE[s.estado]}">${esc(s.estado)}</span><p style="margin-top:12px;font-size:14px;color:#555">${esc(MENSAJE[s.estado])}</p></div>`
        + fila('Proveedor', esc(prov.establecimiento)) + fila('Servicio', esc(serv.nombre)) + fila('Precio', esc(PetCare.precio(serv.precio)))
        + fila('Mascota', esc(masc.nombre)) + fila('Fecha y hora solicitadas', esc(PetCare.fechaHora(s.fecha, s.hora)))
        + fila('Contacto del proveedor', esc(prov.telefono || 'No registrado'))
        + (s.comentarios ? fila('Comentarios', esc(s.comentarios)) : '')
        + '<div class="modal-acciones"><button class="btn btn-primary" type="button" data-cerrar>Cerrar</button></div>'
    }).querySelector('[data-cerrar]').addEventListener('click', Ui.cerrarModal);
  }

  $('filtros').addEventListener('click', e => { const b = e.target.closest('[data-f]'); if (b) { filtro = b.dataset.f; pintar(); } });
  $('lista').addEventListener('click', e => { const b = e.target.closest('[data-id]'); if (b) detalle(b.dataset.id); });
  pintar();
})();
