Auth.redirigirSiHaySesion();
document.getElementById('form-login').addEventListener('submit', e => {
  e.preventDefault();
  const f = e.target;
  const r = Auth.entrar(f.elements.correo.value, f.elements.clave.value);
  if (!r.ok) return Ui.mostrarError(r.error);
  Auth.ir(r.usuario);
});
