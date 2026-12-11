/* HU03 - Consultar proveedor: nombre, servicios, contacto e información relevante */
(() => {
  const esc = Ui.esc;
  const raiz = document.getElementById('contenido');
  const id = new URLSearchParams(location.search).get('id');
  const p = PetCare.leer('usuarios').find(u => u.id === id && u.rol === 'proveedor');

  if (!p) {
    raiz.innerHTML = '<section class="section"><div class="empty"><div class="circle">🐾</div><h2>No encontramos a este proveedor</h2><p>Puede que ya no esté disponible. Vuelve a los resultados para elegir otro.</p><a class="btn btn-primary btn-lg" href="resultados.html" style="height:46px;padding:0 32px;font-size:15px">Volver a resultados</a></div></section>';
    return;
  }
  const servicios = PetCare.leer('servicios').filter(s => s.proveedorId === p.id && s.estado === 'Publicado');
  const cats = [...new Set(servicios.map(s => s.categoria))].join(' · ') || p.categoria || 'Proveedor';
  const dato = v => v ? esc(v) : 'No registrado';
  const horarios = (p.horarios && p.horarios.length) ? p.horarios.map(esc).join('<br>') : 'No registrado';
  document.title = 'PetCare - ' + p.establecimiento;

  const lista = servicios.length ? servicios.map(s => `
      <div class="svc"><div><h3>${esc(s.nombre)}</h3><p>${esc(s.descripcion)}</p></div>
      <div class="side"><span class="price${s.precio == null ? ' none' : ''}">${esc(PetCare.precio(s.precio))}</span>
      <a class="btn btn-primary" href="solicitud.html?proveedor=${encodeURIComponent(p.id)}&servicio=${encodeURIComponent(s.id)}">Solicitar servicio</a></div></div>`).join('')
    : '<div class="empty"><h2>Este proveedor aún no tiene servicios publicados</h2></div>';

  raiz.innerHTML = `
    <a class="back" href="resultados.html">← Volver a resultados</a>
    <section class="prov">
      <img src="img/foto-proveedor.png" alt="${esc(p.establecimiento)}">
      <div class="info"><span class="tag">${esc(cats)}</span><h1>${esc(p.establecimiento)}</h1>
        <p>${dato(p.descripcion)}</p><span class="zone" style="font-size:15px">📍 ${dato(p.zona)}</span></div>
    </section>
    <div class="layout">
      <main class="results"><h2 class="title">Servicios ofrecidos</h2>${lista}</main>
      <aside class="contact">
        <h2>Contacto y horarios</h2>
        <div><h3>Contacto</h3><p>📞 ${dato(p.telefono)}<br>✉️ ${dato(p.correo)}</p></div>
        <div><h3>Dirección</h3><p>${dato(p.direccion)}<br>${dato(p.zona)}</p></div>
        <div><h3>Horarios de atención</h3><p>${horarios}</p></div>
        ${servicios.length ? `<a class="btn btn-primary btn-lg" href="solicitud.html?proveedor=${encodeURIComponent(p.id)}" style="padding:0">Solicitar servicio</a>` : ''}
      </aside>
    </div>`;
})();
