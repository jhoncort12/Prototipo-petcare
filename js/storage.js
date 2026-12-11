/* PetCare - capa de datos (solo frontend: LocalStorage).
   Todas las páginas usan este módulo para leer y guardar información. */
const PetCare = (() => {
  const PREFIJO = 'petcare:';
  const VERSION = 1; // súbela si cambias los datos de ejemplo
  const CATEGORIAS = ['Veterinaria', 'Peluquería', 'Paseos', 'Guardería', 'Cuidado temporal'];
  // Estados de una solicitud (HU05). Usar siempre estas constantes.
  const ESTADOS = { PENDIENTE: 'Pendiente', ACEPTADA: 'Aceptada', RECHAZADA: 'Rechazada', FINALIZADA: 'Finalizada' };

  function leer(nombre, porDefecto = []) {
    try {
      const t = localStorage.getItem(PREFIJO + nombre);
      return t ? JSON.parse(t) : porDefecto;
    } catch (e) { return porDefecto; }
  }
  function guardar(nombre, valor) { localStorage.setItem(PREFIJO + nombre, JSON.stringify(valor)); }
  function borrar(nombre) { localStorage.removeItem(PREFIJO + nombre); }
  function nuevoId(prefijo) { return prefijo + '_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }
  function sinTildes(t) { return String(t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase(); }
  function precio(n) { return n == null || n === '' ? 'Precio no registrado' : '$ ' + Number(n).toLocaleString('es-CO'); }
  function fechaHora(fecha, hora) { // '2026-12-15','10:00' -> '15/12/2026, 10:00 a. m.'
    const [y, m, d] = fecha.split('-');
    let [h, min] = hora.split(':').map(Number);
    const suf = h >= 12 ? 'p. m.' : 'a. m.';
    h = h % 12 || 12;
    return `${d}/${m}/${y}, ${h}:${String(min).padStart(2, '0')} ${suf}`;
  }

  /* ---------- Datos de ejemplo ---------- */
  const HORARIOS = ['Lunes a viernes: 8:00 a. m. – 6:00 p. m.', 'Sábados: 9:00 a. m. – 1:00 p. m.'];
  // [establecimiento, categoría, zona, descripción, teléfono, dirección, correo]
  const PROVEEDORES = [
    ['Clínica Patitas', 'Veterinaria', 'Zona norte', 'Atención veterinaria para perros y gatos: consultas generales, vacunación y controles preventivos.', '300 000 0001', 'Calle 00 # 00-00', 'patitas@petcare.com'],
    ['Veterinaria Huellitas', 'Veterinaria', 'Zona centro', 'Atención ambulatoria, desparasitación y exámenes de rutina para tu mascota.', '300 000 0002', 'Carrera 00 # 00-00', 'huellitas@petcare.com'],
    ['Centro Animal Vida', 'Veterinaria', 'Zona sur', 'Medicina general y atención de urgencias menores para mascotas.', '300 000 0003', 'Calle 00 # 00-00', 'vida@petcare.com'],
    ['Peluquería Pelo Feliz', 'Peluquería', 'Zona norte', 'Baño, corte y cuidado del pelaje para perros y gatos de todos los tamaños.', '300 000 0004', 'Carrera 00 # 00-00', 'pelofeliz@petcare.com'],
    ['Estética Canina Bigotes', 'Peluquería', 'Zona occidente', 'Estética canina y felina con productos suaves para la piel de tu mascota.', '300 000 0005', 'Calle 00 # 00-00', 'bigotes@petcare.com'],
    ['Paseos Cuatro Patas', 'Paseos', 'Zona centro', 'Paseos y recreación al aire libre con paseadores atentos a cada mascota.', '300 000 0006', 'Zona de cobertura centro', 'cuatropatas@petcare.com'],
    ['Pata Libre Paseadores', 'Paseos', 'Zona sur', 'Paseos individuales y grupales para que tu mascota gaste energía.', '300 000 0007', 'Zona de cobertura sur', 'patalibre@petcare.com'],
    ['Guardería Mi Casa Peluda', 'Guardería', 'Zona norte', 'Guardería de día con espacios de juego y descanso para perros.', '300 000 0008', 'Carrera 00 # 00-00', 'micasapeluda@petcare.com'],
    ['Hotel Canino Descanso', 'Guardería', 'Zona occidente', 'Cuidado de tu mascota mientras estás fuera, con atención todo el día.', '300 000 0009', 'Calle 00 # 00-00', 'descanso@petcare.com'],
    ['Cuidadores Hogar Temporal', 'Cuidado temporal', 'Zona centro', 'Cuidado temporal en un hogar, con cariño y rutina para tu mascota.', '300 000 0010', 'Zona de cobertura centro', 'hogartemporal@petcare.com']
  ];
  // [nombre, descripción, precio (null = sin registrar)]
  const SERVICIOS = {
    'Veterinaria': [['Consulta general', 'Revisión completa del estado de salud de tu mascota y recomendaciones de cuidado.', 60000], ['Vacunación', 'Aplicación del esquema de vacunas según la edad y la especie de la mascota.', 45000], ['Desparasitación', 'Tratamiento preventivo interno y externo, ajustado al peso de la mascota.', null]],
    'Peluquería': [['Baño y corte', 'Baño, secado y corte de pelo según la raza y las indicaciones del dueño.', 50000], ['Corte de uñas', 'Corte y limado de uñas con cuidado para la comodidad de tu mascota.', 15000]],
    'Paseos': [['Paseo de una hora', 'Paseo individual de una hora con recorrido tranquilo.', 20000], ['Paseo grupal', 'Paseo con otras mascotas, ideal para socializar.', 15000]],
    'Guardería': [['Guardería de día', 'Cuidado de tu mascota durante el día, con juego y descanso.', 40000], ['Guardería con transporte', 'Guardería de día con recogida y entrega en tu casa.', 55000]],
    'Cuidado temporal': [['Cuidado en casa del cuidador', 'Tu mascota se queda en un hogar mientras estás fuera.', 60000], ['Visita a domicilio', 'Visita para alimentar, acompañar y sacar a tu mascota en casa.', 30000]]
  };

  function datosIniciales() {
    const usuarios = [
      { id: 'dueno1', rol: 'dueno', nombre: 'Laura Gómez', correo: 'dueno@petcare.com', clave: '123456' },
      { id: 'dueno2', rol: 'dueno', nombre: 'Carlos Ruiz', correo: 'carlos@petcare.com', clave: '123456' }
    ];
    const servicios = [];
    PROVEEDORES.forEach((d, i) => {
      const id = 'prov' + (i + 1);
      usuarios.push({ id, rol: 'proveedor', nombre: d[0], correo: d[6], clave: '123456', establecimiento: d[0], categoria: d[1], zona: d[2], descripcion: d[3], telefono: d[4], direccion: d[5], horarios: HORARIOS });
      SERVICIOS[d[1]].forEach((s, j) => servicios.push({ id: `${id}_s${j + 1}`, proveedorId: id, categoria: d[1], nombre: s[0], descripcion: s[1], precio: s[2], estado: 'Publicado' }));
    });
    const mascotas = [
      { id: 'mascota1', duenoId: 'dueno1', nombre: 'Luna', especie: 'Perro', raza: 'Golden retriever', edad: '3 años' },
      { id: 'mascota2', duenoId: 'dueno1', nombre: 'Milo', especie: 'Gato', raza: 'Criollo', edad: '2 años' },
      { id: 'mascota3', duenoId: 'dueno2', nombre: 'Rocky', especie: 'Perro', raza: 'Schnauzer', edad: '5 años' }
    ];
    // Solicitud: { id, duenoId, mascotaId, proveedorId, servicioId, fecha 'AAAA-MM-DD', hora 'HH:MM', comentarios, estado, creadaEn }
    const sol = (n, dueno, mascota, serv, fecha, hora, estado) => ({ id: 'sol' + n, duenoId: dueno, mascotaId: mascota, proveedorId: serv.split('_')[0], servicioId: serv, fecha, hora, comentarios: '', estado, creadaEn: new Date().toISOString() });
    const solicitudes = [
      sol(1, 'dueno1', 'mascota1', 'prov1_s1', '2026-12-15', '10:00', ESTADOS.PENDIENTE),
      sol(2, 'dueno1', 'mascota1', 'prov4_s1', '2026-12-18', '15:00', ESTADOS.ACEPTADA),
      sol(3, 'dueno1', 'mascota2', 'prov6_s1', '2026-12-12', '07:00', ESTADOS.RECHAZADA),
      sol(4, 'dueno1', 'mascota2', 'prov1_s2', '2026-12-02', '11:00', ESTADOS.FINALIZADA),
      sol(5, 'dueno2', 'mascota3', 'prov1_s2', '2026-12-16', '09:00', ESTADOS.PENDIENTE)
    ];
    return { usuarios, servicios, mascotas, solicitudes };
  }

  function inicializar() {
    if (leer('version', 0) >= VERSION) return;
    const d = datosIniciales();
    Object.keys(d).forEach(k => guardar(k, d[k]));
    borrar('sesion');
    guardar('version', VERSION);
  }
  function reiniciar() { borrar('version'); inicializar(); }

  inicializar();
  return { CATEGORIAS, ESTADOS, leer, guardar, borrar, nuevoId, sinTildes, precio, fechaHora, reiniciar };
})();
