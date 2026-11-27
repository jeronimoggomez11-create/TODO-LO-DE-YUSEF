// Menú que cambia entre proyectos sin salir de la página.
const visor = document.getElementById('visor');
const externo = document.getElementById('externo');
const enlaces = document.querySelectorAll('.menu a');

// Muestra el proyecto que indica la dirección (#mis-gustos, #catalogo, ...)
function mostrar() {
  const nombre = location.hash || enlaces[0].getAttribute('href');
  let elegido = enlaces[0];

  for (const enlace of enlaces) {
    if (enlace.getAttribute('href') === nombre) elegido = enlace;
  }

  for (const enlace of enlaces) {
    if (enlace === elegido) enlace.setAttribute('aria-current', 'page');
    else enlace.removeAttribute('aria-current');
  }

  const ruta = elegido.dataset.ruta;
  if (!visor.src.endsWith(ruta)) visor.src = ruta;
  externo.href = ruta;
  document.title = elegido.textContent + ' · Mis proyectos';
  elegido.scrollIntoView({ inline: 'nearest', block: 'nearest' });
}

window.addEventListener('hashchange', mostrar);
mostrar();
