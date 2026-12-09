const menu = document.querySelector('.mobile-menu');
document.addEventListener('click', event => {
  if (menu.open && (!menu.contains(event.target) || event.target.closest('a'))) {
    menu.open = false;
  }
});
document.addEventListener('keydown', event => {
  if (menu.open && event.key === 'Escape') {
    menu.open = false;
    menu.querySelector('summary').focus();
  }
});

// Keep the standalone booking page available for direct links and new tabs.
const picker = document.createElement('dialog');
picker.className = 'booking-picker';
picker.setAttribute('aria-labelledby', 'picker-title');
picker.innerHTML = `<form method="dialog"><button aria-label="Закрыть">×</button></form>
<h2 id="picker-title">Запись в WhatsApp</h2>
<p>Выберите номер для связи.</p>
<div class="picker-links">
<a href="https://wa.me/77021561126"><strong>+7 702 156 11 26</strong><span>WhatsApp ↗</span></a>
<a href="https://wa.me/77086207544"><strong>+7 708 620 75 44</strong><span>WhatsApp ↗</span></a>
</div>`;
document.body.append(picker);
document.addEventListener('click', event => {
  const link = event.target.closest('a');
  if (!link || link.origin !== location.origin || link.pathname !== '/zapis.html' ||
      event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey ||
      event.shiftKey || event.altKey || !picker.showModal) return;
  event.preventDefault();
  const message = new URLSearchParams(link.hash.slice(1)).get('text') || 'Здравствуйте! Хочу записаться на осмотр.';
  for (const contact of picker.querySelectorAll('a')) {
    const url = new URL(contact.href);
    url.searchParams.set('text', message);
    contact.href = url.href;
  }
  picker.showModal();
});
