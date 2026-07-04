/* ==========================================================
   MI AGENDA by Rodri — lógica principal
   ========================================================== */

const STORAGE_KEY = 'miAgenda_data_v1';

const CATEGORIES = {
  medico:   { label:'Medico',   class:'medico',   badge:'badge-medico',   icon: icon('stethoscope') },
  viaje:    { label:'Viaje',    class:'viaje',     badge:'badge-viaje',    icon: icon('plane') },
  trabajo:  { label:'Trabajo',  class:'trabajo',   badge:'badge-trabajo',  icon: icon('briefcase') },
  personal: { label:'Personal', class:'personal',  badge:'badge-personal', icon: icon('star') },
  otro:     { label:'Otro',     class:'otro',      badge:'badge-otro',     icon: icon('dots') },
};

const AVISAR_CITA = [
  { value:'1h',  label:'1 hora' },
  { value:'12h', label:'12 horas' },
  { value:'1d',  label:'1 dia' },
  { value:'2d',  label:'2 dias' },
  { value:'3d',  label:'3 dias' },
];

const AVISAR_CUMPLE = [
  { value:'1d', label:'1 dia' },
  { value:'2d', label:'2 dias' },
  { value:'1s', label:'1 semana' },
];

/* ---------- Estado ---------- */
let state = loadState();
let currentTab = 'categorias';
let currentCategoryFilter = 'todas';
let previousTab = 'categorias'; // pantalla a la que se vuelve tras usar Configurac.

function loadState(){
  try{
    const raw = localStorage.getItem(STORAGE_KEY);
    if(raw) return JSON.parse(raw);
  }catch(e){ console.error('Error leyendo almacenamiento', e); }
  return { citas: [], cumples: [], bgColor: '#05070c', cardColor: '#1c2634', lastCheck: null };
}

