/* Carga inmediata — evita flash de tema incorrecto */
/* El tema por defecto es 'claro' (paleta crema oficial del CRM).
   El tema 'oscuro' es un modo nocturno opcional. */
(function () {
  const guardado = localStorage.getItem('tema_ips') || 'claro';
  let aplicar = guardado;
  if (guardado === 'sistema') {
    aplicar = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'oscuro' : 'claro';
  }
  document.documentElement.setAttribute('data-theme', aplicar);
  /* Nombre de la página (metas, laboratorio…): light-theme.css lo usa
     para afinar el modo oscuro de cada módulo sin tocar los demás. */
  const pagina = (location.pathname.split('/').pop() || 'index.html').replace(/\.html$/, '') || 'index';
  document.documentElement.setAttribute('data-pagina', decodeURIComponent(pagina));
})();

/* Función global para cambiar tema desde cualquier página */
window.aplicarTema = function (tema) {
  localStorage.setItem('tema_ips', tema);
  let aplicar = tema;
  if (tema === 'sistema') {
    aplicar = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'oscuro' : 'claro';
  }
  document.documentElement.setAttribute('data-theme', aplicar);
};

/* Si el tema cambia en otra ventana o en el marco del módulo, o el
   aparato pasa de claro a oscuro (opción "sistema"), se actualiza solo. */
(function () {
  function reaplicar() {
    const t = localStorage.getItem('tema_ips') || 'claro';
    const aplicar = t === 'sistema'
      ? (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'oscuro' : 'claro')
      : t;
    document.documentElement.setAttribute('data-theme', aplicar);
  }
  window.addEventListener('storage', function (e) { if (e.key === 'tema_ips') reaplicar(); });
  const mq = window.matchMedia('(prefers-color-scheme: dark)');
  if (mq.addEventListener) mq.addEventListener('change', reaplicar);
})();
