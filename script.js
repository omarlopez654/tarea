"use strict";
/* ==========================================================================
   MERCADO UNIVERSITARIO — script.js
   1. Catálogo base         2. Datos y persistencia (localStorage)
   3. Sesión y roles        4. Utilidades (formato, validación)
   5. Estado y navegación   6. Vistas (render de contenido)
   7. Acciones y eventos    8. Formularios y validación   9. Arranque

   Para conectar una base de datos real sólo hay que reemplazar la capa 2
   (load / save / guardarSesion) por llamadas fetch() a una API.
   ========================================================================== */

/* ==========================================================================
   1. CATÁLOGO BASE — categorías con color e ícono propios
   ========================================================================== */
const LS_KEY = 'mercado_universitario_v1';
const SES_KEY = 'mercado_universitario_sesion';
const CATEGORIAS_BASE = [
  {id:'c1', nombre:'Comida',            icono:'🍔', color:'#d97706'},
  {id:'c2', nombre:'Dulces',            icono:'🍬', color:'#db2777'},
  {id:'c3', nombre:'Bebidas',           icono:'🥤', color:'#0891b2'},
  {id:'c4', nombre:'Ropa y accesorios', icono:'👕', color:'#7c3aed'},
  {id:'c5', nombre:'Libros y apuntes',  icono:'📚', color:'#059669'},
  {id:'c6', nombre:'Tecnología',        icono:'💻', color:'#2563eb'},
  {id:'c7', nombre:'Servicios',         icono:'🛠️', color:'#475569'},
  {id:'c8', nombre:'Otros',             icono:'📦', color:'#92400e'}
];

/* ==========================================================================
   2. DATOS Y PERSISTENCIA — única capa que toca el almacenamiento
   ========================================================================== */
let DB = null;

function nuevoId(p){ return p + Date.now().toString(36) + Math.random().toString(36).slice(2,6); }

function seed(){
  const facultades = [
    {id:'f1', nombre:'Ingeniería'},
    {id:'f2', nombre:'Derecho'},
    {id:'f3', nombre:'Medicina'},
    {id:'f4', nombre:'Economía y Negocios'},
    {id:'f5', nombre:'Artes y Diseño'}
  ];
  const estudiantes = [
    {id:'u0', nombre:'Admin Campus',   facultadId:'f1', carrera:'Administración del Sistema', semestre:1, contactoTipo:'correo',   contacto:'admin@uni.edu',   foto:'', rol:'admin'},
    {id:'u1', nombre:'Ana Torres',     facultadId:'f1', carrera:'Ingeniería de Sistemas',     semestre:6, contactoTipo:'whatsapp', contacto:'5512345678',      foto:'', rol:'vendedor'},
    {id:'u2', nombre:'Luis Ramírez',   facultadId:'f2', carrera:'Derecho',                    semestre:4, contactoTipo:'correo',   contacto:'luis@uni.edu',    foto:'', rol:'vendedor'},
    {id:'u3', nombre:'Mariana López',  facultadId:'f3', carrera:'Medicina',                   semestre:8, contactoTipo:'whatsapp', contacto:'5533445566',      foto:'', rol:'vendedor'},
    {id:'u4', nombre:'Carlos Pérez',   facultadId:'f4', carrera:'Contaduría',                 semestre:2, contactoTipo:'correo',   contacto:'carlos@uni.edu',  foto:'', rol:'vendedor'},
    {id:'u5', nombre:'Sofía Gómez',    facultadId:'f5', carrera:'Diseño Gráfico',             semestre:5, contactoTipo:'whatsapp', contacto:'5599887766',      foto:'', rol:'vendedor'},
    {id:'u6', nombre:'Diego Fernández',facultadId:'f1', carrera:'Ingeniería Industrial',      semestre:7, contactoTipo:'correo',   contacto:'diego@uni.edu',   foto:'', rol:'vendedor'},
    {id:'u7', nombre:'Valentina Ruiz', facultadId:'f2', carrera:'Derecho',                    semestre:6, contactoTipo:'whatsapp', contacto:'5511223344',      foto:'', rol:'vendedor'},
    {id:'u8', nombre:'Javier Mora',    facultadId:'f4', carrera:'Administración',             semestre:3, contactoTipo:'correo',   contacto:'javier@uni.edu',  foto:'', rol:'vendedor'}
    /* u0 = cuenta de administrador de prueba */
  ];
  const P = (id,v,nombre,descripcion,precio,categoriaId,cantidad,ubicacion,horario,ventas,estado)=>(
    {id, estudianteId:v, nombre, descripcion, precio, categoriaId, cantidad, ubicacion, horario,
     foto:'', ventas, estado, creado: Date.now() - Math.floor(Math.random()*12)*86400000}
  );
  const productos = [
    P('p1','u1','Hamburguesa casera','Carne, queso y lechuga, hecha al momento.',45,'c1',20,'Explanada de Ingeniería','Lun-Vie 8:00-14:00',63,'disponible'),
    P('p2','u5','Brownies de chocolate','Docena de brownies húmedos con nuez.',25,'c2',15,'Edificio de Artes - Lobby','Lun y Mié 10:00-16:00',41,'disponible'),
    P('p3','u4','Limonada de frutos rojos','Botella de 500 ml, natural.',20,'c3',30,'Cafetería Central','Lun-Vie 7:30-17:00',28,'disponible'),
    P('p4','u5','Playera oversize con estampado','Algodón, tallas CH G M.',180,'c4',10,'Explanada Central','Mar y Jue 12:00-16:00',17,'disponible'),
    P('p5','u2','Apuntes de Constitucional','Resumen de todo el semestre, impreso.',60,'c5',25,'Biblioteca - Planta baja','Lun-Vie 9:00-18:00',52,'disponible'),
    P('p6','u1','Audífonos Bluetooth','Cancelación de ruido, con estuche.',450,'c6',5,'Edificio A - Explanada','Lun-Vie 13:00-18:00',9,'disponible'),
    P('p7','u3','Impresión de tesis','Página en blanco y negro, empastado incluido.',8,'c7',500,'Edificio de Medicina - Pasillo 2','Lun-Sáb 8:00-20:00',120,'disponible'),
    P('p8','u6','Asesoría de cálculo diferencial','Sesión de 1 hora, presencial o virtual.',150,'c7',8,'Biblioteca - Sala 3','Mar y Jue 16:00-19:00',22,'disponible'),
    P('p9','u7','Galletas artesanales','Caja de 6 unidades, surtidas.',15,'c2',40,'Explanada de Derecho','Lun-Vie 8:00-13:00',74,'disponible'),
    P('p10','u8','Sudadera con logo de la uni','Interior afelpado, todas las tallas.',350,'c4',12,'Cafetería Central','Lun-Vie 11:00-17:00',13,'disponible'),
    P('p11','u3','Libro de anatomía usado','Edición en buen estado, subrayado mínimo.',220,'c5',2,'Biblioteca - Planta baja','Lun-Vie 9:00-18:00',6,'agotado'),
    P('p12','u4','Panini y café','Combo de almuerzo rápido.',55,'c1',25,'Explanada Central','Lun-Vie 12:00-15:00',88,'disponible'),
    P('p13','u1','Reparación de laptop','Diagnóstico, limpieza y cambio de pasta térmica.',250,'c7',6,'Edificio A - Explanada','Lun-Vie 15:00-19:00',19,'disponible'),
    P('p14','u5','Pulseras tejidas a mano','Personalizadas con tus colores.',40,'c8',50,'Edificio de Artes - Lobby','Lun y Vie 10:00-15:00',35,'disponible'),
    P('p15','u7','Agua de sabor 600 ml','Sabores: fresa, mango o limón.',12,'c3',60,'Explanada de Derecho','Lun-Vie 8:00-13:00',97,'disponible')
  ];
  return {facultades, categorias:CATEGORIAS_BASE.slice(), estudiantes, productos, reportes:[]};
}