function saveState(){
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function uid(){
  return Date.now().toString(36) + Math.random().toString(36).slice(2,8);
}

/* ---------- Iconos SVG inline ---------- */
function icon(name){
  const paths = {
    stethoscope: '<path d="M6 3v6a4 4 0 0 0 8 0V3M6 5H4M14 5h2M18 12v2a6 6 0 0 1-12 0v-2"/><circle cx="19" cy="12" r="2"/>',
    plane: '<path d="M3 12l7-2 8-8-2 8 8 2-8 2-2 8-2-8-7-2z"/>',
    briefcase: '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M3 12h18"/>',
    star: '<path d="M12 2l3 6.5 7 .9-5 5 1.3 7-6.3-3.4-6.3 3.4 1.3-7-5-5 7-.9z"/>',
    dots: '<circle cx="5" cy="12" r="1.8"/><circle cx="12" cy="12" r="1.8"/><circle cx="19" cy="12" r="1.8"/>',
    cake: '<path d="M4 21v-8a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v8M4 21h16M8 11V7m8 4V7M12 11V4m0 0c-1 0-1.5-.7-1.5-1.5S11 1 12 1s1.5.7 1.5 1.5S13 4 12 4z"/><path d="M4 16c1.5 1 2.5-1 4 0s2.5 1 4 0 2.5-1 4 0 2.5 1 4 0"/>',
    calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
    note: '<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 8h8M8 12h8M8 16h5"/>',
    bell: '<path d="M6 8a6 6 0 0 1 12 0c0 5 2 6 2 6H4s2-1 2-6z"/><path d="M10 20a2 2 0 0 0 4 0"/>',
    check: '<circle cx="12" cy="12" r="9"/><path d="M8 12l2.5 2.5L16 9"/>',
    edit: '<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>',
    trash: '<path d="M3 6h18M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2m-1 0v14a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2V6h10z"/>',
    restore: '<path d="M3 12a9 9 0 1 0 3-6.7"/><path d="M3 4v5h5"/>',
    save: '<path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/><path d="M17 21v-8H7v8M7 3v5h8"/>',
    plusCal: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4M12 14v4M10 16h4"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 8h.01M11 12h1v5h1"/>',
    download: '<path d="M12 3v12m0 0l-4-4m4 4l4-4"/><path d="M4 19h16"/>',
    upload: '<path d="M12 21V9m0 0l-4 4m4-4l4 4"/><path d="M4 19h16"/>',
    palette: '<circle cx="12" cy="12" r="9"/><circle cx="8.5" cy="10.5" r="1.2"/><circle cx="12" cy="8" r="1.2"/><circle cx="15.5" cy="10.5" r="1.2"/><circle cx="9" cy="15" r="1.2"/><path d="M12 3a9 9 0 0 0 0 18c1.2 0 1.5-.7 1.5-1.5s-.5-1-.5-1.8c0-.7.6-1.2 1.3-1.2H16a4 4 0 0 0 4-4A9 9 0 0 0 12 3z"/>',
  };
  return `<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${paths[name]||''}</svg>`;
}

/* ---------- Utilidades de fecha ---------- */
const DIAS = ['domingo','lunes','martes','miercoles','jueves','viernes','sabado'];
const MESES = ['ene','feb','mar','abr','may','jun','jul','ago','sep','oct','nov','dic'];
const MESES_LARGO = ['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'];

function todayISO(){
  const d = new Date();
  return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
}

function formatDateLong(dateObj){
  return `${DIAS[dateObj.getDay()]}, ${dateObj.getDate()} de ${MESES_LARGO[dateObj.getMonth()]} de ${dateObj.getFullYear()}`;
}

function formatCardDate(iso, hora){
  const [y,m,d] = iso.split('-').map(Number);
  const dateObj = new Date(y, m-1, d);
  let str = `${dateObj.getDate()} ${MESES[dateObj.getMonth()]} ${dateObj.getFullYear()}`;
  if(hora) str += ` - ${hora}`;
  return str;
}

function daysUntil(iso){
  const now = new Date();
  const [y,m,d] = iso.split('-').map(Number);
  const todayMid = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const targetMid = new Date(y, m-1, d);
  return Math.round((targetMid - todayMid) / (1000*60*60*24));
}

function statusDotClass(iso, hora){
  const days = daysUntil(iso);
  if(days <= 0) return 'dot-red';
  if(days <= 7) return 'dot-orange';
  return 'dot-green';
}

/* Año del próximo cumpleaños (este año si aún no ha pasado, si no el siguiente) */
function nextBirthdayYear(dia, mes){
  const now = new Date();
  const todayMid = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const target = new Date(now.getFullYear(), mes-1, dia);
  return target < todayMid ? now.getFullYear() + 1 : now.getFullYear();
}

/* Próximo cumpleaños (día/mes) en días desde hoy, comparando fechas naturales */
function daysUntilBirthday(dia, mes){
  const now = new Date();
  const year = nextBirthdayYear(dia, mes);
  const todayMid = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const targetMid = new Date(year, mes-1, dia);
  return Math.round((targetMid - todayMid) / (1000*60*60*24));
}

/* Edad que cumplirá en el próximo cumpleaños (null si no hay año de nacimiento) */
function edadProximoCumple(dia, mes, nacimiento){
  if(!nacimiento) return null;
  return nextBirthdayYear(dia, mes) - nacimiento;
}

function birthdayCountdownLabel(dia, mes){
  const days = daysUntilBirthday(dia, mes);
  if(days === 0) return { text:'hoy', cls:'badge-today' };
  if(days === 1) return { text:'mañana', cls:'badge-count' };
  return { text:`en ${days} dias`, cls:'badge-count' };
}

/* ==========================================================
   RENDER
   ========================================================== */

function render(){
  applyTheme();
  document.getElementById('todayLabel').textContent = formatDateLong(new Date());

  document.querySelectorAll('.tab').forEach(t => t.classList.toggle('active', t.dataset.tab === currentTab));

  const content = document.getElementById('content');
  if(currentTab === 'categorias') content.innerHTML = renderCitasView(false);
  else if(currentTab === 'realizadas') content.innerHTML = renderCitasView(true);
  else if(currentTab === 'cumpleanos') content.innerHTML = renderCumplesView();
  else if(currentTab === 'configuracion') content.innerHTML = renderConfigView();

  attachDynamicListeners();
}

/* Aclara/oscurece un color hex un porcentaje dado (para derivar tonos secundarios de tarjeta) */
function shadeColor(hex, percent){
  try{
    let c = hex.replace('#','');
    if(c.length === 3) c = c.split('').map(ch => ch+ch).join('');
    const num = parseInt(c, 16);
    let r = (num >> 16) + Math.round(255*percent);
    let g = ((num >> 8) & 0x00FF) + Math.round(255*percent);
    let b = (num & 0x0000FF) + Math.round(255*percent);
    r = Math.max(0, Math.min(255, r));
    g = Math.max(0, Math.min(255, g));
    b = Math.max(0, Math.min(255, b));
    return '#' + (0x1000000 + r*0x10000 + g*0x100 + b).toString(16).slice(1);
  }catch(e){ return hex; }
}

function applyTheme(){
  document.body.style.background = state.bgColor || '#05070c';
  const cardColor = state.cardColor || '#1c2634';
  document.documentElement.style.setProperty('--card', cardColor);
  document.documentElement.style.setProperty('--card-2', shadeColor(cardColor, 0.08));
}

function renderCitasView(done){
  let list = state.citas.filter(c => !!c.realizada === done);
  if(!done && currentCategoryFilter !== 'todas'){
    list = list.filter(c => c.categoria === currentCategoryFilter);
  }
  list.sort((a,b) => (a.fecha+((a.hora)||'00:00')).localeCompare(b.fecha+((b.hora)||'00:00')));

  if(done){
    if(list.length === 0){
      return `<div class="empty-state">${icon('check')}<p>Aún no hay citas realizadas.</p></div>`;
    }
    const cards = list.map(c => citaCardHTML(c, true)).join('');
    return `
      <div class="banner">
        ${icon('check')}
        <div><strong>${list.length}</strong> cita${list.length!==1?'s':''} realizada${list.length!==1?'s':''} — Puedes restaurar cualquiera si fue por error</div>
      </div>
      <div class="card-grid">${cards}</div>
    `;
  }

  if(list.length === 0){
    const msg = currentCategoryFilter === 'todas'
      ? 'No tienes citas todavía. Pulsa "+ Nueva cita" para crear la primera.'
      : 'No hay citas en esta categoria.';
    return `<div class="empty-state">${icon('calendar')}<p>${msg}</p></div>`;
  }
  return `<div class="card-grid">${list.map(c => citaCardHTML(c, false)).join('')}</div>`;
}

function citaCardHTML(c, done){
  const cat = CATEGORIES[c.categoria] || CATEGORIES.otro;
  const avisar = AVISAR_CITA.find(a => a.value === c.avisarAntes);
  return `
  <div class="card" data-id="${c.id}">
    <div class="card-top">
      <div class="card-icon ic-${cat.class}">${cat.icon}</div>
      <div class="card-body">
        <div class="card-title ${done?'done':''}">${escapeHTML(c.titulo)}</div>
        <div class="card-meta">${icon('calendar')} ${formatCardDate(c.fecha, c.hora)} ${done && c.realizadaFecha ? `<span class="done-tag">realizada el ${formatShortDate(c.realizadaFecha)}</span>` : ''}</div>
        ${c.notas ? `<div class="card-note">${icon('note')} ${escapeHTML(c.notas)}</div>` : ''}
      </div>
      ${!done ? `<div class="status-dot ${statusDotClass(c.fecha, c.hora)}"></div>` : ''}
    </div>
    <div class="badges">
      <span class="badge ${cat.badge}">${cat.label}</span>
      ${done
        ? `<span class="badge badge-done">${icon('check')} Realizada</span>`
        : (avisar ? `<span class="badge badge-alert">${icon('bell')} ${avisar.label} antes</span>` : '')}
    </div>
    <div class="card-actions">
      ${done
        ? `<button class="btn-done" data-action="restaurar" data-id="${c.id}">${icon('restore')} Restaurar</button>`
        : `<button class="btn-done" data-action="realizada" data-id="${c.id}">${icon('check')} Realizada</button>`}
      <button class="btn-edit" data-action="editar-cita" data-id="${c.id}">${icon('edit')} Modificar</button>
      <button class="btn-delete" data-action="eliminar-cita" data-id="${c.id}">${icon('trash')} Eliminar</button>
    </div>
  </div>`;
}

function formatShortDate(iso){
  const [y,m,d] = iso.split('-').map(Number);
  return `${d} ${MESES[m-1]}`;
}

function renderCumplesView(){
  const list = [...state.cumples].sort((a,b) => daysUntilBirthday(a.dia,a.mes) - daysUntilBirthday(b.dia,b.mes));
  if(list.length === 0){
    return `<div class="empty-state">${icon('cake')}<p>No tienes cumpleaños guardados todavia.</p></div>`;
  }
  const cards = list.map(cu => {
    const avisar = AVISAR_CUMPLE.find(a => a.value === cu.avisarAntes);
    const cd = birthdayCountdownLabel(cu.dia, cu.mes);
    const edad = edadProximoCumple(cu.dia, cu.mes, cu.nacimiento);
    return `
    <div class="card" data-id="${cu.id}">
      <div class="card-top">
        <div class="card-icon ic-cumple">${icon('cake')}</div>
        <div class="card-body">
          <div class="card-title">${escapeHTML(cu.titulo)}</div>
          <div class="card-meta">${icon('calendar')} ${String(cu.dia).padStart(2,'0')} ${MESES[cu.mes-1]}</div>
          ${cu.notas ? `<div class="card-note">${icon('note')} ${escapeHTML(cu.notas)}</div>` : ''}
        </div>
        <div class="cumple-side">
          <span class="badge ${cd.cls}">${cd.text}</span>
          ${edad !== null ? `<div class="edad-label">${edad} Años</div>` : ''}
        </div>
      </div>
      <div class="badges">
        ${avisar ? `<span class="badge badge-alert">${icon('bell')} ${avisar.label} antes</span>` : ''}
      </div>
      <div class="card-actions">
        <button class="btn-edit" data-action="editar-cumple" data-id="${cu.id}">${icon('edit')} Modificar</button>
        <button class="btn-delete" data-action="eliminar-cumple" data-id="${cu.id}">${icon('trash')} Eliminar</button>
      </div>
    </div>`;
  }).join('');
  return `<div class="card-grid">${cards}</div>`;
}

function renderConfigView(){
  return `
  <div class="config-grid">
    <div class="config-section">
      <h3>${icon('palette')} Color de fondo</h3>
      <p>Elige el color de fondo de la aplicacion. El cambio se aplica al instante y se guarda en tu dispositivo.</p>
      <div class="color-wheel-wrap">
        <input type="color" id="bgColorPicker" value="${state.bgColor}">
        <span class="color-preview-label">Toca el circulo para abrir la rueda de color</span>
      </div>
    </div>

    <div class="config-section">
      <h3>${icon('palette')} Color de Fichas</h3>
      <p>Elige el color de fondo de las fichas (citas, cumpleaños y portada). El cambio se aplica al instante y se guarda en tu dispositivo.</p>
      <div class="color-wheel-wrap">
        <input type="color" id="cardColorPicker" value="${state.cardColor}">
        <span class="color-preview-label">Toca el circulo para abrir la rueda de color</span>
      </div>
    </div>

    <div class="config-section">
      <h3>${icon('download')} Exportar</h3>
      <p>Crea un archivo con todos tus datos (citas, cumpleaños y ajustes) para guardarlo como copia de seguridad o trasladarlo a otro dispositivo.</p>
      <button class="btn-secondary" id="btnExportar">${icon('download')} Exportar datos (.json)</button>
    </div>

    <div class="config-section">
      <h3>${icon('upload')} Importar</h3>
      <p>Carga un archivo exportado anteriormente. Esto sustituira todos los datos actuales de la aplicacion.</p>
      <button class="btn-secondary" id="btnImportar">${icon('upload')} Importar datos (.json)</button>
      <input type="file" accept="application/json" id="fileImportar" class="file-input-hidden">
    </div>
  </div>
  `;
}

function escapeHTML(str){
  const div = document.createElement('div');
  div.textContent = str || '';
  return div.innerHTML;
}

/* ==========================================================
   EVENTOS ESTÁTICOS
   ========================================================== */

document.querySelectorAll('.tab').forEach(tab => {
  tab.addEventListener('click', (e) => {
    if(tab.dataset.tab === 'categorias'){
      document.getElementById('categoryDropdown').classList.toggle('open');
      return;
    }
    if(tab.dataset.tab === 'configuracion' && currentTab !== 'configuracion'){
      previousTab = currentTab;
    }
    currentTab = tab.dataset.tab;
    document.getElementById('categoryDropdown').classList.remove('open');
    render();
  });
});

document.querySelectorAll('.dropdown-item').forEach(item => {
  item.addEventListener('click', () => {
    currentCategoryFilter = item.dataset.cat;
    document.querySelectorAll('.dropdown-item').forEach(i => i.classList.toggle('active', i === item));
    document.getElementById('tabCategoriasLabel').textContent = item.textContent;
    document.getElementById('categoryDropdown').classList.remove('open');
    currentTab = 'categorias';
    render();
  });
});

document.addEventListener('click', (e) => {
  const wrapper = document.getElementById('categoryDropdown');
  if(!e.target.closest('.tab-wrapper')) wrapper.classList.remove('open');
});

document.getElementById('btnNuevaCita').addEventListener('click', openTypeChoiceModal);

/* ==========================================================
   MODALES
   ========================================================== */

const overlay = document.getElementById('modalOverlay');
const modalBox = document.getElementById('modalBox');

function openModal(html){
  modalBox.innerHTML = html;
  overlay.classList.add('open');
}
function closeModal(){
  overlay.classList.remove('open');
  modalBox.innerHTML = '';
}
overlay.addEventListener('click', (e) => { if(e.target === overlay) closeModal(); });

function openTypeChoiceModal(){
  openModal(`
    <h2>${icon('plusCal')} ¿Qué quieres añadir?</h2>
    <div class="choice-grid">
      <button class="choice-card" id="choiceCita">${icon('calendar')} Cita</button>
      <button class="choice-card" id="choiceCumple">${icon('cake')} Cumpleaños</button>
    </div>
    <div class="modal-actions" style="margin-top:20px;">
      <button class="btn-cancel" id="btnCancelChoice">Cancelar</button>
    </div>
  `);
  document.getElementById('choiceCita').addEventListener('click', () => openCitaForm());
  document.getElementById('choiceCumple').addEventListener('click', () => openCumpleForm());
  document.getElementById('btnCancelChoice').addEventListener('click', closeModal);
}

function openCitaForm(existing){
  const isEdit = !!existing;
  const c = existing || { fecha: todayISO(), categoria:'medico', avisarAntes:'1h' };
  openModal(`
    <h2>${icon('plusCal')} ${isEdit? 'Modificar cita':'Nueva cita'}</h2>
    <form id="citaForm">
      <div class="field">
        <label>Titulo <span class="req">*</span></label>
        <input type="text" id="f_titulo" placeholder="Ej: Revision con el cardiologo" required value="${c.titulo? escapeHTML(c.titulo):''}">
      </div>
      <div class="row-2">
        <div class="field">
          <label>Fecha <span class="req">*</span></label>
          <input type="date" id="f_fecha" required value="${c.fecha}">
        </div>
        <div class="field">
          <label>Hora</label>
          <input type="time" id="f_hora" value="${c.hora||''}">
        </div>
      </div>
      <div class="row-2">
        <div class="field">
          <label>Categoria</label>
          <select id="f_categoria">
            ${Object.entries(CATEGORIES).map(([k,v]) => `<option value="${k}" ${c.categoria===k?'selected':''}>${v.label}</option>`).join('')}
          </select>
        </div>
        <div class="field">
          <label>Avisar antes</label>
          <select id="f_avisar">
            ${AVISAR_CITA.map(a => `<option value="${a.value}" ${c.avisarAntes===a.value?'selected':''}>${a.label}</option>`).join('')}
          </select>
        </div>
      </div>
      <div class="field">
        <label>Notas (opcional)</label>
        <textarea id="f_notas" placeholder="Direccion, telefono, documentos...">${c.notas? escapeHTML(c.notas):''}</textarea>
      </div>
      <div class="modal-actions">
        <button type="submit" class="btn-primary" style="width:100%; justify-content:center;">${icon('save')} Guardar cita</button>
        <button type="button" class="btn-cancel" id="btnCancelForm">Cancelar</button>
      </div>
    </form>
  `);
  document.getElementById('btnCancelForm').addEventListener('click', closeModal);
  document.getElementById('citaForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const titulo = document.getElementById('f_titulo').value.trim();
    const fecha = document.getElementById('f_fecha').value;
    if(!titulo || !fecha) return;
    const data = {
      id: isEdit ? c.id : uid(),
      tipo: 'cita',
      titulo,
      fecha,
      hora: document.getElementById('f_hora').value,
      categoria: document.getElementById('f_categoria').value,
      avisarAntes: document.getElementById('f_avisar').value,
      notas: document.getElementById('f_notas').value.trim(),
      realizada: isEdit ? c.realizada : false,
      realizadaFecha: isEdit ? c.realizadaFecha : null,
      notified: isEdit ? c.notified : false,
    };
    if(isEdit){
      const idx = state.citas.findIndex(x => x.id === c.id);
      state.citas[idx] = data;
    } else {
      state.citas.push(data);
    }
    saveState();
    closeModal();
    currentTab = 'categorias';
    render();
  });
}

