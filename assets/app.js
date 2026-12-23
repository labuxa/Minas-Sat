(function () {
  'use strict';
  document.documentElement.classList.add('js');
  window.MINAS_SAT = Object.assign({
    googleAdsId: 'AW-18248540961',
    conversionLabel: 'zyFWCO_MlMYcEKHGyv1D',
    whatsapp: '5531973022828'
  }, window.MINAS_SAT || {});

  function storageGet(key) {
    try { return window.localStorage.getItem(key); } catch (error) { return null; }
  }
  function storageSet(key, value) {
    try { window.localStorage.setItem(key, value); } catch (error) { /* Private-mode fallback below. */ }
  }
  var cookieChoice = storageGet('minasSatCookieChoice');
  if (!cookieChoice && storageGet('minasSatCookiesOk')) {
    cookieChoice = 'all';
    storageSet('minasSatCookieChoice', cookieChoice);
  }
  function currentChoice() {
    return storageGet('minasSatCookieChoice') || cookieChoice;
  }
  function consentValues(allowed) {
    var value = allowed ? 'granted' : 'denied';
    return { ad_storage: value, analytics_storage: value, ad_user_data: value, ad_personalization: value };
  }
  function loadGoogleTag() {
    if (window.minasSatGoogleTagLoaded) return;
    var id = String(window.MINAS_SAT.googleAdsId || '').trim();
    if (!/^AW-[0-9]+$/.test(id)) return;
    window.minasSatGoogleTagLoaded = true;
    window.dataLayer = window.dataLayer || [];
    window.gtag = window.gtag || function () { window.dataLayer.push(arguments); };
    // Sem o aceite, a tag mede sem gravar nem ler cookies de publicidade.
    window.gtag('consent', 'default', consentValues(currentChoice() === 'all'));
    window.gtag('set', 'ads_data_redaction', true);
    window.gtag('js', new Date());
    window.gtag('config', id);
    var tag = document.createElement('script');
    tag.async = true;
    tag.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(id);
    document.head.appendChild(tag);
  }
  function conversionEvent(name, shouldConvert, callback) {
    var completed = false;
    function finish() {
      if (completed) return;
      completed = true;
      if (callback) callback();
    }
    if (typeof window.gtag !== 'function') {
      finish();
      return;
    }
    var id = String(window.MINAS_SAT.googleAdsId || '').trim();
    var label = String(window.MINAS_SAT.conversionLabel || '').trim();
    window.gtag('event', name || 'lead_click');
    if (shouldConvert === true && /^AW-[0-9]+$/.test(id) && label && label !== 'SEU_LABEL_AQUI') {
      var options = { send_to: id + '/' + label };
      if (callback) {
        options.event_callback = finish;
        options.event_timeout = 1000;
        window.setTimeout(finish, 1100);
      }
      window.gtag('event', 'conversion', options);
      if (!callback) finish();
    } else {
      finish();
    }
  }
  function whatsappUrl(message) {
    var number = String(window.MINAS_SAT.whatsapp || '5531973022828').replace(/\D/g, '');
    return 'https://wa.me/' + number + '?text=' + encodeURIComponent(message || 'Olá, quero falar com a Minas Sat.');
  }

  // The original link continues to work even when JavaScript or tags are blocked.
  var pendingMessage = '';
  if (document.querySelector('[data-pending-whatsapp]')) {
    try {
      pendingMessage = window.sessionStorage.getItem('minasSatPendingMessage') || '';
      window.sessionStorage.removeItem('minasSatPendingMessage');
    } catch (error) { /* The static link remains usable. */ }
  }
  document.querySelectorAll('[data-whatsapp]').forEach(function (link) {
    if (pendingMessage && link.hasAttribute('data-pending-whatsapp')) {
      link.setAttribute('data-whatsapp', pendingMessage);
    }
    link.href = whatsappUrl(link.getAttribute('data-whatsapp'));
    link.target = '_blank';
    link.rel = 'noopener';
    link.addEventListener('click', function () {
      conversionEvent(link.getAttribute('data-event') || 'whatsapp_click', link.getAttribute('data-conversion') === 'true');
    });
  });
  document.querySelectorAll('[data-lead]').forEach(function (link) {
    link.addEventListener('click', function () {
      conversionEvent(link.getAttribute('data-lead') || 'lead_click', link.getAttribute('data-conversion') === 'true');
    });
  });
  document.querySelectorAll('[data-event]').forEach(function (link) {
    if (link.hasAttribute('data-whatsapp') || link.hasAttribute('data-lead')) return;
    link.addEventListener('click', function () { conversionEvent(link.getAttribute('data-event'), false); });
  });

  var form = document.getElementById('leadForm');
  if (form) {
    var submitting = false;
    var submitButton = form.querySelector('button[type="submit"]');
    var submitLabel = submitButton ? submitButton.textContent : '';
    window.addEventListener('pageshow', function (event) {
      if (!event.persisted) return;
      submitting = false;
      if (submitButton) { submitButton.disabled = false; submitButton.textContent = submitLabel; }
    });
    form.addEventListener('submit', function (event) {
      event.preventDefault();
      if (submitting || !form.reportValidity()) return;
      submitting = true;
      var button = form.querySelector('button[type="submit"]');
      if (button) { button.disabled = true; button.textContent = 'Abrindo WhatsApp…'; }
      function value(id) {
        var field = document.getElementById(id);
        return field ? field.value.trim() : '';
      }
      var details = [
        '*Solicitação de cotação - Minas Sat*', '',
        '*Dados do contato*',
        '• Nome: ' + value('leadName'),
        value('leadPhone') ? '• WhatsApp: ' + value('leadPhone') : '',
        value('leadCity') ? '• Cidade/UF: ' + value('leadCity') : '',
        '', '*Interesse*',
        '• Serviço: ' + value('leadType'),
        value('leadQty') ? '• Quantidade de veículos/itens: ' + value('leadQty') : '',
        value('leadMsg') ? '• Observação: ' + value('leadMsg') : '',
        '', 'Aguardo o retorno da equipe.'
      ].filter(function (line, index, lines) {
        return line !== '' || (lines[index - 1] && lines[index + 1]);
      });
      var message = details.join('\n');
      var url = whatsappUrl(message);
      try { window.sessionStorage.setItem('minasSatPendingMessage', message); } catch (error) { /* Optional retry link. */ }
      var popup = null;
      try {
        popup = window.open('about:blank', '_blank');
        if (popup) {
          popup.opener = null;
          popup.location.href = url;
        }
      } catch (error) {
        if (popup) popup.close();
        popup = null;
      }
      conversionEvent('lead_form_whatsapp', true, function () {
        window.location.href = popup ? '/obrigado.html' : url;
      });
    });
  }
  var support = document.getElementById('supportForm');
  if (support) {
    support.addEventListener('submit', function (event) {
      event.preventDefault();
      var field = document.getElementById('supportName');
      var name = field ? field.value.trim() : '';
      conversionEvent('client_support_click', false);
      var url = whatsappUrl('Olá, sou cliente Minas Sat e preciso de ajuda para acessar minha plataforma.' + (name ? '\nNome: ' + name : ''));
      var popup = null;
      try {
        popup = window.open('about:blank', '_blank');
        if (popup) { popup.opener = null; popup.location.href = url; }
      } catch (error) {
        if (popup) popup.close();
        popup = null;
      }
      if (!popup) window.location.href = url;
    });
  }

  var navigation = document.getElementById('site-navigation');
  var toggle = document.querySelector('.menu-toggle');
  function closeMenu() {
    if (!navigation || !toggle) return;
    navigation.classList.remove('is-open');
    toggle.setAttribute('aria-expanded', 'false');
    toggle.setAttribute('aria-label', 'Abrir menu de navegação');
  }
  if (navigation && toggle) {
    toggle.addEventListener('click', function () {
      var open = navigation.classList.toggle('is-open');
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-label', open ? 'Fechar menu de navegação' : 'Abrir menu de navegação');
    });
    navigation.querySelectorAll('a').forEach(function (link) { link.addEventListener('click', closeMenu); });
    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
        closeMenu();
        toggle.focus();
      }
    });
  }
  function setActiveNav(key) {
    document.querySelectorAll('.nav a[data-nav]').forEach(function (link) {
      var active = link.getAttribute('data-nav') === key;
      link.classList.toggle('active', active);
      if (active) link.setAttribute('aria-current', 'page'); else link.removeAttribute('aria-current');
    });
  }
  var page = document.body.getAttribute('data-page') || 'home';
  setActiveNav(page);
  if (page === 'home' && 'IntersectionObserver' in window) {
    var observer = new window.IntersectionObserver(function (entries) {
      var visible = entries.filter(function (entry) { return entry.isIntersecting; }).sort(function (a, b) { return b.intersectionRatio - a.intersectionRatio; })[0];
      if (visible) setActiveNav(visible.target.id);
      else if (window.scrollY < 250) setActiveNav('home');
    }, { rootMargin: '-28% 0px -58% 0px', threshold: [0.08, 0.18, 0.32] });
    ['servicos', 'produtos', 'atendimento', 'faq'].forEach(function (id) {
      var section = document.getElementById(id);
      if (section) observer.observe(section);
    });
  }
  var year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();

  var cookies = document.getElementById('cookies');
  var accept = document.getElementById('acceptCookies');
  var essential = document.getElementById('essentialCookies');
  var settingsTrigger = null;
  function chooseCookies(choice) {
    cookieChoice = choice;
    storageSet('minasSatCookieChoice', choice);
    storageSet('minasSatCookiesOk', choice === 'all' ? '1' : '');
    if (typeof window.gtag === 'function') window.gtag('consent', 'update', consentValues(choice === 'all'));
    if (cookies) cookies.classList.remove('show');
    if (settingsTrigger) { settingsTrigger.focus(); settingsTrigger = null; }
  }
  if (cookies && accept && essential) {
    if (!currentChoice()) cookies.classList.add('show');
    accept.addEventListener('click', function () { chooseCookies('all'); });
    essential.addEventListener('click', function () { chooseCookies('essential'); });
    document.querySelectorAll('[data-cookie-settings]').forEach(function (button) {
      button.addEventListener('click', function () {
        settingsTrigger = button;
        cookies.classList.add('show');
        essential.focus();
      });
    });
  }
  window.addEventListener('storage', function (event) {
    if (event.key === 'minasSatCookieChoice' && typeof window.gtag === 'function') {
      window.gtag('consent', 'update', consentValues(currentChoice() === 'all'));
    }
  });
  loadGoogleTag();
})();