function load(){
  try{
    const raw = localStorage.getItem(LS_KEY);
    if(raw){
      const d = JSON.parse(raw);
      if(d && d.estudiantes && d.productos && d.facultades && d.categorias) return d;
    }
  }catch(e){ /* datos corruptos: se regenera la semilla */ }
  const nuevo = seed();
  localStorage.setItem(LS_KEY, JSON.stringify(nuevo));
  return nuevo;
}
function save(){ localStorage.setItem(LS_KEY, JSON.stringify(DB)); }   // ← sustituir por POST/PUT

/* ==========================================================================
   3. SESIÓN Y ROLES — visitante / vendedor / administrador
   ========================================================================== */
function guardarSesion(id){ id ? localStorage.setItem(SES_KEY, id) : localStorage.removeItem(SES_KEY); }
function sesionId(){ return localStorage.getItem(SES_KEY); }
function yo(){ return DB.estudiantes.find(u => u.id === sesionId()) || null; }
function esAdmin(){ const u = yo(); return !!u && u.rol === 'admin'; }
function esDueno(p){ const u = yo(); return !!u && (u.id === p.estudianteId || u.rol === 'admin'); }

/* ==========================================================================
   4. UTILIDADES
   ========================================================================== */
const $ = s => document.querySelector(s);
const ico = n => `<svg class="ico" aria-hidden="true"><use href="#${n}"></use></svg>`;
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, m => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
const money = n => '$' + Number(n||0).toLocaleString('es-MX',{maximumFractionDigits:2});
const soloNum = v => v !== '' && !isNaN(parseFloat(v)) && parseFloat(v) > 0;
const iniciales = n => String(n||'?').trim().split(/\s+/).slice(0,2).map(w => w[0]).join('').toUpperCase();

function toast(msg, tipo){
  const t = $('#toast');
  t.textContent = msg;
  t.className = 'toast show' + (tipo ? ' ' + tipo : '');
  clearTimeout(t._h);
  t._h = setTimeout(() => { t.className = 'toast'; }, 2800);
}
function validoContacto(tipo, valor){
  const v = (valor||'').trim();
  return tipo === 'whatsapp' ? /^\+?\d[\d\s-]{8,14}$/.test(v) : /^[^\s@]+@[^\s@]+\.[A-Za-z]{2,}$/.test(v);
}
function marcarError(input, texto){
  const campo = input.closest('.field');
  if(!campo) return;
  campo.classList.add('is-error');
  const e = campo.querySelector('.error');
  if(e) e.textContent = texto || '';
}
function limpiarErrores(form){
  form.querySelectorAll('.field').forEach(c => c.classList.remove('is-error'));
  form.querySelectorAll('.error').forEach(e => e.textContent = '');
}
function fotoArchivo(file, cb){   // recorta la imagen antes de guardarla (ahorra localStorage)
  const fr = new FileReader();
  fr.onload = () => {
    const img = new Image();
    img.onload = () => {
      const max = 480;
      let w = img.width, h = img.height;
      if(w > max || h > max){ const r = Math.min(max/w, max/h); w = Math.round(w*r); h = Math.round(h*r); }
      const cv = document.createElement('canvas');
      cv.width = w; cv.height = h;
      cv.getContext('2d').drawImage(img, 0, 0, w, h);
      try{ cb(cv.toDataURL('image/jpeg', .8)); }catch(err){ cb(fr.result); }
    };
    img.onerror = () => cb(fr.result);
    img.src = fr.result;
  };
  fr.readAsDataURL(file);
}

const estudiante  = id => DB.estudiantes.find(u => u.id === id);
const facultad    = id => DB.facultades.find(f => f.id === id);
const categoria   = id => DB.categorias.find(c => c.id === id) || {nombre:'Otros', icono:'📦', color:'#92400e'};
const productosDe = uid => DB.productos.filter(p => p.estudianteId === uid);
const facultadDeUsuario = u => facultad(u ? u.facultadId : null) || {id:'', nombre:'—'};
function contactoBoton(u, cls){
  return u.contactoTipo === 'whatsapp'
    ? `<a class="btn ${cls||'btn--sm'}" target="_blank" rel="noopener" href="https://wa.me/52${String(u.contacto).replace(/\D/g,'')}">${ico('i-msg')} WhatsApp</a>`
    : `<a class="btn ${cls||'btn--sm'}" href="mailto:${esc(u.contacto)}">${ico('i-mail')} ${esc(u.contacto)}</a>`;
}

/* ==========================================================================
   5. ESTADO Y NAVEGACIÓN
   ========================================================================== */
const state = {
  vista:'listado',
  param:null,
  adminTab:'stats',
  filtros:{q:'', cat:'', fac:'', carr:'', ubi:'', min:'', max:'', orden:'recientes'}
};
const FILTROS_VACIOS = {q:'', cat:'', fac:'', carr:'', ubi:'', min:'', max:'', orden:'recientes'};

function ir(vista, param){
  state.vista = vista;
  state.param = param || null;
  cerrarMenuMovil();
  cerrarModal();
  render();
  window.scrollTo({top:0, behavior:'auto'});
}
function cerrarMenuMovil(){
  $('#mainNav').classList.remove('abierto');
  $('#navToggle').setAttribute('aria-expanded','false');
}

const NAV_ITEMS = [
  {v:'listado',       t:'Productos',       i:'i-box'},
  {v:'facultades',    t:'Facultades',      i:'i-cap'},
  {v:'gestion',       t:'Mis productos',   i:'i-folder', rol:'vendedor'},
  {v:'producto-formo',t:'Publicar',        i:'i-plus',   rol:'vendedor'},
  {v:'admin',         t:'Administración',  i:'i-sliders',rol:'admin'}
];

function renderNav(){
  const u = yo();
  $('#mainNav').innerHTML = NAV_ITEMS
    .filter(n => !n.rol || (u && u.rol === n.rol))
    .map(n => `<button data-act="ir" data-vista="${n.v}" class="${state.vista===n.v?'activo':''}">${ico(n.i)} ${n.t}</button>`)
    .join('');

  $('#headerActions').innerHTML = u
    ? `<span class="user-chip">
         <span class="avatar">${u.foto ? `<img src="${u.foto}" alt="">` : esc(iniciales(u.nombre))}</span>
         <span class="name">${esc(u.nombre)}</span>
       </span>
       <button class="btn btn--ghost btn--sm" data-act="salir">Salir</button>`
    : `<button class="btn btn--ghost btn--sm" data-act="registro">Crear cuenta</button>
       <button class="btn btn--sm" data-act="entrar">Entrar</button>`;
}

function render(){
  renderNav();
  if(state.vista !== 'listado' && !VISTAS[state.vista]) state.vista = 'listado';
  const esListado = state.vista === 'listado';
  $('#viewListado').hidden = !esListado;
  $('#viewDinamica').hidden = esListado;
  if(esListado){ sincronizarFiltros(); renderListado(); }
  else $('#viewDinamica').innerHTML = VISTAS[state.vista]();
}

/* ==========================================================================
   5.1 FILTROS: opciones, sincronización y filtrado
   ========================================================================== */