function openCumpleForm(existing){
  const isEdit = !!existing;
  const cu = existing || { avisarAntes:'1d' };
  const todayD = new Date();
  const defDate = cu.dia ? `${todayD.getFullYear()}-${String(cu.mes).padStart(2,'0')}-${String(cu.dia).padStart(2,'0')}` : todayISO();
  openModal(`
    <h2>${icon('plusCal')} ${isEdit? 'Modificar cumpleaños':'Nuevo Cumpleaños'}</h2>
    <form id="cumpleForm">
      <div class="field">
        <label>Titulo <span class="req">*</span></label>
        <input type="text" id="f_titulo" placeholder="Nombre de la persona" required value="${cu.titulo? escapeHTML(cu.titulo):''}">
      </div>
      <div class="row-3">
        <div class="field">
          <label>Fecha <span class="req">*</span></label>
          <input type="date" id="f_fecha" required value="${defDate}">
        </div>
        <div class="field">
          <label>Nacimiento</label>
          <input type="number" id="f_nacimiento" placeholder="Ej: 1990" min="1900" max="${todayD.getFullYear()}" value="${cu.nacimiento ? cu.nacimiento : ''}">
        </div>
        <div class="field">
          <label>Avisar antes</label>
          <select id="f_avisar">
            ${AVISAR_CUMPLE.map(a => `<option value="${a.value}" ${cu.avisarAntes===a.value?'selected':''}>${a.label}</option>`).join('')}
          </select>
        </div>
      </div>
      <div class="field">
        <label>Notas (opcional)</label>
        <textarea id="f_notas" placeholder="Idea de regalo, telefono...">${cu.notas? escapeHTML(cu.notas):''}</textarea>
      </div>
      <div class="modal-actions">
        <button type="submit" class="btn-primary" style="width:100%; justify-content:center;">${icon('save')} Guardar Cumpleaños</button>
        <button type="button" class="btn-cancel" id="btnCancelForm">Cancelar</button>
      </div>
    </form>
  `);
  document.getElementById('btnCancelForm').addEventListener('click', closeModal);
  document.getElementById('cumpleForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const titulo = document.getElementById('f_titulo').value.trim();
    const fechaVal = document.getElementById('f_fecha').value;
    if(!titulo || !fechaVal) return;
    const nacInput = document.getElementById('f_nacimiento').value.trim();
    let nacimiento = null;
    if(nacInput){
      const n = parseInt(nacInput, 10);
      if(isNaN(n) || n < 1900 || n > todayD.getFullYear()){
        showToast('Año no válido', 'El año de nacimiento debe estar entre 1900 y ' + todayD.getFullYear() + '.');
        return;
      }
      nacimiento = n;
    }
    const [, m, d] = fechaVal.split('-').map(Number);
    const data = {
      id: isEdit ? cu.id : uid(),
      tipo: 'cumple',
      titulo,
      dia: d,
      mes: m,
      nacimiento,
      avisarAntes: document.getElementById('f_avisar').value,
      notas: document.getElementById('f_notas').value.trim(),
      notified: isEdit ? cu.notified : false,
    };
    if(isEdit){
      const idx = state.cumples.findIndex(x => x.id === cu.id);
      state.cumples[idx] = data;
    } else {
      state.cumples.push(data);
    }
    saveState();
    closeModal();
    currentTab = 'cumpleanos';
    render();
  });
}

