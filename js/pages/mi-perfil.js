/* Perfil comercial del proveedor (segundo paso del registro): lo que ven los dueños en HU03 */
(() => {
  const yo = Auth.proteger('proveedor');
  if (!yo) return;
  const $ = id => document.getElementById(id);
  const f = $('form-perfil').elements;
  const ZONAS = ['Zona norte', 'Zona centro', 'Zona sur', 'Zona occidente', 'Zona oriente'];
  if (yo.zona && !ZONAS.includes(yo.zona)) ZONAS.push(yo.zona);
  f.zona.innerHTML = '<option value="">Selecciona tu zona</option>' + ZONAS.map(z => `<option${yo.zona === z ? ' selected' : ''}>${Ui.esc(z)}</option>`).join('');
  f.establecimiento.value = yo.establecimiento || '';
  f.descripcion.value = yo.descripcion || '';
  f.telefono.value = yo.telefono || '';
  f.direccion.value = yo.direccion || '';
  f.horarios.value = (yo.horarios || []).join('\n');
  f.correo.value = yo.correo;

  $('form-perfil').addEventListener('submit', e => {
    e.preventDefault();
    if (!f.establecimiento.value.trim()) return Ui.mostrarError('Escribe el nombre de tu establecimiento.');
    if (!f.zona.value) return Ui.mostrarError('Selecciona tu zona de atención.');
    const todos = PetCare.leer('usuarios');
    Object.assign(todos.find(u => u.id === yo.id), {
      establecimiento: f.establecimiento.value.trim(), descripcion: f.descripcion.value.trim(), zona: f.zona.value,
      telefono: f.telefono.value.trim(), direccion: f.direccion.value.trim(),
      horarios: f.horarios.value.split('\n').map(x => x.trim()).filter(Boolean)
    });
    PetCare.guardar('usuarios', todos);
    Ui.mostrarError('');
    Ui.aviso('Perfil actualizado correctamente.');
  });
})();