function opcionesFacultades(sel){
  return `<option value="">Todas las facultades</option>` +
    DB.facultades.map(f => `<option value="${f.id}" ${sel===f.id?'selected':''}>${esc(f.nombre)}</option>`).join('');
}
function opcionesCarreras(fac, sel){
  const lista = [...new Set(DB.estudiantes
      .filter(u => u.rol !== 'admin' && (!fac || u.facultadId === fac))
      .map(u => u.carrera))].sort();
  return `<option value="">Todas las carreras</option>` +
    lista.map(c => `<option value="${esc(c)}" ${sel===c?'selected':''}>${esc(c)}</option>`).join('');
}
function opcionesUbicaciones(sel){
  const lista = [...new Set(DB.productos.map(p => p.ubicacion))].sort();
  return `<option value="">Todas las ubicaciones</option>` +
    lista.map(u => `<option value="${esc(u)}" ${sel===u?'selected':''}>${esc(u)}</option>`).join('');
}
function tieneFiltros(){
  const f = state.filtros;
  return !!(f.q || f.cat || f.fac || f.carr || f.ubi || f.min !== '' || f.max !== '');
}
function sincronizarFiltros(){
  const f = state.filtros;
  $('#fq').value = f.q;
  $('#ffac').innerHTML = opcionesFacultades(f.fac);
  $('#fcarr').innerHTML = opcionesCarreras(f.fac, f.carr);
  $('#fubi').innerHTML = opcionesUbicaciones(f.ubi);
  $('#fmin').value = f.min;
  $('#fmax').value = f.max;
  $('#forden').value = f.orden;
}
function filtrar(){
  const f = state.filtros;
  const arr = DB.productos.filter(p => {
    const v = estudiante(p.estudianteId);
    if(!v) return false;
    if(f.q && !p.nombre.toLowerCase().includes(f.q.toLowerCase())) return false;
    if(f.cat && p.categoriaId !== f.cat) return false;
    if(f.fac && v.facultadId !== f.fac) return false;
    if(f.carr && v.carrera !== f.carr) return false;
    if(f.ubi && p.ubicacion !== f.ubi) return false;
    if(f.min !== '' && p.precio < parseFloat(f.min)) return false;
    if(f.max !== '' && p.precio > parseFloat(f.max)) return false;
    return true;
  });
  if(f.orden === 'precio')     arr.sort((a,b) => a.precio - b.precio);
  else if(f.orden === 'pop')   arr.sort((a,b) => b.ventas - a.ventas);
  else                         arr.sort((a,b) => b.creado - a.creado);
  return arr;
}
function renderListado(){
  $('#chipsCat').innerHTML =
    `<button type="button" class="chip-btn" data-act="chip-cat" data-id="" aria-pressed="${!state.filtros.cat}">Todas</button>` +
    DB.categorias.map(c =>
      `<button type="button" class="chip-btn" data-act="chip-cat" data-id="${c.id}" aria-pressed="${state.filtros.cat===c.id}" style="--cat:${c.color}">${c.icono} ${esc(c.nombre)}</button>`
    ).join('');
  renderGrid();
}
function renderGrid(){
  const lista = filtrar();
  const n = lista.length;
  $('#resultadoCount').innerHTML = `<b>${n}</b> ${n === 1 ? 'producto' : 'productos'}`;
  $('#btnLimpiar').hidden = !tieneFiltros();
  $('#grid').innerHTML = n ? lista.map(tarjeta).join('') : estadoVacio();
}
function estadoVacio(){
  return `<div class="empty">
    ${ico('i-search')}
    <h3>No encontramos nada con esos filtros</h3>
    <p>Prueba con otra búsqueda o limpia los filtros activos.</p>
    <button type="button" class="btn" data-act="limpiar">Limpiar filtros</button>
  </div>`;
}

/* ==========================================================================
   6. VISTAS
   ========================================================================== */

/* --- 6.1 tarjeta de producto --- */
function tarjeta(p){
  const v = estudiante(p.estudianteId) || {nombre:'—'};
  const f = facultadDeUsuario(v);
  const c = categoria(p.categoriaId);
  const agotado = p.estado === 'agotado';
  return `<article class="card${agotado?' is-sold':''}" style="--cat:${c.color}" data-act="producto" data-id="${p.id}" tabindex="0">
    <div class="card-media">
      ${p.foto ? `<img src="${p.foto}" alt="${esc(p.nombre)}" loading="lazy">` : `<span class="emoji" aria-hidden="true">${c.icono}</span>`}
      ${agotado ? '<span class="badge badge--danger">Agotado</span>' : ''}
      <button type="button" class="icon-btn card-report" data-act="reportar" data-id="${p.id}" title="Reportar publicación" aria-label="Reportar ${esc(p.nombre)}">${ico('i-flag')}</button>
    </div>
    <div class="card-body">
      <span class="cat-badge">${c.icono} ${esc(c.nombre)}</span>
      <p class="price">${money(p.precio)}</p>
      <h3 class="card-title">${esc(p.nombre)}</h3>
      <p class="seller"><span class="avatar-mini" aria-hidden="true">${esc(iniciales(v.nombre))}</span><span>${esc(v.nombre)} · ${esc(f.nombre)}</span></p>
      <p class="meta"><span>${ico('i-pin')}${esc(p.ubicacion)}</span><span>${ico('i-clock')}${esc(p.horario)}</span></p>
    </div>
  </article>`;
}
const rejilla = lista => lista.length
  ? lista.map(tarjeta).join('')
  : estadoVacio();

/* --- 6.2 índice de facultades --- */
function vistaFacultades(){
  return `<div class="view-head"><div>
      <h1>Facultades</h1>
      <p class="lead-sm">Elige una facultad para ver todo lo que se vende allí.</p>
    </div></div>
  <div class="grid">
    ${DB.facultades.map(f => {
      const pros = DB.estudiantes.filter(u => u.facultadId === f.id && u.rol !== 'admin');
      const ids = pros.map(u => u.id);
      const prods = DB.productos.filter(p => ids.includes(p.estudianteId));
      const activos = pros.filter(u => productosDe(u.id).length).length;
      const suma = prods.reduce((a,p) => a + p.precio, 0);
      return `<article class="card card--stat" data-act="facultad" data-id="${f.id}" tabindex="0">
        <div class="card-body">
          <span class="tint-icon">${ico('i-cap')}</span>
          <h3>${esc(f.nombre)}</h3>
          <ul class="stat-list">
            <li><b>${prods.length}</b> ${prods.length===1?'producto':'productos'}</li>
            <li><b>${activos}</b> ${activos===1?'vendedor activo':'vendedores activos'}</li>
            <li>Precio promedio <b>${prods.length ? money(Math.round(suma/prods.length)) : '—'}</b></li>
          </ul>
        </div>
      </article>`;
    }).join('')}
  </div>`;
}

/* --- 6.3 detalle de una facultad --- */
function vistaFacultad(){
  const f = facultad(state.param);
  if(!f) return vistaFacultades();
  const pros = DB.estudiantes.filter(u => u.facultadId === f.id && u.rol !== 'admin');
  const ids = pros.map(u => u.id);
  const prods = DB.productos.filter(p => ids.includes(p.estudianteId)).sort((a,b) => b.creado - a.creado);
  return `<div class="view-head">
      <div>
        <button class="btn btn--ghost btn--sm" data-act="ir" data-vista="listado">${ico('i-arrow-left')} Productos</button>
        <h1 style="margin-top:12px">${esc(f.nombre)}</h1>
        <p class="lead-sm">${prods.length} ${prods.length===1?'producto':'productos'} · ${pros.length} estudiantes inscritos</p>
      </div>
    </div>
    ${pros.length ? `<div class="chips" style="margin-bottom:20px">
      ${pros.map(u => `<button type="button" class="chip-btn" data-act="vendedor" data-id="${u.id}">${esc(u.nombre)} (${productosDe(u.id).length})</button>`).join('')}
    </div>` : ''}
    <div class="grid">${rejilla(prods)}</div>`;
}