function openConfirmModal(title, text, onConfirm){
  openModal(`
    <h2>${icon('info')} ${title}</h2>
    <p style="color:var(--text-dim); font-size:14.5px; margin-bottom:22px;">${text}</p>
    <div class="modal-actions">
      <button class="btn-primary" style="width:100%; justify-content:center; background:var(--red);" id="btnConfirmYes">Si, continuar</button>
      <button class="btn-cancel" id="btnConfirmNo">Cancelar</button>
    </div>
  `);
  document.getElementById('btnConfirmNo').addEventListener('click', closeModal);
  document.getElementById('btnConfirmYes').addEventListener('click', () => { onConfirm(); closeModal(); });
}

/* ==========================================================
   ACCIONES DINÁMICAS (tarjetas / configuración)
   ========================================================== */

function attachDynamicListeners(){
  document.querySelectorAll('[data-action]').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.id;
      const action = btn.dataset.action;
      if(action === 'realizada') marcarRealizada(id, true);
      if(action === 'restaurar') marcarRealizada(id, false);
      if(action === 'eliminar-cita') openConfirmModal('Eliminar cita', 'Esta accion no se puede deshacer. ¿Quieres eliminar esta cita?', () => {
        state.citas = state.citas.filter(c => c.id !== id); saveState(); render();
      });
      if(action === 'editar-cita') openCitaForm(state.citas.find(c => c.id === id));
      if(action === 'eliminar-cumple') openConfirmModal('Eliminar cumpleaños', 'Esta accion no se puede deshacer. ¿Quieres eliminar este cumpleaños?', () => {
        state.cumples = state.cumples.filter(c => c.id !== id); saveState(); render();
      });
      if(action === 'editar-cumple') openCumpleForm(state.cumples.find(c => c.id === id));
    });
  });

  const bgPicker = document.getElementById('bgColorPicker');
  if(bgPicker){
    // 'input' -> vista previa en vivo mientras se arrastra en la rueda de color
    bgPicker.addEventListener('input', () => {
      state.bgColor = bgPicker.value;
      applyTheme();
    });
    // 'change' -> el usuario ha confirmado el color (cierra el selector nativo): guardamos y volvemos
    bgPicker.addEventListener('change', () => {
      state.bgColor = bgPicker.value;
      applyTheme();
      saveState();
      showToast('Color aplicado', 'El fondo se ha actualizado correctamente.');
      volverAPantallaAnterior();
    });
  }

  const cardPicker = document.getElementById('cardColorPicker');
  if(cardPicker){
    cardPicker.addEventListener('input', () => {
      state.cardColor = cardPicker.value;
      applyTheme();
    });
    cardPicker.addEventListener('change', () => {
      state.cardColor = cardPicker.value;
      applyTheme();
      saveState();
      showToast('Color aplicado', 'El color de las fichas se ha actualizado correctamente.');
      volverAPantallaAnterior();
    });
  }

  const btnExportar = document.getElementById('btnExportar');
  if(btnExportar) btnExportar.addEventListener('click', async () => {
    await exportarDatos();
    volverAPantallaAnterior();
  });

  const btnImportar = document.getElementById('btnImportar');
  const fileImportar = document.getElementById('fileImportar');
  if(btnImportar && fileImportar){
    btnImportar.addEventListener('click', () => fileImportar.click());
    fileImportar.addEventListener('change', (e) => {
      const file = e.target.files[0];
      if(!file) return;
      const reader = new FileReader();
      reader.onload = (ev) => {
        let parsed;
        try{ parsed = JSON.parse(ev.target.result); }
        catch(err){ showToast('Error', 'El archivo no es un JSON valido.'); return; }
        openConfirmModal('Importar datos', 'Esto reemplazara todos tus datos actuales. ¿Deseas continuar?', () => {
          state = Object.assign({ citas:[], cumples:[], bgColor:'#05070c', cardColor:'#1c2634' }, parsed);
          saveState();
          showToast('Importado', 'Tus datos se han restaurado correctamente.');
          volverAPantallaAnterior();
        });
      };
      reader.readAsText(file);
      fileImportar.value = '';
    });
  }
}

