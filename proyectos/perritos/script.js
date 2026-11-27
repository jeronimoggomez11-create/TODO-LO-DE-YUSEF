const API = 'https://dog.ceo/api';

// Estado
let imagenes = [];
let razaElegida = '';   // vacío = todas las razas
let cargando = false;
let version = 0;        // sirve para ignorar respuestas viejas

// Elementos de la página
const selector = document.getElementById('raza');
const galeria = document.getElementById('galeria');
const contador = document.getElementById('contador');
const mensajeCarga = document.getElementById('carga');
const cajaError = document.getElementById('error');
const textoError = document.getElementById('texto-error');
const botonMas = document.getElementById('mas');
const botonReintentar = document.getElementById('reintentar');

// Pide datos a la API y devuelve el campo "message"
async function pedir(ruta) {
  const respuesta = await fetch(API + ruta);
  if (!respuesta.ok) throw new Error('La API respondió con error');
  const datos = await respuesta.json();
  if (datos.status !== 'success') throw new Error('La API respondió con error');
  return datos.message;
}

// Dirección según la raza elegida
function ruta(cantidad) {
  if (razaElegida === '') return '/breeds/image/random/' + cantidad;
  return '/breed/' + razaElegida + '/images/random/' + cantidad;
}

// La raza está en la dirección, entre "breeds/" y la siguiente barra
function nombreRaza(url) {
  return url.split('breeds/')[1].split('/')[0];
}

function ponerCargando(valor) {
  cargando = valor;
  mensajeCarga.hidden = !valor;
  botonMas.disabled = valor;
}

function mostrarError(texto) {
  textoError.textContent = texto;
  cajaError.hidden = false;
}

function dibujar() {
  galeria.innerHTML = '';
  for (const url of imagenes) {
    const tarjeta = document.createElement('div');
    tarjeta.className = 'tarjeta';

    const foto = document.createElement('img');
    foto.src = url;
    foto.alt = 'Perro de raza ' + nombreRaza(url);
    foto.loading = 'lazy';

    const nombre = document.createElement('p');
    nombre.textContent = nombreRaza(url);

    tarjeta.append(foto, nombre);
    galeria.appendChild(tarjeta);
  }
  contador.textContent =
    imagenes.length + ' imágenes · raza: ' + (razaElegida === '' ? 'Todas' : razaElegida);
}

// 50 imágenes al abrir y cada vez que cambia la raza
async function cargarImagenes() {
  version++;
  const miVersion = version;

  ponerCargando(true);
  cajaError.hidden = true;
  imagenes = [];
  dibujar();

  try {
    const lista = await pedir(ruta(50));
    if (miVersion !== version) return;   // llegó tarde: se ignora
    imagenes = lista;
    dibujar();
  } catch (e) {
    if (miVersion !== version) return;
    mostrarError('No se pudieron cargar las fotos. Revisa tu conexión.');
  } finally {
    if (miVersion === version) ponerCargando(false);
  }
}

// Agrega 5 imágenes al final, sin repetir
async function traerMas() {
  const miVersion = version;

  ponerCargando(true);
  cajaError.hidden = true;

  try {
    const nuevas = await pedir(ruta(5));
    if (miVersion !== version) return;   // la raza cambió mientras esperaba
    for (const url of nuevas) {
      if (!imagenes.includes(url)) imagenes.push(url);
    }
    dibujar();
  } catch (e) {
    if (miVersion !== version) return;
    mostrarError('No se pudieron traer más fotos. Las anteriores se conservan.');
  } finally {
    if (miVersion === version) ponerCargando(false);
  }
}

// Lista de razas para el selector
async function cargarRazas() {
  try {
    const objeto = await pedir('/breeds/list/all');
    const razas = Object.keys(objeto).sort();
    for (const raza of razas) {
      const opcion = document.createElement('option');
      opcion.value = raza;
      opcion.textContent = raza[0].toUpperCase() + raza.slice(1);
      selector.appendChild(opcion);
    }
  } catch (e) {
    mostrarError('No se pudo cargar la lista de razas.');
  }
}

// Eventos
selector.addEventListener('change', () => {
  razaElegida = selector.value;
  cargarImagenes();
});

botonMas.addEventListener('click', traerMas);

botonReintentar.addEventListener('click', () => {
  if (imagenes.length === 0) cargarImagenes();
  else traerMas();
});

// Al abrir la página
cargarRazas();
cargarImagenes();