/* --- 6.4 perfil de un estudiante vendedor --- */
function vistaVendedor(){
  const u = estudiante(state.param);
  if(!u) return vistaFacultades();
  const f = facultadDeUsuario(u);
  const prods = productosDe(u.id);
  const disponibles = prods.filter(p => p.estado === 'disponible').length;
  return `<div class="view-head" style="margin-bottom:16px">
      <button class="btn btn--ghost btn--sm" data-act="ir" data-vista="listado">${ico('i-arrow-left')} Volver</button>
    </div>
    <div class="profile">
      <span class="avatar avatar--lg">${u.foto ? `<img src="${u.foto}" alt="">` : esc(iniciales(u.nombre))}</span>
      <div class="info">
        <h2>${esc(u.nombre)}</h2>
        <p>${ico('i-cap')} ${esc(f.nombre)} · ${esc(u.carrera)} · ${u.semestre}º semestre</p>
        <p>${ico('i-box')} ${prods.length} ${prods.length===1?'publicación':'publicaciones'} · ${disponibles} disponibles</p>
        <div class="actions">
          ${contactoBoton(u)}
          ${u.id === (yo()||{}).id ? `<button class="btn btn--sm" data-act="producto-formo">${ico('i-plus')} Publicar</button>` : ''}
        </div>
      </div>
    </div>
    <h2 class="section-title">Sus productos</h2>
    <div class="grid">${rejilla(prods)}</div>`;
}

/* --- 6.5 gestión de productos del vendedor --- */
function vistaGestion(){
  const u = yo();
  if(!u) return '';
  const prods = productosDe(u.id).sort((a,b) => b.creado - a.creado);
  return `<div class="view-head">
      <div><h1>Mis productos</h1><p class="lead-sm">Edita, elimina, marca como agotado o registra una venta.</p></div>
      <button class="btn" data-act="producto-formo">${ico('i-plus')} Nuevo producto</button>
    </div>
    ${prods.length ? prods.map(p => {
      const c = categoria(p.categoriaId);
      return `<div class="row">
        <div class="row-main">
          <span class="row-thumb" style="--cat:${c.color}">${p.foto ? `<img src="${p.foto}" alt="">` : c.icono}</span>
          <div>
            <p class="row-title">${esc(p.nombre)} ${p.estado==='agotado'?'<span class="pill pill--danger">Agotado</span>':'<span class="pill pill--ok">Disponible</span>'}</p>
            <p class="row-sub">${money(p.precio)} · ${esc(c.nombre)} · ${esc(p.ubicacion)} · stock ${p.cantidad} · ${p.ventas} ventas</p>
          </div>
        </div>
        <div class="actions">
          <button class="btn btn--ghost btn--sm" data-act="editar" data-id="${p.id}">${ico('i-pencil')} Editar</button>
          <button class="btn btn--ghost btn--sm" data-act="agotar" data-id="${p.id}">${p.estado==='agotado'?ico('i-check')+' Disponible':'Agotar'}</button>
          <button class="btn btn--sm" data-act="venta" data-id="${p.id}">＋1 venta</button>
          <button class="btn btn--quiet btn--sm" data-act="borrar" data-id="${p.id}" aria-label="Eliminar ${esc(p.nombre)}">${ico('i-trash')}</button>
        </div>
      </div>`;
    }).join('') : `<div class="empty">
        ${ico('i-inbox')}
        <h3>Todavía no publicas nada</h3>
        <p>Sube tu primer producto y empieza a vender a toda la comunidad.</p>
        <button class="btn" data-act="producto-formo">${ico('i-plus')} Publicar mi primer producto</button>
      </div>`}`;
}

/* --- 6.6 formulario de producto (alta y edición) --- */
function vistaProductoForm(){
  const u = yo();
  if(!u) return '';
  const p = state.param ? DB.productos.find(x => x.id === state.param) : null;
  if(p && !esDueno(p)) return '';
  const ed = !!p;
  const c = categoria(p ? p.categoriaId : 'c1');
  return `<div class="view-head">
      <div><h1>${ed?'Editar producto':'Nuevo producto'}</h1><p class="lead-sm">Los campos con * son obligatorios.</p></div>
      <button class="btn btn--ghost" data-act="ir" data-vista="${ed && u.rol==='vendedor' ? 'gestion':'listado'}">Cancelar</button>
    </div>
    <div class="panel panel--narrow">
      <form id="formProducto" class="form" novalidate>
        <input type="hidden" name="id" value="${p?p.id:''}">
        <div class="field">
          <label for="pNombre">Nombre del producto o servicio *</label>
          <input id="pNombre" name="nombre" maxlength="60" value="${p?esc(p.nombre):''}" placeholder="Ej. Hamburguesa casera">
          <span class="error"></span>
        </div>
        <div class="field">
          <label for="pDesc">Descripción corta *</label>
          <textarea id="pDesc" name="descripcion" rows="3" maxlength="180" placeholder="Máximo 180 caracteres">${p?esc(p.descripcion):''}</textarea>
          <span class="error"></span>
        </div>
        <div class="form-grid">
          <div class="field">
            <label for="pPrecio">Precio (MXN) *</label>
            <input id="pPrecio" name="precio" type="number" min="0.5" step="0.5" value="${p?p.precio:''}" placeholder="45">
            <span class="error"></span>
          </div>
          <div class="field">
            <label for="pCantidad">Cantidad disponible *</label>
            <input id="pCantidad" name="cantidad" type="number" min="1" value="${p?p.cantidad:''}" placeholder="10">
            <span class="error"></span>
          </div>
        </div>
        <div class="form-grid">
          <div class="field">
            <label for="pCat">Categoría *</label>
            <select id="pCat" name="categoriaId">
              ${DB.categorias.map(x => `<option value="${x.id}" ${p&&p.categoriaId===x.id?'selected':''}>${x.icono} ${esc(x.nombre)}</option>`).join('')}
            </select>
            <span class="error"></span>
          </div>
          <div class="field">
            <label for="pEstado">Estado</label>
            <select id="pEstado" name="estado">
              <option value="disponible" ${p&&p.estado==='disponible'?'selected':''}>Disponible</option>
              <option value="agotado" ${p&&p.estado==='agotado'?'selected':''}>Agotado</option>
            </select>
          </div>
        </div>
        <div class="form-grid">
          <div class="field">
            <label for="pUbi">Ubicación en el campus *</label>
            <input id="pUbi" name="ubicacion" list="ubicacionesList" value="${p?esc(p.ubicacion):''}" placeholder="Ej. Cafetería Central">
            <span class="error"></span>
          </div>
          <div class="field">
            <label for="pHorario">Horario de venta *</label>
            <input id="pHorario" name="horario" value="${p?esc(p.horario):''}" placeholder="Ej. Lun-Vie 8:00-14:00">
            <span class="error"></span>
          </div>
        </div>
        <datalist id="ubicacionesList">${[...new Set(DB.productos.map(x => x.ubicacion))].map(u2 => `<option value="${esc(u2)}">`).join('')}</datalist>
        <div class="field">
          <label for="pFoto">Foto del producto (opcional)</label>
          <input id="pFoto" name="foto" type="file" accept="image/*">
          <span class="hint">${p&&p.foto?'Ya tiene foto: sube otra para reemplazarla.':'La imagen se recorta automáticamente para ahorrar espacio.'}</span>
        </div>
        <div class="field">
          <label>Vista previa</label>
          <div class="media-preview" id="preview" style="--cat:${c.color}">
            ${p&&p.foto ? `<img src="${p.foto}" alt="">` : `<span class="emoji" aria-hidden="true">${c.icono}</span>`}
          </div>
        </div>
        <div><button class="btn" type="submit">${ed?'Guardar cambios':'Publicar producto'}</button></div>
      </form>
    </div>`;
}

