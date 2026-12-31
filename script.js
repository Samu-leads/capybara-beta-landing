/* ==========================================================================
   CAPYBARA UPRISING — BETA LANDING PAGE
   Everything you might want to change lives in config.js, not in here.
   ========================================================================== */
/* global CAPY_CONFIG */
(function () {
  'use strict';

  var CONFIG = Object.assign(
    { discordInviteUrl: '', trailerUrl: '', formEndpoint: '' },
    window.CAPY_CONFIG || {}
  );

  var reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ------------------------------------------------------------------------
     Reveal on scroll (page stays visible if this script ever fails to load)
     ------------------------------------------------------------------------ */
  document.documentElement.classList.add('reveal-ready');
  var revealEls = Array.prototype.slice.call(document.querySelectorAll('.reveal'));
  if ('IntersectionObserver' in window && !reducedMotion) {
    var revealObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('in-view');
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.1, rootMargin: '0px 0px -30px 0px' });
    revealEls.forEach(function (el) { revealObserver.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add('in-view'); });
  }

  /* ------------------------------------------------------------------------
     TRAILER / VSL
     Wistia is embedded in index.html behind the existing poster image.
     The poster stays visible until Wistia confirms playback has started.
     ------------------------------------------------------------------------ */
  var trailerUrl = (CONFIG.trailerUrl || '').trim();
  var videoFrame = document.getElementById('video-frame');
  var playBtn = document.getElementById('play-trailer');
  var trailerStatus = document.getElementById('trailer-status');
  var watchTrailerLink = document.getElementById('watch-trailer-link');
  var trailerSection = document.getElementById('trailer');
  var wistiaPlayer = document.getElementById('trailer-player');
  var wistiaReady = false;
  var wistiaPlayRequested = false;
  var trailerKind = wistiaPlayer ? 'wistia' : '';

  function setTrailerLoading(loading) {
    if (!videoFrame) return;
    videoFrame.classList.toggle('is-loading', !!loading);
    videoFrame.setAttribute('data-state', loading ? 'loading' : 'ready');
    if (playBtn) playBtn.disabled = !!loading;
    if (trailerStatus && loading) trailerStatus.textContent = 'Loading trailer';
  }

  function showTrailerError() {
    wistiaPlayRequested = false;
    setTrailerLoading(false);
    if (videoFrame) {
      videoFrame.classList.remove('is-playing');
      videoFrame.setAttribute('data-state', 'error');
    }
    if (trailerStatus) trailerStatus.textContent = 'Trailer could not load. Please try again.';
  }

  function playWistiaTrailer() {
    if (!wistiaPlayer || !videoFrame || videoFrame.classList.contains('is-playing')) return;
    wistiaPlayRequested = true;
    setTrailerLoading(true);
    window.setTimeout(function () {
      if (wistiaPlayRequested && videoFrame && !videoFrame.classList.contains('is-playing')) showTrailerError();
    }, 15000);
    if (!wistiaReady || typeof wistiaPlayer.play !== 'function') return;
    try {
      var playResult = wistiaPlayer.play();
      if (playResult && typeof playResult.catch === 'function') {
        playResult.catch(showTrailerError);
      }
    } catch (err) {
      showTrailerError();
    }
  }

  if (wistiaPlayer) {
    wistiaPlayer.addEventListener('api-ready', function () {
      wistiaReady = true;
      if (wistiaPlayRequested) playWistiaTrailer();
    });
    wistiaPlayer.addEventListener('play', function () {
      wistiaPlayRequested = false;
      setTrailerLoading(false);
      if (videoFrame) {
        videoFrame.classList.add('is-playing');
        videoFrame.setAttribute('data-state', 'playing');
      }
    });
    wistiaPlayer.addEventListener('ended', onTrailerEnded);
    wistiaPlayer.addEventListener('error', showTrailerError);
  }

  function parseVideoUrl(url) {
    var isWeb = /^https?:/i.test(window.location.protocol);
    var yt = url.match(/(?:youtube\.com\/(?:watch\?[^#]*v=|shorts\/|embed\/)|youtu\.be\/)([A-Za-z0-9_-]{11})/);
    if (yt) {
      var ytParams = 'autoplay=1&rel=0&modestbranding=1';
      if (isWeb) ytParams += '&enablejsapi=1&origin=' + encodeURIComponent(window.location.origin);
      return { type: 'iframe', kind: 'youtube', src: 'https://www.youtube-nocookie.com/embed/' + yt[1] + '?' + ytParams };
    }
    var vimeo = url.match(/vimeo\.com\/(?:video\/)?(\d+)/);
    if (vimeo) {
      return { type: 'iframe', kind: 'vimeo', src: 'https://player.vimeo.com/video/' + vimeo[1] + '?autoplay=1&api=1' };
    }
    if (/\.(mp4|webm|mov)(\?|#|$)/i.test(url) || /^assets\//.test(url)) {
      return { type: 'video', kind: 'video', src: url };
    }
    return { type: 'iframe', kind: 'iframe', src: url };
  }

  function loadTrailer() {
    if (wistiaPlayer) {
      playWistiaTrailer();
      return;
    }
    if (!trailerUrl || !videoFrame || videoFrame.classList.contains('is-playing')) return;
    var media = parseVideoUrl(trailerUrl);
    trailerKind = media.kind;
    var node;
    if (media.type === 'video') {
      node = document.createElement('video');
      node.src = media.src;
      node.controls = true;
      node.autoplay = true;
      node.playsInline = true;
      node.setAttribute('playsinline', '');
      node.setAttribute('aria-label', 'Capybara Uprising official trailer');
      node.addEventListener('ended', onTrailerEnded);
    } else {
      node = document.createElement('iframe');
      node.src = media.src;
      node.title = 'Capybara Uprising official trailer';
      node.setAttribute('allow', 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share');
      node.setAttribute('allowfullscreen', '');
      if (media.kind === 'vimeo') {
        node.addEventListener('load', function () {
          try {
            node.contentWindow.postMessage(JSON.stringify({ method: 'addEventListener', value: 'ended' }), '*');
          } catch (err) { /* ignore */ }
        });
      }
      if (media.kind === 'youtube') {
        node.addEventListener('load', function () {
          try {
            node.contentWindow.postMessage(JSON.stringify({ event: 'listening', id: 'capybara-trailer', channel: 'widget' }), '*');
          } catch (err) { /* ignore */ }
        });
      }
    }
    videoFrame.classList.add('is-playing');
    videoFrame.appendChild(node);
  }

  function announceTrailerSoon() {
    if (!trailerStatus || trailerUrl || wistiaPlayer) return;
    trailerStatus.textContent = 'Trailer dropping soon. Join the beta crew and we\u2019ll send it to you first!';
  }

  if (wistiaPlayer || trailerUrl) {
    if (trailerStatus) trailerStatus.textContent = 'Official trailer. Hit play';
    if (playBtn) playBtn.setAttribute('aria-label', 'Play the official trailer');
    if (watchTrailerLink) {
      watchTrailerLink.addEventListener('click', function (e) {
        e.preventDefault();
        if (trailerSection) trailerSection.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'center' });
        window.setTimeout(loadTrailer, reducedMotion ? 0 : 450);
      });
    }
  }
  if (playBtn) {
    playBtn.addEventListener('click', function () {
      if (wistiaPlayer || trailerUrl) loadTrailer();
      else announceTrailerSoon();
    });
  }
  if (watchTrailerLink && !wistiaPlayer && !trailerUrl) {
    watchTrailerLink.addEventListener('click', function () {
      window.setTimeout(announceTrailerSoon, 350);
    });
  }

  /* ------------------------------------------------------------------------
     DISCORD LINK
     Paste your invite in config.js > discordInviteUrl. Until then the button
     sits there as a waiting message.
     ------------------------------------------------------------------------ */
  var discordUrl = (CONFIG.discordInviteUrl || '').trim();
  var discordLink = document.getElementById('discord-link');
  var discordNote = document.getElementById('discord-note');

  function configureDiscord() {
    if (!discordLink) return;
    var valid = /^https?:\/\/\S+/i.test(discordUrl);
    if (valid) {
      discordLink.href = discordUrl;
      discordLink.target = '_blank';
      discordLink.rel = 'noopener noreferrer';
      discordLink.classList.remove('is-off');
      discordLink.removeAttribute('aria-disabled');
      discordLink.textContent = 'Join the official Discord \u2192';
      if (discordNote) discordNote.textContent = 'Come and say hello in the official Discord. Meet the other founding testers and hear the news first.';
    } else {
      discordLink.classList.add('is-off');
      discordLink.setAttribute('aria-disabled', 'true');
      discordLink.removeAttribute('href');
      discordLink.removeAttribute('target');
      discordLink.textContent = 'Discord invite is not ready yet';
      if (discordNote) discordNote.textContent = 'The Discord invite is not ready yet. Please check back soon.';
    }
  }
  configureDiscord();
  if (discordLink) {
    discordLink.addEventListener('click', function (e) {
      if (!/^https?:\/\/\S+/i.test(discordUrl)) e.preventDefault();
    });
  }

  /* ------------------------------------------------------------------------
     SIGN-UP FORM (two steps + success + Discord)
     ------------------------------------------------------------------------ */
  var form = document.getElementById('signup-form');
  if (!form) return;

  var stepNodes = Array.prototype.slice.call(form.querySelectorAll('.form-step'));
  var stepPill = document.getElementById('step-pill');
  var progressFill = document.getElementById('progress-fill');
  var formLegal = document.getElementById('form-legal');
  var formError = document.getElementById('form-error');

  var fName = document.getElementById('f-name');
  var fEmail = document.getElementById('f-email');
  var fSource = document.getElementById('f-source');
  var fPhone = document.getElementById('f-phone');
  var errName = document.getElementById('err-name');
  var errEmail = document.getElementById('err-email');
  var errSource = document.getElementById('err-source');
  var errPhone = document.getElementById('err-phone');

  var toStep2Btn = document.getElementById('to-step-2');
  var submitBtn = document.getElementById('submit-signup');
  var skipBtn = document.getElementById('skip-phone');
  var backBtn = document.getElementById('back-to-step-1');
  var successName = document.getElementById('success-name');
  var successPhoneNote = document.getElementById('success-phone-note');
  var demoNote = document.getElementById('demo-note');

  var currentStep = 1;
  var submitting = false;

  function showStep(n) {
    currentStep = n;
    stepNodes.forEach(function (node) {
      node.hidden = Number(node.getAttribute('data-step')) !== n;
    });
    if (stepPill) {
      stepPill.textContent = n === 1 ? 'STEP 1 OF 2' : (n === 2 ? 'STEP 2 OF 2' : 'YOU\u2019RE IN');
    }
    if (progressFill) {
      progressFill.style.width = n === 1 ? '50%' : '100%';
    }
    if (formLegal) formLegal.hidden = n === 3;
    clearFormError();
  }

  function clearFormError() {
    if (formError) {
      formError.hidden = true;
      formError.textContent = '';
    }
  }

  function showFormError(message) {
    if (!formError) return;
    formError.textContent = message;
    formError.hidden = false;
  }

  function setFieldError(input, msgEl, show) {
    var field = input.closest('.field');
    if (field) field.classList.toggle('has-error', !!show);
    if (msgEl) msgEl.hidden = !show;
    if (show) input.setAttribute('aria-invalid', 'true');
    else input.removeAttribute('aria-invalid');
  }

  function validEmail(value) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value);
  }

  function validateStep1() {
    var ok = true;
    var firstBad = null;

    var nameOk = fName.value.trim().length >= 2;
    setFieldError(fName, errName, !nameOk);
    if (!nameOk) { ok = false; firstBad = firstBad || fName; }

    var emailOk = validEmail(fEmail.value.trim());
    setFieldError(fEmail, errEmail, !emailOk);
    if (!emailOk) { ok = false; firstBad = firstBad || fEmail; }

    var sourceOk = !!fSource.value;
    setFieldError(fSource, errSource, !sourceOk);
    if (!sourceOk) { ok = false; firstBad = firstBad || fSource; }

    if (firstBad) firstBad.focus();
    return ok;
  }

  function validatePhone() {
    var value = fPhone.value.trim();
    if (!value) { setFieldError(fPhone, errPhone, false); return true; }
    var digits = value.replace(/\D/g, '');
    var charsOk = /^[+\d\s().-]+$/.test(value);
    var phoneOk = charsOk && digits.length >= 7 && digits.length <= 15;
    setFieldError(fPhone, errPhone, !phoneOk);
    if (!phoneOk) fPhone.focus();
    return phoneOk;
  }

  // Clear errors as soon as the person starts fixing a field
  [[fName, errName], [fEmail, errEmail], [fSource, errSource], [fPhone, errPhone]].forEach(function (pair) {
    var input = pair[0], msg = pair[1];
    var evt = input.tagName === 'SELECT' ? 'change' : 'input';
    input.addEventListener(evt, function () {
      if (input.value.trim()) setFieldError(input, msg, false);
    });
  });

  toStep2Btn.addEventListener('click', function (e) {
    e.preventDefault();
    if (validateStep1()) {
      showStep(2);
      window.setTimeout(function () { fPhone.focus(); }, 60);
    }
  });

  backBtn.addEventListener('click', function () {
    showStep(1);
    fName.focus();
  });

  skipBtn.addEventListener('click', function () {
    if (submitting) return;
    setFieldError(fPhone, errPhone, false);
    submitSignup('');
  });

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (submitting) return;
    if (currentStep === 1) {
      if (validateStep1()) {
        showStep(2);
        window.setTimeout(function () { fPhone.focus(); }, 60);
      }
      return;
    }
    if (currentStep === 2) {
      if (!validatePhone()) return;
      submitSignup(fPhone.value.trim());
    }
  });

  function isLocalPreview() {
    if (window.location.protocol === 'file:') return true;
    var h = window.location.hostname;
    return h === 'localhost' || h === '127.0.0.1' || h === '::1' || h === '0.0.0.0' || /\.local$/.test(h);
  }

  var submitBtnHTML = submitBtn ? submitBtn.innerHTML : '';

  function setBusy(busy) {
    submitting = busy;
    [toStep2Btn, submitBtn, skipBtn, backBtn, fName, fEmail, fSource, fPhone].forEach(function (el) {
      if (el) el.disabled = busy;
    });
    if (submitBtn) {
      submitBtn.classList.toggle('is-busy', busy);
      if (busy) submitBtn.textContent = 'Saving your spot\u2026';
      else submitBtn.innerHTML = submitBtnHTML;
    }
  }

  function submitSignup(phone) {
    if (submitting) return;
    clearFormError();

    var data = {
      name: fName.value.trim(),
      email: fEmail.value.trim(),
      source: fSource.value,
      phone: (phone || '').trim()
    };
    var honeypot = form.querySelector('input[name="company"]');
    if (honeypot && honeypot.value.trim() !== '') {
      // A bot filled the hidden field: show success and send nothing.
      finishSuccess(data, false, true);
      return;
    }

    var endpoint = (CONFIG.formEndpoint || '').trim();
    var local = isLocalPreview();
    setBusy(true);

    var request;
    var demoMode = false;

    if (endpoint) {
      // Optional override (Formspree, direct Google Apps Script URL, etc.)
      var endpointHeaders = { 'Accept': 'application/json' };
      // Apps Script does not answer CORS preflight, so send its JSON body as plain text
      if (/script\.google\.com/i.test(endpoint)) {
        endpointHeaders['Content-Type'] = 'text/plain;charset=utf-8';
      } else {
        endpointHeaders['Content-Type'] = 'application/json';
      }
      request = fetch(endpoint, {
        method: 'POST',
        headers: endpointHeaders,
        body: JSON.stringify(data)
      });
    } else if (local) {
      // Preview mode on this computer: keep the sign up on this device only
      demoMode = true;
      try {
        var key = 'capybara_beta_preview_signups';
        var list = JSON.parse(window.localStorage.getItem(key) || '[]');
        list.push({
          name: data.name,
          email: data.email,
          source: data.source,
          phone: data.phone,
          at: new Date().toISOString()
        });
        window.localStorage.setItem(key, JSON.stringify(list));
      } catch (err) { /* private browsing: still show success in preview */ }
      request = Promise.resolve({ ok: true });
    } else {
      // Hosted on Vercel: built in serverless function forwards the sign up to Google Sheets
      request = fetch('/api/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify(data)
      });
    }

    request
      .then(function (res) {
        if (!res || !res.ok) throw new Error('Sign up request failed (' + (res ? res.status : 'no response') + ')');
        finishSuccess(data, demoMode, false);
      })
      .catch(function (err) {
        setBusy(false);
        showFormError('Something went wrong sending your sign up. Please try again in a moment.');
        if (window.console && console.error) console.error(err);
      });
  }

  function finishSuccess(data, demoMode, silent) {
    // Meta Pixel Lead: only a real successful sign up.
    // Honeypot calls pass silent=true; local preview passes demoMode=true.
    if (!demoMode && !silent && typeof window.fbq === 'function') {
      window.fbq('track', 'Lead');
    }
    setBusy(false);
    signedUp = true;
    hidePopup();
    sessionSet('capy_scroll_prompt', 'signed-up');
    sessionSet('capy_trailer_prompt', 'signed-up');
    var first = (data.name || 'founder').split(/\s+/)[0];
    if (successName) successName.textContent = first || 'founder';
    if (successPhoneNote) successPhoneNote.hidden = !data.phone;
    if (demoNote) demoNote.hidden = !demoMode;
    configureDiscord();
    showStep(3);
    var card = form.closest('.form-card');
    if (card && !silent) {
      window.setTimeout(function () {
        card.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'nearest' });
      }, 80);
    }
  }

  /* ------------------------------------------------------------------------
     SIGN-UP POPUP
     Appears once per visit:
       - after scrolling a good way down the page, or
       - straight away when the trailer finishes.
     It never appears if the person has already signed up.
     ------------------------------------------------------------------------ */
  var popup = document.getElementById('beta-popup');
  var popupTitle = document.getElementById('popup-title');
  var popupText = document.getElementById('popup-text');
  var popupCtaLabel = document.getElementById('popup-cta-label');
  var popupCta = document.getElementById('popup-cta');
  var popupOpen = false;
  var signedUp = false;
  var lastFocusBeforePopup = null;

  var POPUP_COPY = {
    scroll: {
      title: 'Before you keep scrolling\u2026',
      html: 'Claim your <strong>free beta testing spot</strong>. Only <strong>200</strong> founding testers will ever get in, and the demo drops in <strong>February</strong>.',
      cta: 'Claim my free spot'
    },
    trailer: {
      title: 'Enjoyed the trailer? Your turn.',
      html: 'You\u2019ve seen the uprising. Now help shape it. Claim one of only <strong>200</strong> beta spots and play the <strong>February</strong> demo before anyone else.',
      cta: 'Claim my beta spot'
    }
  };

  function sessionGet(key) {
    try { return window.sessionStorage.getItem(key); } catch (err) { return null; }
  }
  function sessionSet(key, value) {
    try { window.sessionStorage.setItem(key, value); } catch (err) { /* ignore */ }
  }

  function showPopup(reason) {
    if (!popup || popupOpen || signedUp) return;
    var copy = POPUP_COPY[reason] || POPUP_COPY.scroll;
    if (popupTitle) popupTitle.textContent = copy.title;
    if (popupText) popupText.innerHTML = copy.html;
    if (popupCtaLabel) popupCtaLabel.textContent = copy.cta;
    lastFocusBeforePopup = document.activeElement;
    popup.hidden = false;
    popupOpen = true;
    document.body.classList.add('popup-open');
    window.setTimeout(function () {
      if (popupCta) popupCta.focus();
    }, 60);
  }

  function hidePopup() {
    if (!popup || !popupOpen) return;
    popup.hidden = true;
    popupOpen = false;
    document.body.classList.remove('popup-open');
    if (lastFocusBeforePopup && lastFocusBeforePopup.focus && document.contains(lastFocusBeforePopup)) {
      try { lastFocusBeforePopup.focus({ preventScroll: true }); } catch (err) { /* ignore */ }
    }
  }

  if (popup) {
    Array.prototype.slice.call(popup.querySelectorAll('[data-popup-close]')).forEach(function (el) {
      el.addEventListener('click', hidePopup);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && popupOpen) hidePopup();
    });
    if (popupCta) {
      popupCta.addEventListener('click', function () {
        hidePopup();
        var formTarget = document.getElementById('beta-form') || document.getElementById('signup-form');
        if (formTarget) formTarget.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'start' });
        if (currentStep === 1) {
          window.setTimeout(function () {
            if (fName && !fName.disabled) {
              try { fName.focus({ preventScroll: true }); } catch (err) { fName.focus(); }
            }
          }, reducedMotion ? 0 : 600);
        }
      });
    }
  }

  // After the trailer finishes -> straight to the sign-up popup
  function onTrailerEnded() {
    if (signedUp || popupOpen || currentStep !== 1) return;
    if (sessionGet('capy_trailer_prompt')) return;
    sessionSet('capy_trailer_prompt', '1');
    showPopup('trailer');
  }

  window.addEventListener('message', function (event) {
    var origin = event.origin || '';
    if (!/^https:\/\/(www\.)?(youtube(-nocookie)?\.com|player\.vimeo\.com)$/.test(origin)) return;
    var data = event.data;
    if (typeof data === 'string') {
      try { data = JSON.parse(data); } catch (err) { return; }
    }
    if (!data || typeof data !== 'object') return;
    var ended =
      (data.event === 'onStateChange' && data.info === 0) ||
      (data.event === 'infoDelivery' && data.info && data.info.playerState === 0) ||
      data.event === 'ended' ||
      data.event === 'videoEnded';
    if (ended) onTrailerEnded();
  });

  // When the "Three steps to founding status" section scrolls into view ->
  // the "before you keep scrolling" popup.
  function maybeScrollPopup() {
    if (signedUp || popupOpen || currentStep !== 1) return;
    if (sessionGet('capy_scroll_prompt')) return;
    var vh = window.innerHeight || document.documentElement.clientHeight || 800;
    var formCard = document.getElementById('beta-form');
    if (formCard) {
      var formRect = formCard.getBoundingClientRect();
      if (formRect.top < vh * 0.75 && formRect.bottom > 0) {
        // They've already reached the form: no need to interrupt.
        sessionSet('capy_scroll_prompt', 'reached-form');
        return;
      }
    }
    var howSection = document.getElementById('how');
    if (!howSection) return;
    var trigger = howSection.querySelector('.section-head') || howSection;
    var rect = trigger.getBoundingClientRect();
    if (rect.top < vh * 0.78 && rect.bottom > vh * 0.05) {
      sessionSet('capy_scroll_prompt', '1');
      showPopup('scroll');
    }
  }

  var scrollTicking = false;
  window.addEventListener('scroll', function () {
    if (scrollTicking) return;
    scrollTicking = true;
    window.requestAnimationFrame(function () {
      scrollTicking = false;
      maybeScrollPopup();
    });
  }, { passive: true });
  window.addEventListener('resize', maybeScrollPopup);

  // Clicking any "join the beta" / "claim" button means they're heading to the form:
  // no scroll popup needed.
  Array.prototype.slice.call(document.querySelectorAll('a[href="#beta-form"], a[href="#join"]')).forEach(function (link) {
    link.addEventListener('click', function () {
      sessionSet('capy_scroll_prompt', 'clicked-cta');
    });
  });

  // Start on step 1 with the right progress state
  showStep(1);

  // Catch the case where the page opens already scrolled (for example a #how link)
  window.requestAnimationFrame(maybeScrollPopup);

  /* ------------------------------------------------------------------------
     FAQ: only one answer open at a time
     ------------------------------------------------------------------------ */
  var faqItems = Array.prototype.slice.call(document.querySelectorAll('.faq details'));
  faqItems.forEach(function (item) {
    item.addEventListener('toggle', function () {
      if (item.open) {
        faqItems.forEach(function (other) {
          if (other !== item) other.open = false;
        });
      }
    });
  });
})();
