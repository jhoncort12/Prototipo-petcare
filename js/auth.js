/* PetCare - registro, sesión y protección de páginas (HU01).
   Uso: <body data-requiere="dueno"> o data-requiere="proveedor" en las páginas privadas. */
const Auth = (() => {
  const RUTAS = { dueno: 'home.html', proveedor: 'dashboard.html' };
  const usuarios = () => PetCare.leer('usuarios');
  const fallo = error => ({ ok: false, error });

  function actual() {
    const s = PetCare.leer('sesion', null);
    return s ? (usuarios().find(u => u.id === s.usuarioId) || null) : null;
  }
  function registrar(d) {
    const nombre = (d.nombre || '').trim();
    const correo = (d.correo || '').trim().toLowerCase();
    if (!nombre) return fallo('Escribe tu nombre completo.');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo)) return fallo('Escribe un correo electrónico válido.');
    if ((d.clave || '').length < 6) return fallo('La contraseña debe tener al menos 6 caracteres.');
    if (d.clave !== d.confirmar) return fallo('Las contraseñas no coinciden.');
    const lista = usuarios();
    if (lista.some(u => u.correo.toLowerCase() === correo)) return fallo('Ya existe una cuenta con ese correo.');
    const rol = d.rol === 'proveedor' ? 'proveedor' : 'dueno';
    const u = { id: PetCare.nuevoId(rol), rol, nombre, correo, clave: d.clave };
    if (rol === 'proveedor') Object.assign(u, { establecimiento: nombre, categoria: '', zona: '', descripcion: '', telefono: '', direccion: '', horarios: [] });
    lista.push(u);
    PetCare.guardar('usuarios', lista);
    PetCare.guardar('sesion', { usuarioId: u.id });
    return { ok: true, usuario: u };
  }
  function entrar(correo, clave) {
    const c = (correo || '').trim().toLowerCase();
    const u = usuarios().find(x => x.correo.toLowerCase() === c && x.clave === clave);
    if (!u) return fallo('Correo o contraseña incorrectos.');
    PetCare.guardar('sesion', { usuarioId: u.id });
    return { ok: true, usuario: u };
  }
  function salir() { PetCare.borrar('sesion'); location.href = 'index.html'; }
  function ir(u) { location.href = RUTAS[u.rol]; }
  function redirigirSiHaySesion() { const u = actual(); if (u) location.replace(RUTAS[u.rol]); }
  function proteger(rol) {
    const u = actual();
    if (!u) { location.replace('index.html'); return null; }
    if (rol && u.rol !== rol) { location.replace(RUTAS[u.rol]); return null; }
    return u;
  }

  function mejorarMenu(u) {
    // "Perfil" del menú superior del dueño pasa a ser un menú con "Cerrar sesión"
    document.querySelectorAll('nav.site a').forEach(a => {
      if (a.textContent.trim() !== 'Perfil') return;
      const w = document.createElement('div');
      w.className = 'perfil-wrap';
      w.innerHTML = '<a href="#" class="perfil-btn">Perfil</a><div class="perfil-menu" hidden><span>Hola, ' + Ui.esc(u.nombre.split(' ')[0]) + '</span><a href="#" data-salir>Cerrar sesión</a></div>';
      a.replaceWith(w);
      const menu = w.querySelector('.perfil-menu');
      w.querySelector('.perfil-btn').addEventListener('click', e => { e.preventDefault(); menu.hidden = !menu.hidden; });
      w.querySelector('[data-salir]').addEventListener('click', e => { e.preventDefault(); salir(); });
      document.addEventListener('click', e => { if (!w.contains(e.target)) menu.hidden = true; });
    });
    // "Cerrar sesión" del menú lateral del proveedor
    document.querySelectorAll('.sidebar a.out').forEach(a => a.addEventListener('click', e => { e.preventDefault(); salir(); }));
  }

  document.addEventListener('DOMContentLoaded', () => {
    const requiere = document.body.dataset.requiere;
    if (!requiere) return;
    const u = proteger(requiere);
    if (u) mejorarMenu(u);
  });

  return { actual, registrar, entrar, salir, ir, proteger, redirigirSiHaySesion };
})();