/* --- 6.7 registro de estudiante --- */
function vistaRegistro(){
  return `<div class="view-head">
      <div><h1>Crear cuenta de estudiante</h1><p class="lead-sm">Sólo para miembros de la comunidad universitaria.</p></div>
    </div>
    <div class="panel panel--center">
      <form id="formRegistro" class="form" novalidate>
        <div class="field">
          <label for="rNombre">Nombre completo *</label>
          <input id="rNombre" name="nombre" maxlength="60" placeholder="Ej. Ana Torres">
          <span class="error"></span>
        </div>
        <div class="form-grid">
          <div class="field">
            <label for="rFac">Facultad *</label>
            <select id="rFac" name="facultadId">${DB.facultades.map(f => `<option value="${f.id}">${esc(f.nombre)}</option>`).join('')}</select>
          </div>
          <div class="field">
            <label for="rCarrera">Carrera *</label>
            <input id="rCarrera" name="carrera" maxlength="60" placeholder="Ej. Ingeniería de Sistemas">
            <span class="error"></span>
          </div>
        </div>
        <div class="form-grid">
          <div class="field">
            <label for="rSem">Semestre *</label>
            <input id="rSem" name="semestre" type="number" min="1" max="12" placeholder="5">
            <span class="error"></span>
          </div>
          <div class="field">
            <label for="rTipo">Tipo de contacto</label>
            <select id="rTipo" name="contactoTipo">
              <option value="whatsapp">WhatsApp</option>
              <option value="correo">Correo institucional</option>
            </select>
          </div>
        </div>
        <div class="field">
          <label for="rContacto">Contacto *</label>
          <input id="rContacto" name="contacto" placeholder="5512345678 o nombre@uni.edu">
          <span class="error"></span>
        </div>
        <div class="field">
          <label for="rFoto">Foto (opcional)</label>
          <input id="rFoto" name="foto" type="file" accept="image/*">
        </div>
        <div><button class="btn" type="submit">Crear cuenta</button></div>
        <p class="hint">¿Ya tienes cuenta? <a href="#" data-act="entrar">Inicia sesión</a></p>
      </form>
    </div>`;
}

/* --- 6.8 panel de administración --- */
function vistaAdmin(){
  if(!esAdmin()) return '';
  const tabs = [
    ['stats','Estadísticas','i-chart'],
    ['pubs','Publicaciones','i-box'],
    ['rep','Reportes','i-flag'],
    ['fac','Facultades','i-cap'],
    ['cat','Categorías','i-tag']
  ];
  return `<div class="view-head">
      <div><h1>Panel de administración</h1><p class="lead-sm">Catálogo, publicaciones y reportes de toda la comunidad.</p></div>
    </div>
    <div class="tabs" role="tablist">
      ${tabs.map(t => `<button role="tab" aria-selected="${state.adminTab===t[0]}" class="${state.adminTab===t[0]?'activo':''}" data-act="admin-tab" data-tab="${t[0]}">${ico(t[2])} ${t[1]}</button>`).join('')}
    </div>
    ${ADMIN[state.adminTab]()}`;
}

