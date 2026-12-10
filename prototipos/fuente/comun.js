// Revela secciones al entrar en pantalla y hace correr las cifras.
// Sin JS, todo se ve completo y con sus valores finales.
(() => {
  document.documentElement.classList.add('js');
  const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fmt = (v, d) => v.toLocaleString('es-CL', { minimumFractionDigits: d, maximumFractionDigits: d });
  function contar(el) {
    const fin = parseFloat(el.dataset.contar), dec = +(el.dataset.dec || 0), dur = +(el.dataset.dur || 1600);
    const t0 = performance.now();
    const paso = (t) => {
      const k = Math.min(1, (t - t0) / dur);
      el.textContent = fmt(fin * (1 - Math.pow(1 - k, 3)), dec);
      if (k < 1) requestAnimationFrame(paso);
    };
    requestAnimationFrame(paso);
  }
  addEventListener('DOMContentLoaded', () => {
    const io = new IntersectionObserver((entradas) => {
      for (const e of entradas) {
        if (!e.isIntersecting) continue;
        io.unobserve(e.target);
        e.target.classList.add('visible');
        if (!quieto) e.target.querySelectorAll('[data-contar]').forEach(contar);
      }
    }, { threshold: 0.15 });
    document.querySelectorAll('.revelar').forEach((el) => io.observe(el));
  });
})();
