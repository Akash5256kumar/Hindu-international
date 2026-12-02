/* =====================================================================
   FORM GUARD — security token, maths question and phone check for every
   form that posts to forms/submit.php. The server checks everything again
   (forms/submit.php + forms/protect.php); this only helps real visitors.
   Load before js/script.js and js/donate.js.
   ===================================================================== */

(function () {
  'use strict';

  var GUARD_URL = 'forms/guard.php';
  var PHONE_ERROR = 'This is a wrong number, please enter the right number.';

  /* Same rule as vps_phone_error() in forms/protect.php */
  function phoneError(value) {
    var v = String(value || '').trim();
    if (!/^\+?(?:\d+|\(\d+\))(?:[ .\-]?(?:\d+|\(\d+\)))*$/.test(v)) return PHONE_ERROR;
    if ((v.match(/\(/g) || []).length > 1) return PHONE_ERROR;
    var digits = v.replace(/\D/g, '');
    if (digits.length < 7 || digits.length > 20) return PHONE_ERROR;
    if (/^(\d)\1+$/.test(digits)) return PHONE_ERROR;
    var up = true, down = true;
    for (var i = 1; i < digits.length; i++) {
      var step = (+digits[i] - +digits[i - 1] + 10) % 10;
      up = up && step === 1;
      down = down && step === 9;
    }
    if (up || down) return PHONE_ERROR;
    if (v.indexOf('+91') === 0 && !/^91[1-9]\d{9}$/.test(digits)) return PHONE_ERROR;
    return '';
  }
  window.vpsPhoneError = phoneError;

  function forms() {
    return Array.prototype.slice.call(document.querySelectorAll('form[action$="forms/submit.php"]'));
  }

  /* Gets a new token + question for one form (each question can be used once) */
  function refresh(form) {
    var q = form.querySelector('[data-captcha-question]');
    var input = form.querySelector('input[name="captcha"]');
    var token = form.querySelector('input[name="csrf_token"]');
    if (input) input.value = '';
    if (!window.fetch) return;
    fetch(GUARD_URL, { cache: 'no-store', credentials: 'same-origin' })
      .then(function (r) { return r.json(); })
      .then(function (d) {
        if (token) token.value = d.token || '';
        if (q) q.textContent = d.question || '';
        if (input && input.hasAttribute('data-captcha-placeholder')) input.placeholder = d.question || '';
      })
      .catch(function () {
        if (q) q.textContent = 'Please refresh the page';
      });
  }
  window.vpsFormGuard = { refresh: refresh };

  /* Phone box turns red while typing when the number is clearly wrong */
  function markPhone(field) {
    var v = field.value.trim();
    var digits = v.replace(/\D/g, '');
    var msg = phoneError(v);
    var clearlyWrong = msg && (digits.length >= 7 || /[^\d\s().+\-]/.test(v) || v.lastIndexOf('+') > 0);
    var wrap = field.closest('.field');
    var out = wrap && wrap.querySelector('.field__error');
    field.setAttribute('aria-invalid', clearlyWrong ? 'true' : 'false');
    if (wrap) wrap.classList.toggle('has-error', !!clearlyWrong);
    if (out) out.textContent = clearlyWrong ? msg : '';
  }

  function start() {
    forms().forEach(function (form) {
      refresh(form);
      Array.prototype.forEach.call(form.querySelectorAll('input[type="tel"]'), function (field) {
        field.addEventListener('input', function () { markPhone(field); });
      });
      /* A wrong phone number blocks sending (runs before the page's own send code) */
      form.addEventListener('submit', function (e) {
        var bad = null;
        Array.prototype.forEach.call(form.querySelectorAll('input[type="tel"]'), function (field) {
          if (!field.value.trim() && !field.required) return;
          if (phoneError(field.value)) {
            markPhone(field);
            var wrap = field.closest('.field');
            var out = wrap && wrap.querySelector('.field__error');
            field.setAttribute('aria-invalid', 'true');
            if (wrap) wrap.classList.add('has-error');
            if (out) out.textContent = field.value.trim() ? PHONE_ERROR : 'This field is required.';
            bad = bad || field;
          }
        });
        if (bad) {
          e.preventDefault();
          e.stopImmediatePropagation();
          var status = form.querySelector('.form__status');
          if (status) { status.className = 'form__status is-error'; status.textContent = 'Please check the highlighted fields.'; }
          bad.focus();
        }
      }, true);
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
