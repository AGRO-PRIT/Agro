document.addEventListener('DOMContentLoaded', () => {
  const links = document.querySelectorAll('.menu2 a');
  const path = window.location.pathname; // Ex: /aPagar, /finalizado etc.

  links.forEach(link => {
    const href = link.getAttribute('href');
    // Marca como ativo se o path atual contiver o link (ou for /pedidos que redireciona pra /tudo)
    if (path === href || (path === '/pedidos' && href === '/tudo')) {
      link.classList.add('ativo');
    }
  });
});
