Auth.redirigirSiHaySesion();
document.getElementById('form-registro').addEventListener('submit', e => {
  e.preventDefault();
  const f = e.target;
  const r = Auth.registrar({ nombre: f.elements.nombre.value, correo: f.elements.correo.value, clave: f.elements.clave.value, confirmar: f.elements.clave2.value, rol: f.elements.rol.value });
  if (!r.ok) return Ui.mostrarError(r.error);
  Ui.mostrarError('');
  f.querySelector('button[type=submit]').disabled = true;
  Ui.aviso('¡Cuenta creada correctamente! Te estamos llevando a tu espacio…');
  setTimeout(() => Auth.ir(r.usuario), 1500);
});
