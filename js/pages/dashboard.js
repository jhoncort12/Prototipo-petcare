/* Panel del proveedor: bienvenida, contadores y solicitudes recientes (apoya HU06) */
(() => {
  const yo = Auth.proteger('proveedor');
  if (!yo) return;
  const $ = id => document.getElementById(id);
  const esc = Ui.esc;
  const E = PetCare.ESTADOS;
  const CLASE = { [E.PENDIENTE]: 'st-pend', [E.ACEPTADA]: 'st-acep', [E.RECHAZADA]: 'st-rech', [E.FINALIZADA]: 'st-comp' };

  $('bienvenida').textContent = `¡Bienvenido, ${yo.establecimiento || yo.nombre}!`;
  const incompleto = !yo.zona || !yo.descripcion || !yo.telefono;
  $('aviso-perfil').hidden = !incompleto;

  const propias = PetCare.leer('solicitudes').filter(s => s.proveedorId === yo.id);
  const contar = est => propias.filter(s => s.estado === est).length;
  $('n-pendientes').textContent = contar(E.PENDIENTE);
  $('n-aceptadas').textContent = contar(E.ACEPTADA);
  $('n-finalizadas').textContent = contar(E.FINALIZADA);

  const servicios = PetCare.leer('servicios'), mascotas = PetCare.leer('mascotas');
  const recientes = propias.slice().sort((a, b) => (b.fecha + b.hora).localeCompare(a.fecha + a.hora)).slice(0, 4);
  $('recientes').innerHTML = recientes.length
    ? '<div class="table"><div class="tr head c-dash"><div>Mascota</div><div>Servicio</div><div>Fecha solicitada</div><div>Estado</div></div>'
      + recientes.map(s => `<div class="tr c-dash"><div>${esc((mascotas.find(m => m.id === s.mascotaId) || {}).nombre)}</div><div>${esc((servicios.find(x => x.id === s.servicioId) || {}).nombre)}</div><div>${esc(PetCare.fechaHora(s.fecha, s.hora))}</div><span class="st ${CLASE[s.estado]}">${esc(s.estado)}</span></div>`).join('') + '</div>'
    : '<div class="empty"><div class="circle">📋</div><h2>Aún no has recibido solicitudes</h2><p>Cuando un dueño solicite uno de tus servicios, lo verás aquí.</p></div>';
})();