function volverAPantallaAnterior(){
  currentTab = previousTab || 'categorias';
  render();
}

function marcarRealizada(id, done){
  const c = state.citas.find(x => x.id === id);
  if(!c) return;
  c.realizada = done;
  c.realizadaFecha = done ? todayISO() : null;
  saveState();
  render();
}

async function exportarDatos(){
  const fecha = todayISO();
  const fileName = `mi-agenda-backup-${fecha}.json`;
  const jsonText = JSON.stringify(state, null, 2);

  // Navegadores compatibles (Chrome/Edge escritorio y Android): permite elegir carpeta y nombre
  if('showSaveFilePicker' in window){
    try{
      const handle = await window.showSaveFilePicker({
        suggestedName: fileName,
        types: [{ description:'Copia de seguridad JSON', accept: { 'application/json': ['.json'] } }]
      });
      const writable = await handle.createWritable();
      await writable.write(jsonText);
      await writable.close();
      showToast('Exportado', 'Los datos se han guardado correctamente.');
      return;
    }catch(err){
      if(err.name === 'AbortError') return; // el usuario canceló el diálogo
      console.error('Error exportando con showSaveFilePicker', err);
      // si falla, seguimos con el método alternativo de abajo
    }
  }

  // Alternativa (Safari/iOS y navegadores sin la API): descarga directa, el navegador
  // pregunta la carpeta de destino según su propia configuración de descargas
  const blob = new Blob([jsonText], { type:'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = fileName;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
  showToast('Exportado', 'Revisa tu carpeta de descargas.');
}

/* ==========================================================
   NOTIFICACIONES LOCALES + SONIDO
   ========================================================== */

const AVISAR_MS = { '1h':3600000, '12h':43200000, '1d':86400000, '2d':172800000, '3d':259200000, '1s':604800000 };

// Estos conjuntos viven solo en memoria: se reinician cada vez que se abre/recarga la app,
// para que el aviso pueda repetirse en cada apertura mientras siga pendiente.
const sessionNotifiedCitas = new Set();
const sessionNotifiedCumples = new Set();

function requestNotifPermission(){
  if('Notification' in window && Notification.permission === 'default'){
    Notification.requestPermission();
  }
}

function playAlertSound(){
  const audio = document.getElementById('alertSound');
  if(audio){ audio.currentTime = 0; audio.play().catch(()=>{}); }
}

function showToast(title, text){
  const container = document.getElementById('toastContainer');
  const div = document.createElement('div');
  div.className = 'toast';
  div.innerHTML = `${icon('bell')}<div><div class="toast-title">${escapeHTML(title)}</div><div class="toast-text">${escapeHTML(text)}</div></div>`;
  container.appendChild(div);
  setTimeout(() => div.remove(), 6000);
}

function fireNotification(title, body){
  playAlertSound();
  showToast(title, body);
  if('Notification' in window && Notification.permission === 'granted'){
    try{ new Notification(title, { body, icon:'icons/icon-192.png' }); }catch(e){}
  }
}

function checkPendingReminders(){
  const now = new Date();

  // Citas: desde la hora de aviso en adelante, se avisa una vez por cada apertura de la
  // app, y se sigue avisando (en aperturas sucesivas) hasta que la cita se marque como Realizada.
  state.citas.forEach(c => {
    if(c.realizada) return;
    if(sessionNotifiedCitas.has(c.id)) return;
    const [y,m,d] = c.fecha.split('-').map(Number);
    const target = new Date(y, m-1, d, c.hora ? Number(c.hora.split(':')[0]) : 9, c.hora ? Number(c.hora.split(':')[1]) : 0);
    const avisoMs = AVISAR_MS[c.avisarAntes] || 0;
    const avisoTime = new Date(target.getTime() - avisoMs);
    if(now >= avisoTime){
      fireNotification('Cita próxima: ' + c.titulo, formatCardDate(c.fecha, c.hora));
      sessionNotifiedCitas.add(c.id);
    }
  });

  // Cumpleaños: mismo criterio, mientras estén dentro de la ventana de aviso.
  state.cumples.forEach(cu => {
    if(sessionNotifiedCumples.has(cu.id)) return;
    const days = daysUntilBirthday(cu.dia, cu.mes);
    const avisoDias = { '1d':1, '2d':2, '1s':7 }[cu.avisarAntes] || 1;
    if(days <= avisoDias && days >= 0){
      fireNotification('Cumpleaños próximo: ' + cu.titulo, days === 0 ? 'Es hoy' : `Dentro de ${days} dias`);
      sessionNotifiedCumples.add(cu.id);
    }
  });

  // Resumen diario al abrir
  const today = todayISO();
  if(state.lastCheck !== today){
    const proximas = state.citas.filter(c => !c.realizada && daysUntil(c.fecha) <= 7 && daysUntil(c.fecha) >= 0).length;
    const cumplesProx = state.cumples.filter(cu => daysUntilBirthday(cu.dia, cu.mes) <= 7).length;
    if(proximas || cumplesProx){
      showToast('Resumen de hoy', `Tienes ${proximas} cita${proximas!==1?'s':''} y ${cumplesProx} cumpleaños próximos.`);
    }
    state.lastCheck = today;
    saveState();
  }
}

/* ==========================================================
   INICIO
   ========================================================== */

function init(){
  applyTheme();
  render();
  requestNotifPermission();
  checkPendingReminders();
  setInterval(checkPendingReminders, 60000);

  if('serviceWorker' in navigator){
    navigator.serviceWorker.register('sw.js').catch(err => console.error('SW error', err));
  }
}

init();
