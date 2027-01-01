/* Heat System contact form: sends to Web3Forms in the background and shows the result in Hebrew.
   Without JavaScript the form still posts to Web3Forms directly. */
document.querySelectorAll('.contact-form').forEach((form) => {
  const success = form.querySelector('.form-success');
  const error = form.querySelector('.form-error');
  const button = form.querySelector('[type="submit"]');
  const label = button.textContent;

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (form.elements.botcheck.checked) return;
    success.hidden = true;
    error.hidden = true;
    button.disabled = true;
    button.textContent = 'שולח...';

    const now = new Date();
    const data = new FormData(form);
    data.append('מועד אישור מדיניות הפרטיות ותנאי השימוש', `${now.toLocaleString('he-IL', { timeZone: 'Asia/Jerusalem' })} (${now.toISOString()})`);
    data.append('נוסח האישור', 'קראתי ואני מאשר/ת את מדיניות הפרטיות ואת תנאי השימוש (גרסה מ-10/12/2026)');
    data.append('עמוד השליחה', location.href);

    try {
      const response = await fetch(form.action, { method: 'POST', headers: { Accept: 'application/json' }, body: data });
      const result = await response.json();
      if (!result.success) throw new Error('not sent');
      form.reset();
      success.hidden = false;
    } catch {
      error.hidden = false;
    }
    button.disabled = false;
    button.textContent = label;
  });
});
