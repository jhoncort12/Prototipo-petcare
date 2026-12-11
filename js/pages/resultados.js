/* HU02 - Buscar servicios: categorías, filtros, búsqueda por texto y proveedores relacionados */
(() => {
  const $ = id => document.getElementById(id);
  const esc = Ui.esc;
  const params = new URLSearchParams(location.search);
  const estado = { q: params.get('q') || '', cat: params.get('cat') || '', zona: params.get('zona') || '' };
  if (!PetCare.CATEGORIAS.includes(estado.cat)) estado.cat = '';

  const proveedores = PetCare.leer('usuarios').filter(u => u.rol === 'proveedor');
  const zonas = [...new Set(proveedores.map(p => p.zona).filter(Boolean))].sort();
  $('filtro-categorias').innerHTML = PetCare.CATEGORIAS.map(c => `<label class="opt"><input type="radio" name="cat" value="${esc(c)}"> ${esc(c)}</label>`).join('');
  $('filtro-zona').innerHTML = '<option value="">Todas las zonas</option>' + zonas.map(z => `<option value="${esc(z)}">${esc(z)}</option>`).join('');

  function buscar() {
    const servicios = PetCare.leer('servicios').filter(s => s.estado === 'Publicado');
    const q = PetCare.sinTildes(estado.q.trim());
    return proveedores.map(p => {
      const coinciden = servicios.filter(s => s.proveedorId === p.id
        && (!estado.cat || s.categoria === estado.cat)
        && (!q || PetCare.sinTildes([s.nombre, s.descripcion, s.categoria, p.establecimiento].join(' ')).includes(q)));
      return { p, servicios: coinciden };
    }).filter(r => r.servicios.length && (!estado.zona || r.p.zona === estado.zona));
  }

  function pintar() {
    const lista = buscar();
    const q = estado.q.trim();
    $('titulo').textContent = q ? `Resultados para ${q}` : estado.cat ? `Servicios de ${estado.cat.toLowerCase()}` : 'Todos los servicios';
    document.title = 'PetCare - ' + $('titulo').textContent;
    $('form-busqueda').elements.q.value = estado.q;
    document.querySelectorAll('input[name=cat]').forEach(r => { r.checked = r.value === estado.cat; });
    $('filtro-zona').value = estado.zona;

    if (!lista.length) {
      $('conteo').textContent = '';
      $('listado').innerHTML = `<div class="empty"><div class="circle">🔍</div><h2>No encontramos servicios${q ? ` para “${esc(q)}”` : ''}</h2><p>Revisa la ortografía, prueba con otra palabra o elige una de las categorías para ver los proveedores disponibles.</p><button class="btn btn-primary" type="button" id="modificar" style="height:44px;padding:0 32px">Modificar búsqueda</button></div>`;
      $('modificar').addEventListener('click', () => $('form-busqueda').elements.q.focus());
    } else {
      $('conteo').textContent = lista.length === 1 ? '1 proveedor encontrado' : `${lista.length} proveedores encontrados`;
      $('listado').innerHTML = '<div class="grid g3">' + lista.map(({ p, servicios }) => {
        const cats = [...new Set(servicios.map(s => s.categoria))].join(' · ');
        return `<div class="card"><img src="img/foto-proveedor.png" alt=""><div class="body"><span class="tag">${esc(cats)}</span><h3>${esc(p.establecimiento)}</h3><p>${esc(p.descripcion)}</p><span class="zone">📍 ${esc(p.zona)}</span><a class="btn btn-primary" href="perfil-proveedor.html?id=${encodeURIComponent(p.id)}">Ver perfil</a></div></div>`;
      }).join('') + '</div>';
    }
    const qs = new URLSearchParams();
    Object.keys(estado).forEach(k => { if (estado[k]) qs.set(k, estado[k]); });
    try { history.replaceState(null, '', qs.toString() ? '?' + qs : location.pathname); } catch (e) { /* abierto como archivo */ }
  }

  $('form-busqueda').addEventListener('submit', e => { e.preventDefault(); estado.q = e.target.elements.q.value; pintar(); });
  $('filtro-categorias').addEventListener('change', e => { estado.cat = e.target.value; pintar(); });
  $('filtro-zona').addEventListener('change', e => { estado.zona = e.target.value; pintar(); });
  $('limpiar').addEventListener('click', () => { estado.cat = ''; estado.zona = ''; pintar(); });
  pintar();
})();