const ADMIN = {
  stats(){
    const vendedores = DB.estudiantes.filter(u => u.rol !== 'admin');
    const porFac = DB.facultades.map(f => {
      const prods = DB.productos.filter(p => { const v = estudiante(p.estudianteId); return v && v.facultadId === f.id; });
      return {f, n:prods.length, v:vendedores.filter(u => u.facultadId === f.id).length};
    }).sort((a,b) => b.n - a.n);
    const maxFac = Math.max(1, ...porFac.map(x => x.n));
    const porCat = DB.categorias.map(c => {
      const prods = DB.productos.filter(p => p.categoriaId === c.id);
      return {c, n:prods.length, ventas:prods.reduce((a,p) => a + p.ventas, 0)};
    }).sort((a,b) => b.n - a.n);
    const maxCat = Math.max(1, ...porCat.map(x => x.n));
    const catTop = [...porCat].sort((a,b) => b.ventas - a.ventas)[0];
    const facTop = [...porFac].sort((a,b) => (b.n*2 + b.v) - (a.n*2 + a.v))[0];
    const agotados = DB.productos.filter(p => p.estado === 'agotado').length;

    return `<div class="kpis">
        <div class="kpi"><p class="kpi-num">${vendedores.length}</p><p class="kpi-label">Total de vendedores</p></div>
        <div class="kpi"><p class="kpi-num">${DB.productos.length}</p><p class="kpi-label">Total de productos</p></div>
        <div class="kpi"><p class="kpi-num is-text">${catTop ? esc(catTop.c.icono+' '+catTop.c.nombre) : '—'}</p><p class="kpi-label">Categoría más vendida (${catTop?catTop.ventas:0} ventas)</p></div>
        <div class="kpi"><p class="kpi-num is-text">${facTop ? esc(facTop.f.nombre) : '—'}</p><p class="kpi-label">Facultad más activa (${facTop?facTop.n:0} productos)</p></div>
      </div>

      <div class="panel">
        <div class="bars">
          <h3>Productos por facultad</h3>
          ${porFac.map(x => `<div class="bar"><span class="bar-label">${esc(x.f.nombre)}</span><span class="track"><i class="fill" style="width:${Math.round(x.n/maxFac*100)}%"></i></span><span class="num">${x.n}</span></div>`).join('')}
          <hr class="divider">
          <h3>Productos por categoría</h3>
          ${porCat.map(x => `<div class="bar"><span class="bar-label">${x.c.icono} ${esc(x.c.nombre)}</span><span class="track"><i class="fill" style="width:${Math.round(x.n/maxCat*100)}%"></i></span><span class="num">${x.n}</span></div>`).join('')}
        </div>
        <p class="hint" style="margin-top:16px">Productos agotados: ${agotados} · Reportes abiertos: ${DB.reportes.length}</p>
      </div>`;
  },

  pubs(){
    const arr = [...DB.productos].sort((a,b) => b.creado - a.creado);
    if(!arr.length) return `<div class="empty">${ico('i-inbox')}<h3>No hay publicaciones</h3></div>`;
    return arr.map(p => {
      const v = estudiante(p.estudianteId) || {nombre:'—'};
      const c = categoria(p.categoriaId);
      return `<div class="row">
        <div class="row-main">
          <span class="row-thumb" style="--cat:${c.color}">${p.foto ? `<img src="${p.foto}" alt="">` : c.icono}</span>
          <div>
            <p class="row-title">${esc(p.nombre)} · ${money(p.precio)}</p>
            <p class="row-sub">${esc(v.nombre)} · ${esc(p.ubicacion)} · ${p.estado==='agotado'?'Agotado':'Disponible'} · ${p.ventas} ventas</p>
          </div>
        </div>
        <div class="actions">
          <button class="btn btn--ghost btn--sm" data-act="producto" data-id="${p.id}">Ver</button>
          <button class="btn btn--danger btn--sm" data-act="borrar" data-id="${p.id}">${ico('i-trash')} Eliminar</button>
        </div>
      </div>`;
    }).join('');
  },

  rep(){
    if(!DB.reportes.length) return `<div class="empty">${ico('i-flag')}<h3>No hay reportes pendientes</h3><p>Las publicaciones reportadas aparecerán aquí.</p></div>`;
    return DB.reportes.map(r => {
      const p = DB.productos.find(x => x.id === r.productoId);
      if(!p) return `<div class="row">
          <div><p class="row-title">Reporte sin publicación</p><p class="row-sub">${esc(r.motivo)}</p></div>
          <button class="btn btn--ghost btn--sm" data-act="descartar-rep" data-id="${r.id}">Descartar</button>
        </div>`;
      const v = estudiante(p.estudianteId) || {nombre:'—'};
      return `<div class="row">
        <div>
          <p class="row-title">${esc(p.nombre)} <span class="muted">de ${esc(v.nombre)}</span></p>
          <p class="row-sub">Motivo: ${esc(r.motivo)} · ${new Date(r.fecha).toLocaleString('es-MX')}</p>
        </div>
        <div class="actions">
          <button class="btn btn--danger btn--sm" data-act="borrar" data-id="${p.id}">${ico('i-trash')} Eliminar publicación</button>
          <button class="btn btn--ghost btn--sm" data-act="descartar-rep" data-id="${r.id}">Descartar</button>
        </div>
      </div>`;
    }).join('');
  },

  fac(){
    return `<div class="panel">
        <form id="formFacultad" class="form" style="grid-template-columns:1fr auto; align-items:end" novalidate>
          <div class="field">
            <label for="facNombre">Nueva facultad</label>
            <input id="facNombre" name="nombre" maxlength="60" placeholder="Ej. Ciencias de la Salud">
            <span class="error"></span>
          </div>
          <button class="btn" type="submit">Agregar</button>
        </form>
      </div>
      <div style="margin-top:20px">
        ${DB.facultades.map(f => {
          const n = DB.estudiantes.filter(u => u.facultadId === f.id).length;
          return `<div class="row">
            <div><p class="row-title">${esc(f.nombre)}</p><p class="row-sub">${n} ${n===1?'estudiante asociado':'estudiantes asociados'}</p></div>
            <button class="btn btn--quiet btn--sm" data-act="borrar-fac" data-id="${f.id}">${ico('i-trash')} Eliminar</button>
          </div>`;
        }).join('')}
      </div>`;
  },

  cat(){
    return `<div class="panel">
        <form id="formCategoria" class="form" style="grid-template-columns:1fr 110px auto; align-items:end" novalidate>
          <div class="field">
            <label for="catNombre">Nueva categoría</label>
            <input id="catNombre" name="nombre" maxlength="40" placeholder="Ej. Deportes">
            <span class="error"></span>
          </div>
          <div class="field">
            <label for="catIcono">Ícono (emoji)</label>
            <input id="catIcono" name="icono" maxlength="4" value="📦">
          </div>
          <button class="btn" type="submit">Agregar</button>
        </form>
      </div>
      <div style="margin-top:20px">
        ${DB.categorias.map(c => {
          const n = DB.productos.filter(p => p.categoriaId === c.id).length;
          return `<div class="row">
            <div class="row-main">
              <span class="cat-badge" style="--cat:${c.color}">${c.icono} ${esc(c.nombre)}</span>
              <span class="row-sub">${n} ${n===1?'producto':'productos'}</span>
            </div>
            <button class="btn btn--quiet btn--sm" data-act="borrar-cat" data-id="${c.id}">${ico('i-trash')} Eliminar</button>
          </div>`;
        }).join('')}
      </div>`;
  }
};

const VISTAS = {
  facultades: vistaFacultades,
  facultad: vistaFacultad,
  vendedor: vistaVendedor,
  gestion: vistaGestion,
  'producto-formo': vistaProductoForm,
  registro: vistaRegistro,
  admin: vistaAdmin
};

/* ==========================================================================
   7. MODALES, ACCIONES Y EVENTOS
   ========================================================================== */
function abrirModal(html, clase){
  const m = $('#modalCuerpo');
  m.className = 'modal' + (clase ? ' ' + clase : '');
  m.innerHTML = `<button type="button" class="icon-btn modal-close" data-act="cerrar" aria-label="Cerrar">${ico('i-x')}</button>` + html;
  $('#modal').hidden = false;
  m.focus();
}
function cerrarModal(){
  const m = $('#modal');
  if(m.hidden) return;
  m.hidden = true;
  $('#modalCuerpo').innerHTML = '';
}

function detalleModal(id){
  const p = DB.productos.find(x => x.id === id);
  if(!p) return;
  const v = estudiante(p.estudianteId) || {nombre:'—', id:''};
  const f = facultadDeUsuario(v);
  const c = categoria(p.categoriaId);
  const dueno = esDueno(p);
  const agotado = p.estado === 'agotado';

  abrirModal(`<div class="detail">
      <div class="detail-media${agotado?' is-sold':''}" style="--cat:${c.color}">
        ${p.foto ? `<img src="${p.foto}" alt="${esc(p.nombre)}">` : `<span class="emoji" aria-hidden="true">${c.icono}</span>`}
        ${agotado ? '<span class="badge badge--danger">Agotado</span>' : ''}
      </div>
      <div class="detail-info">
        <span class="cat-badge" style="--cat:${c.color};justify-self:start">${c.icono} ${esc(c.nombre)}</span>
        <h2>${esc(p.nombre)}</h2>
        <p class="price price--lg">${money(p.precio)}</p>
        <p class="hint">${p.cantidad} disponibles · ${p.ventas} ventas</p>
        <p class="detail-desc">${esc(p.descripcion)}</p>
        <dl class="facts">
          <div><dt>${ico('i-pin')} Ubicación</dt><dd>${esc(p.ubicacion)}</dd></div>
          <div><dt>${ico('i-clock')} Horario</dt><dd>${esc(p.horario)}</dd></div>
          <div><dt>${ico('i-user')} Vendedor</dt><dd>${esc(v.nombre)} · ${esc(f.nombre)}${v.carrera ? ' · ' + esc(v.carrera) : ''}</dd></div>
        </dl>
        <div class="actions" style="margin-top:6px">
          ${contactoBoton(v, '')}
          <button class="btn btn--ghost btn--sm" data-act="vendedor" data-id="${v.id}">Ver perfil</button>
          ${f.id ? `<button class="btn btn--ghost btn--sm" data-act="facultad" data-id="${f.id}">Ver facultad</button>` : ''}
          ${dueno ? `
            <button class="btn btn--ghost btn--sm" data-act="editar" data-id="${p.id}">${ico('i-pencil')} Editar</button>
            <button class="btn btn--ghost btn--sm" data-act="agotar" data-id="${p.id}">${agotado?'Disponible':'Agotar'}</button>
            <button class="btn btn--quiet btn--sm" data-act="borrar" data-id="${p.id}">${ico('i-trash')} Eliminar</button>`
          : `<button class="btn btn--quiet btn--sm" data-act="reportar" data-id="${p.id}">${ico('i-flag')} Reportar</button>`}
        </div>
      </div>
    </div>`, 'modal--detalle');
}

