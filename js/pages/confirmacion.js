/* Confirmación de la solicitud enviada (HU04) */
(() => {
  const yo = Auth.proteger('dueno');
  if (!yo) return;
  const esc = Ui.esc;
  const raiz = document.getElementById('contenido');
  const sol = PetCare.leer('solicitudes').find(s => s.id === new URLSearchParams(location.search).get('id') && s.duenoId === yo.id);
  if (!sol) {
    raiz.innerHTML = '<div class="circle" style="width:96px;height:96px;border-radius:50%;background:var(--soft);display:flex;align-items:center;justify-content:center;font-size:40px">🐾</div><h1>No encontramos esta solicitud</h1><p class="lead">Puedes revisar todas tus solicitudes en un solo lugar.</p><div class="actions"><a class="btn btn-primary btn-lg" href="mis-solicitudes.html" style="height:50px;padding:0 36px">Ver mis solicitudes</a></div>';
    return;
  }
  const prov = PetCare.leer('usuarios').find(u => u.id === sol.proveedorId) || {};
  const serv = PetCare.leer('servicios').find(s => s.id === sol.servicioId) || {};
  const masc = PetCare.leer('mascotas').find(m => m.id === sol.mascotaId) || {};
  raiz.innerHTML = `
    <div class="check"><span>✓</span></div>
    <h1>¡Solicitud enviada correctamente!</h1>
    <p class="lead" style="max-width:460px;line-height:1.6">Tu solicitud está pendiente de aceptación por parte del proveedor.</p>
    <div class="summary-box">
      <div class="head"><h2>Resumen de tu solicitud</h2><span class="st st-pend">${esc(sol.estado)}</span></div>
      <div class="row"><span>Proveedor</span><span>${esc(prov.establecimiento)}</span></div>
      <div class="row"><span>Servicio</span><span>${esc(serv.nombre)}</span></div>
      <div class="row"><span>Mascota</span><span>${esc(masc.nombre)}</span></div>
      <div class="row"><span>Fecha y hora solicitadas</span><span>${esc(PetCare.fechaHora(sol.fecha, sol.hora))}</span></div>
    </div>
    <div class="actions"><a class="btn btn-primary btn-lg" href="mis-solicitudes.html" style="padding:0 36px;height:50px">Ver mis solicitudes</a><a class="btn btn-lg" href="home.html" style="padding:0 36px;height:50px">Volver al inicio</a></div>`;
})();
