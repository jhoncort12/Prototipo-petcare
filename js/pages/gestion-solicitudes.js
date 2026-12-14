/* HU06 - Gestionar solicitudes: visualizar, consultar información, aceptar, rechazar y actualizar estado */
(() => {
  const yo = Auth.proteger('proveedor');
  if (!yo) return;
  const $ = id => document.getElementById(id);
  const esc = Ui.esc;
  const E = PetCare.ESTADOS;
  const FILTROS = [['', 'Todas'], [E.PENDIENTE, 'Pendientes'], [E.ACEPTADA, 'Aceptadas'], [E.RECHAZADA, 'Rechazadas'], [E.FINALIZADA, 'Finalizadas']];
  const CLASE = { [E.PENDIENTE]: 'st-pend', [E.ACEPTADA]: 'st-acep', [E.RECHAZADA]: 'st-rech', [E.FINALIZADA]: 'st-comp' };
  const ORDEN = { [E.PENDIENTE]: 0, [E.ACEPTADA]: 1, [E.RECHAZADA]: 2, [E.FINALIZADA]: 3 };
  // Cambios de estado permitidos: aceptar no equivale a finalizar
  const PERMITIDOS = { [E.PENDIENTE]: [E.ACEPTADA, E.RECHAZADA], [E.ACEPTADA]: [E.FINALIZADA] };
  let filtro = '';

  function datos() {
    const usuarios = PetCare.leer('usuarios'), servicios = PetCare.leer('servicios'), mascotas = PetCare.leer('mascotas');
    return PetCare.leer('solicitudes').filter(s => s.proveedorId === yo.id)
      .sort((a, b) => ORDEN[a.estado] - ORDEN[b.estado] || (a.fecha + a.hora).localeCompare(b.fecha + b.hora))
      .map(s => ({ s, cli: usuarios.find(u => u.id === s.duenoId) || {}, serv: servicios.find(x => x.id === s.servicioId) || {}, masc: mascotas.find(m => m.id === s.mascotaId) || {} }));
  }

  function botones(s, enModal) {
    const t = enModal ? '' : ' btn-sm';
    let h = enModal ? '' : `<button class="btn${t}" type="button" data-ver="${esc(s.id)}">Ver detalles</button>`;
    if (s.estado === E.PENDIENTE) h += `<button class="btn${t} btn-primary" type="button" data-aceptar="${esc(s.id)}">Aceptar</button><button class="btn${t} btn-danger" type="button" data-rechazar="${esc(s.id)}">Rechazar</button>`;
    if (s.estado === E.ACEPTADA) h += `<button class="btn${t} btn-primary" type="button" data-finalizar="${esc(s.id)}">Marcar como finalizada</button>`;
    return h;
  }

  function pintar() {
    const todas = datos();
    $('filtros').innerHTML = FILTROS.map(([v, t]) => `<button type="button" class="chip${v === filtro ? ' on' : ''}" data-f="${esc(v)}">${t}</button>`).join('');
    const lista = filtro ? todas.filter(x => x.s.estado === filtro) : todas;
    if (!lista.length) {
      $('tabla').innerHTML = `<div class="empty"><div class="circle">📋</div><h2>${todas.length ? 'No hay solicitudes con este estado' : 'Aún no has recibido solicitudes'}</h2><p>${todas.length ? 'Prueba con otro filtro.' : 'Cuando un dueño solicite uno de tus servicios, lo verás aquí.'}</p></div>`;
      return;
    }
    $('tabla').innerHTML = '<div class="table"><div class="tr head c-gest"><div>Cliente</div><div>Mascota</div><div>Servicio</div><div>Fecha y hora</div><div>Estado</div><div style="text-align:right">Acciones</div></div>'
      + lista.map(({ s, cli, serv, masc }) => `<div class="tr c-gest"><div>${esc(cli.nombre)}</div><div>${esc(masc.nombre)}</div><div>${esc(serv.nombre)}</div><div>${esc(PetCare.fechaHora(s.fecha, s.hora))}</div><span class="st ${CLASE[s.estado]}">${esc(s.estado)}</span><div class="acts">${botones(s, false)}</div></div>`).join('') + '</div>';
  }

  function cambiar(id, nuevo) {
    const todas = PetCare.leer('solicitudes');
    const s = todas.find(x => x.id === id && x.proveedorId === yo.id);
    if (!s || !(PERMITIDOS[s.estado] || []).includes(nuevo)) return;
    s.estado = nuevo;
    PetCare.guardar('solicitudes', todas);
    Ui.cerrarModal();
    pintar();
    Ui.aviso(`Solicitud ${nuevo.toLowerCase()}.`);
  }

  function confirmarRechazo(id) {
    const m = Ui.modal({ titulo: 'Rechazar solicitud', html: '<p>¿Seguro que quieres rechazar esta solicitud? El dueño verá el estado «Rechazada» y no podrás deshacerlo.</p><div class="modal-acciones"><button class="btn" type="button" data-no>Cancelar</button><button class="btn btn-danger" type="button" data-si>Sí, rechazar</button></div>' });
    m.querySelector('[data-no]').addEventListener('click', Ui.cerrarModal);
    m.querySelector('[data-si]').addEventListener('click', () => cambiar(id, E.RECHAZADA));
  }

  function detalle(id) {
    const x = datos().find(d => d.s.id === id);
    if (!x) return;
    const { s, cli, serv, masc } = x;
    const fila = (k, v) => `<div class="detalle-fila"><span>${k}</span><span>${v}</span></div>`;
    const m = Ui.modal({
      titulo: 'Detalle de la solicitud',
      html: `<div><span class="st ${CLASE[s.estado]}">${esc(s.estado)}</span></div>`
        + fila('Cliente', esc(cli.nombre)) + fila('Correo del cliente', esc(cli.correo))
        + fila('Mascota', esc(masc.nombre) + ' · ' + esc(masc.especie)) + fila('Raza y edad', esc(masc.raza || 'No registrada') + ' · ' + esc(masc.edad || 'No registrada'))
        + fila('Servicio', esc(serv.nombre)) + fila('Precio', esc(PetCare.precio(serv.precio)))
        + fila('Fecha y hora solicitadas', esc(PetCare.fechaHora(s.fecha, s.hora)))
        + fila('Comentarios', esc(s.comentarios || 'Sin comentarios'))
        + `<div class="modal-acciones"><button class="btn" type="button" data-cerrar>Cerrar</button>${botones(s, true)}</div>`
    });
    m.querySelector('[data-cerrar]').addEventListener('click', Ui.cerrarModal);
    acciones(m);
  }

  function acciones(raiz) {
    raiz.addEventListener('click', e => {
      const b = e.target.closest('button');
      if (!b) return;
      if (b.dataset.f !== undefined) { filtro = b.dataset.f; pintar(); }
      else if (b.dataset.ver) detalle(b.dataset.ver);
      else if (b.dataset.aceptar) cambiar(b.dataset.aceptar, E.ACEPTADA);
      else if (b.dataset.rechazar) confirmarRechazo(b.dataset.rechazar);
      else if (b.dataset.finalizar) cambiar(b.dataset.finalizar, E.FINALIZADA);
    });
  }
  acciones($('filtros'));
  acciones($('tabla'));
  pintar();
})();
