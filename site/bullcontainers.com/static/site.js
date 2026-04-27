document.addEventListener('DOMContentLoaded', () => {
  document.documentElement.classList.add('static-mirror-ready');

  document.querySelectorAll('form[data-static-form="true"]').forEach((form) => {
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      const noticeId = 'static-form-notice';
      let notice = document.getElementById(noticeId);

      if (!notice) {
        notice = document.createElement('p');
        notice.id = noticeId;
        notice.textContent = 'This static migration preserves the current UI. Form delivery should be connected to a secure service such as Resend, Formspree, or a serverless endpoint.';
        notice.style.marginTop = '16px';
        notice.style.color = '#d84156';
        notice.style.fontWeight = '600';
        form.appendChild(notice);
      }
    });
  });
});