function entrarModal(){
  abrirModal(`<h2>Iniciar sesión</h2>
    <form id="formLogin" class="form" novalidate style="margin-top:16px">
      <div class="field">
        <label for="lUsuario">Usuario (correo institucional o «admin»)</label>
        <input id="lUsuario" name="usuario" autocomplete="username" placeholder="admin">
        <span class="error"></span>
      </div>
      <div class="field">
        <label for="lClave">Contraseña</label>
        <input id="lClave" name="clave" type="password" autocomplete="current-password" placeholder="••••••">
        <span class="error"></span>
      </div>
      <button class="btn" type="submit">Entrar</button>
    </form>
    <hr class="divider">
    <p class="hint"><b>Acceso de administrador de prueba:</b> usuario <code>admin</code> · contraseña <code>admin123</code></p>
    <p class="hint" style="margin-top:14px">Cuentas de estudiante demo (sin contraseña):</p>
    <div class="field" style="margin-top:6px">
      <select id="entrarRapido" aria-label="Cuenta demo">
        ${DB.estudiantes.filter(u => u.rol !== 'admin').map(u => `<option value="${u.id}">${esc(u.nombre)} · ${esc(facultadDeUsuario(u).nombre)}</option>`).join('')}
      </select>
    </div>
    <button class="btn btn--ghost btn--block" style="margin-top:10px" data-act="entrar-rapido">Entrar con esa cuenta demo</button>
    <p class="hint" style="text-align:center;margin-top:14px">¿No tienes cuenta? <a href="#" data-act="registro">Regístrate</a></p>`, 'modal--sm');
}

function reportarModal(id){
  const p = DB.productos.find(x => x.id === id);
  if(!p) return;
  abrirModal(`<h2>Reportar publicación</h2>
    <p class="hint" style="margin-top:8px">Vas a reportar <b>${esc(p.nombre)}</b>. El equipo revisará tu motivo.</p>
    <form id="formReporte" class="form" novalidate style="margin-top:16px">
      <input type="hidden" name="productoId" value="${p.id}">
      <div class="field">
        <label for="repMotivo">Motivo *</label>
        <textarea id="repMotivo" name="motivo" rows="4" maxlength="200" placeholder="¿Por qué esta publicación es inapropiada o está prohibida?"></textarea>
        <span class="error"></span>
      </div>
      <button class="btn btn--danger" type="submit">${ico('i-flag')} Enviar reporte</button>
    </form>`, 'modal--sm');
}

const ACCIONES = {
  ir: el => ir(el.dataset.vista),
  menu: () => {
    const nav = $('#mainNav');
    const abierto = nav.classList.toggle('abierto');
    $('#navToggle').setAttribute('aria-expanded', String(abierto));
  },
  cerrar: () => cerrarModal(),

  producto: el => detalleModal(el.dataset.id),
  vendedor: el => ir('vendedor', el.dataset.id),
  facultad: el => el.dataset.id ? ir('facultad', el.dataset.id) : ir('listado'),

  limpiar: () => {
    state.filtros = Object.assign({}, FILTROS_VACIOS);
    sincronizarFiltros();
    renderListado();
  },
  'chip-cat': el => {
    state.filtros.cat = el.dataset.id;
    renderListado();
  },

  registro: () => ir('registro'),
  entrar: () => entrarModal(),
  salir: () => {
    guardarSesion(null);
    toast('Sesión cerrada');
    ir('listado');
  },
  'entrar-rapido': () => {
    const id = $('#entrarRapido').value;
    if(!id) return;
    guardarSesion(id);
    toast('Hola, ' + estudiante(id).nombre, 'ok');
    ir('listado');
  },

  'producto-formo': () => {
    if(!yo()) return entrarModal();
    ir('producto-formo', null);
  },
  editar: el => {
    if(!yo()) return entrarModal();
    ir('producto-formo', el.dataset.id);
  },
  agotar: el => {
    const p = DB.productos.find(x => x.id === el.dataset.id);
    if(!p || !esDueno(p)) return;
    p.estado = p.estado === 'agotado' ? 'disponible' : 'agotado';
    save();
    cerrarModal();
    render();
    toast(p.estado === 'agotado' ? 'Marcado como agotado' : 'Marcado como disponible', 'ok');
  },
  venta: el => {
    const p = DB.productos.find(x => x.id === el.dataset.id);
    if(!p || !esDueno(p)) return;
    p.ventas++;
    if(p.cantidad > 0) p.cantidad--;
    if(p.cantidad === 0) p.estado = 'agotado';
    save();
    render();
    toast('Venta registrada', 'ok');
  },
  borrar: el => {
    const p = DB.productos.find(x => x.id === el.dataset.id);
    if(!p) return;
    if(!esDueno(p)) return toast('No tienes permiso para eliminar esa publicación', 'error');
    if(!confirm('¿Eliminar «' + p.nombre + '»?')) return;
    DB.productos = DB.productos.filter(x => x.id !== p.id);
    DB.reportes = DB.reportes.filter(r => r.productoId !== p.id);
    save();
    cerrarModal();
    render();
    toast('Publicación eliminada', 'ok');
  },
  reportar: el => reportarModal(el.dataset.id),

  'admin-tab': el => { state.adminTab = el.dataset.tab; render(); },
  'descartar-rep': el => {
    DB.reportes = DB.reportes.filter(r => r.id !== el.dataset.id);
    save(); render(); toast('Reporte descartado', 'ok');
  },
  'borrar-fac': el => {
    if(DB.estudiantes.some(u => u.facultadId === el.dataset.id))
      return toast('No se puede eliminar: hay estudiantes en esa facultad', 'error');
    if(!confirm('¿Eliminar esta facultad?')) return;
    DB.facultades = DB.facultades.filter(f => f.id !== el.dataset.id);
    save(); render(); toast('Facultad eliminada', 'ok');
  },
  'borrar-cat': el => {
    if(DB.productos.some(p => p.categoriaId === el.dataset.id))
      return toast('No se puede eliminar: hay productos en esa categoría', 'error');
    if(!confirm('¿Eliminar esta categoría?')) return;
    DB.categorias = DB.categorias.filter(c => c.id !== el.dataset.id);
    save(); render(); toast('Categoría eliminada', 'ok');
  }
};

/* clics: un solo listener con delegación por data-act */
document.addEventListener('click', e => {
  const el = e.target.closest('[data-act]');
  if(!el) return;
  const fn = ACCIONES[el.dataset.act];
  if(!fn) return;
  if(el.tagName === 'A') e.preventDefault();
  fn(el);
});

/* teclado: activar tarjetas con Enter/Espacio */
document.addEventListener('keydown', e => {
  if(e.key === 'Escape'){ cerrarModal(); return; }
  if(e.key !== 'Enter' && e.key !== ' ') return;
  const el = e.target;
  if(!el.closest || !el.closest('[data-act]')) return;
  if(['BUTTON','A','INPUT','SELECT','TEXTAREA'].includes(el.tagName)) return;
  if(el.tagName === 'ARTICLE' || el.classList.contains('card')){ e.preventDefault(); el.click(); }
});

/* clic fuera del modal y foco */
$('#modal').addEventListener('click', e => { if(e.target.id === 'modal') cerrarModal(); });

/* filtros en vivo (sin perder el foco del input) */
const MAPA_FILTROS = {fq:'q', ffac:'fac', fcarr:'carr', fubi:'ubi', fmin:'min', fmax:'max', forden:'orden'};
function aplicarFiltro(el){
  const key = MAPA_FILTROS[el.id];
  if(!key) return;
  state.filtros[key] = el.value;
  if(key === 'fac'){
    state.filtros.carr = '';
    $('#fcarr').innerHTML = opcionesCarreras(el.value, '');
  }
  renderGrid();
}
document.addEventListener('input', e => { if(MAPA_FILTROS[e.target.id]) aplicarFiltro(e.target); });
document.addEventListener('change', e => { if(MAPA_FILTROS[e.target.id]) aplicarFiltro(e.target); });

