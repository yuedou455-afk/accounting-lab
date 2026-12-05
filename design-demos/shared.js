(() => {
  const file = location.pathname.split('/').pop();
  const active = file === 'a-course.html' ? 'home'
    : file === 'b-tutorial.html' ? 'learn'
    : file === 'resources.html' ? 'resources'
    : file === 'exam.html' ? 'exam'
    : file === 'index.html' ? 'choices' : 'practice';
  document.querySelectorAll('.site-header [data-page]').forEach(a => {
    if (a.dataset.page === active) a.setAttribute('aria-current', 'page');
  });
  // 再次点击当前栏目时回到页面开头
  document.querySelectorAll('.site-header a').forEach(a => a.addEventListener('click', e => {
    if (a.href === location.href) {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: 'smooth' });
      const main = document.querySelector('main');
      if (main) { main.tabIndex = -1; main.focus({ preventScroll: true }); }
    }
  }));
})();