/* vista previa de foto al elegir un archivo */
document.addEventListener('change', e => {
  if(e.target.type !== 'file' || !e.target.files[0]) return;
  fotoArchivo(e.target.files[0], url => {
    const pv = $('#preview');
    if(pv) pv.innerHTML = `<img src="${url}" alt="">`;
    e.target.dataset.url = url;
  });
});

/* ==========================================================================
   8. FORMULARIOS — validación antes de guardar
   ========================================================================== */
document.addEventListener('submit', e => {
  const form = e.target;
  e.preventDefault();
  limpiarErrores(form);
  const d = Object.fromEntries(new FormData(form).entries());
  let ok = true;
  const req = (name, msg) => {
    const el = form.querySelector('[name="' + name + '"]');
    const vacio = !String(d[name] || '').trim();
    if(vacio) marcarError(el, msg || 'Este campo es obligatorio');
    return !vacio;
  };

  /* 8.1 login */
  if(form.id === 'formLogin'){
    const u = String(d.usuario || '').trim().toLowerCase();
    const c = String(d.clave || '');
    if(!u){ marcarError(form.usuario, 'Escribe tu usuario'); ok = false; }
    if(!c){ marcarError(form.clave, 'Escribe tu contraseña'); ok = false; }
    if(!ok) return;
    if(u === 'admin' && c === 'admin123'){
      guardarSesion('u0');
      toast('Sesión de administrador iniciada', 'ok');
      ir('admin');
      return;
    }
    if(u === 'admin') return marcarError(form.clave, 'Contraseña incorrecta (prueba admin123)');
    const est = DB.estudiantes.find(x => x.contacto.toLowerCase() === u && x.rol !== 'admin');
    if(est){
      guardarSesion(est.id);
      toast('Hola, ' + est.nombre, 'ok');
      ir('listado');
      return;
    }
    return marcarError(form.usuario, 'Usuario no encontrado. Usa admin/admin123 o una cuenta demo.');
  }

  /* 8.2 registro de estudiante */
  if(form.id === 'formRegistro'){
    ok = req('nombre', 'Escribe tu nombre completo') && ok;
    ok = req('facultadId') && ok;
    ok = req('carrera', 'Escribe tu carrera') && ok;
    const sem = parseInt(d.semestre, 10);
    if(!d.semestre || isNaN(sem) || sem < 1 || sem > 12){ marcarError(form.semestre, 'Indica un semestre entre 1 y 12'); ok = false; }
    if(!req('contacto')) ok = false;
    else if(!validoContacto(d.contactoTipo, d.contacto)){
      marcarError(form.contacto, d.contactoTipo === 'whatsapp'
        ? 'Formato de WhatsApp inválido (ej. 5512345678)'
        : 'Formato de correo inválido (ej. nombre@uni.edu)');
      ok = false;
    }
    if(!ok) return toast('Revisa los campos marcados', 'error');

    const nuevo = {
      id: nuevoId('u'),
      nombre: d.nombre.trim(),
      facultadId: d.facultadId,
      carrera: d.carrera.trim(),
      semestre: sem,
      contactoTipo: d.contactoTipo,
      contacto: d.contacto.trim(),
      foto: form.foto.files[0] ? (form.foto.dataset.url || '') : '',
      rol: 'vendedor'
    };
    DB.estudiantes.push(nuevo);
    save();
    guardarSesion(nuevo.id);
    toast('Cuenta creada. ¡Bienvenido/a, ' + nuevo.nombre + '!', 'ok');
    ir('listado');
    return;
  }

  /* 8.3 producto (alta y edición) */
  if(form.id === 'formProducto'){
    ok = req('nombre', 'Ponle un nombre') && ok;
    ok = req('descripcion', 'Escribe una descripción corta') && ok;
    if(!soloNum(d.precio)){ marcarError(form.precio, 'Debe ser un número positivo'); ok = false; }
    if(!d.cantidad || parseInt(d.cantidad, 10) < 1){ marcarError(form.cantidad, 'Debe ser al menos 1'); ok = false; }
    ok = req('categoriaId') && ok;
    ok = req('ubicacion', 'Indica dónde lo vendes') && ok;
    ok = req('horario', 'Indica tu horario') && ok;
    if(!ok) return toast('Revisa los campos marcados', 'error');

    const url = form.foto.files[0] ? form.foto.dataset.url : null;
    const existente = d.id ? DB.productos.find(p => p.id === d.id) : null;
    const datos = {
      nombre: d.nombre.trim(),
      descripcion: d.descripcion.trim(),
      precio: parseFloat(d.precio),
      categoriaId: d.categoriaId,
      cantidad: parseInt(d.cantidad, 10),
      ubicacion: d.ubicacion.trim(),
      horario: d.horario.trim(),
      estado: d.estado || 'disponible'
    };
    if(existente){
      Object.assign(existente, datos);
      if(url) existente.foto = url;
      save();
      toast('Producto actualizado', 'ok');
      ir('gestion');
      return;
    }
    DB.productos.push(Object.assign({
      id: nuevoId('p'),
      estudianteId: yo().id,
      foto: url || '',
      ventas: 0,
      creado: Date.now()
    }, datos));
    save();
    toast('¡Producto publicado!', 'ok');
    ir('gestion');
    return;
  }

  /* 8.4 reporte */
  if(form.id === 'formReporte'){
    ok = req('motivo', 'Cuéntanos el motivo') && ok;
    if(String(d.motivo || '').trim().length < 10){ marcarError(form.motivo, 'Cuéntanos un poco más (mínimo 10 caracteres)'); ok = false; }
    if(!ok) return;
    DB.reportes.push({id: nuevoId('r'), productoId: d.productoId, motivo: d.motivo.trim(), fecha: Date.now()});
    save();
    cerrarModal();
    toast('Reporte enviado. Gracias por avisar.', 'ok');
    return;
  }

  /* 8.5 administrador: catálogos */
  if(form.id === 'formFacultad'){
    if(!req('nombre', 'Escribe el nombre')) return;
    const nombre = d.nombre.trim();
    if(DB.facultades.some(f => f.nombre.toLowerCase() === nombre.toLowerCase())) return toast('Esa facultad ya existe', 'error');
    DB.facultades.push({id: nuevoId('f'), nombre});
    save(); render(); toast('Facultad agregada', 'ok');
    return;
  }
  if(form.id === 'formCategoria'){
    if(!req('nombre', 'Escribe el nombre')) return;
    const nombre = d.nombre.trim();
    if(DB.categorias.some(c => c.nombre.toLowerCase() === nombre.toLowerCase())) return toast('Esa categoría ya existe', 'error');
    const colores = ['#d97706','#db2777','#0891b2','#7c3aed','#059669','#2563eb','#475569','#92400e'];
    DB.categorias.push({
      id: nuevoId('k'),
      nombre,
      icono: (d.icono || '📦').trim().replace(/[<>&"']/g, '') || '📦',
      color: colores[DB.categorias.length % colores.length]
    });
    save(); render(); toast('Categoría agregada', 'ok');
    return;
  }
});

/* ==========================================================================
   9. ARRANQUE
   ========================================================================== */
DB = load();
render();
