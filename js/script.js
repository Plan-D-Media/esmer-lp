/* ==========================================================================
   ESMER Skin & Wellness - Google Ads landing page
   All page behaviour. Plain vanilla JavaScript: no framework, no library,
   no build step. Motion lives in css/style.css (pure CSS).

   --------------------------------------------------------------------------
   SETUP: WHAT TO EDIT BEFORE GOING LIVE
   --------------------------------------------------------------------------
   1. CONFIG below is the only block you need to touch in this file.
        LEAD_WEBHOOK_URL  the agency's Google Apps Script sheet webhook.
                          Live deployment (both forms post here):
                            https://script.google.com/macros/s/AKfycbx0Od1rp_0fIZYVs7-fnE2TFhuF5hIETn57CojRtS9E6EC7NyDPlqg0KPJ0NS2GBT9V/exec
                          Each lead is appended to the "Leads" sheet of the
                          bound spreadsheet, and the notification email goes
                          out from plandleadtest@gmail.com (the Google account
                          that owns the script).
                          The webhook answers with JSON:
                            { "ok": true }
                            { "ok": false, "error": "invalid" | "no_consent" | "server" }
                          Only { "ok": true } shows the success card and
                          pushes form_submit. Anything else - an error reply,
                          a network failure, a reply that is not JSON - keeps
                          the "please call 033 6902 1000" message, so a lead
                          is never counted twice or lost silently.
                          AFTER ANY CHANGE TO THE APPS SCRIPT: redeploy it as
                          a NEW VERSION (Deploy > Manage deployments > edit >
                          Version: New version). Saving the code alone does
                          nothing to the live /exec URL - the old version
                          keeps answering. Keep the same deployment so the URL
                          above stays valid; a brand-new deployment gives a
                          new URL that must be pasted into CONFIG.
                          If this is ever blanked out, the form will NOT send
                          and the visitor is asked to call instead.
        THANKYOU_URL      where a successful lead is sent. Every accepted
                          submission, from BOTH forms, redirects here - it is
                          the Google Ads / GA4 conversion page. It must stay
                          noindex (thank-you.html already is), or it can rank,
                          collect visits from people who never filled the
                          form, and inflate the conversion count.
                          Relative to index.html, so a subfolder install keeps
                          working. Change it only if the file is renamed or
                          moved; a full https:// URL is fine too.
        OTP_ENABLED       leave false until an SMS provider is wired up.
                          While false the form submits without a code,
                          otp_verified is sent as "false", and the
                          "one-time code" sentence is hidden, so the page
                          never claims a check it does not perform.
        OTP_SEND_URL      POST { mobile }        -> { ok: true }
        OTP_VERIFY_URL    POST { mobile, code }  -> { ok: true }
                          Both must be your own server endpoint. The SMS
                          provider's API key is a server-side secret and must
                          never appear in this file.
        PHONE / WHATSAPP  used to keep every tel: and wa.me href in step.
                          The visible phone numbers are text in index.html:
                          if the number changes, update them there too.
        PRIVACY_URL / TERMS_URL  live pages on esmerskin.com.

   2. index.html: replace GTM-XXXXXXX with the live container ID. It appears
      twice - the <script> in <head> and the <noscript> iframe after <body>.

   3. Logo: the header and footer show images/esmerlogo.webp. That file is
      dark ink on transparency and both grounds are charcoal, so .brand-logo
      forces it to white with filter: brightness(0) invert(1). ESMER also
      publish a dark-ground file, but it is 180x64 against this one's 238x81
      and renders softer at the same height, so it is not used.
      The original type wordmark is kept in a comment beside each logo.

   --------------------------------------------------------------------------
   DEPLOY
   --------------------------------------------------------------------------
   Static files, no build. Upload index.html, css/, js/ and images/ to the
   host, keeping the folder structure. Works from a subfolder as well as a
   domain root, because every path is relative.

   --------------------------------------------------------------------------
   LEADS SHEET: COLUMN ORDER
   --------------------------------------------------------------------------
   The webhook receives an application/x-www-form-urlencoded POST. Give the
   sheet this header row, in this order, so the fields line up:

     submitted_at | name | mobile | concern | timing | plan | form_id |
     consent | otp_verified | page_url | utm_source | utm_medium |
     utm_campaign | utm_term | utm_content | gclid | gbraid | wbraid |
     fbclid | user_agent

   Notes for the webhook owner:
     - timing is its own column on purpose. Sales calls "Within the next
       2-3 days" and "This week" first.
     - submitted_at is ISO 8601 with the +05:30 offset (IST).
     - consent is "true" only when the box was ticked; it is required, so a
       lead can never arrive without it.
     - plan is filled only when the visitor came from a seasonal plan button.
     - otp_verified is "false" while OTP_ENABLED is false.

   --------------------------------------------------------------------------
   TRACKING: GTM TRIGGERS TO CREATE
   --------------------------------------------------------------------------
   The page pushes these to dataLayer. Create one Custom Event trigger per
   event name, then attach tags:

     form_submit      {form_id, concern, timing, plan}
                      Pushed from THIS page the moment the webhook accepts
                      the lead, just before the redirect to thank-you.html.
                      -> GA4 event "generate_lead"
                      -> Meta Pixel "Lead"
     lead_confirmed   {form_id, concern, timing, plan}
                      Pushed by thank-you.html on load. Same detail, one
                      navigation later.
                      -> Google Ads conversion (primary, "Submit lead form")

     ATTACH THE GOOGLE ADS CONVERSION TO ONE OF THOSE TWO, NEVER BOTH.
     They describe the same lead. Wiring the same conversion action to
     form_submit AND lead_confirmed (or to a Page View on /thank-you.html)
     double-counts every lead and halves the reported cost per lead.
     lead_confirmed is the safer of the two: a page load is harder to lose
     than a push that races a navigation.
     call_click       {location}
                      -> Google Ads conversion (secondary)
                      -> GA4 event "call_click"; Meta Pixel "Contact"
     whatsapp_click   {location}
                      -> Google Ads conversion (secondary)
                      -> GA4 event "whatsapp_click"; Meta Pixel "Contact"
     plan_tab         {plan}
                      -> GA4 engagement event only. Not a conversion.

   Create dataLayer variables for form_id, concern, timing, plan and location
   to pass them through. Keep call and WhatsApp as separate conversion
   actions from the form so cost per lead stays readable per channel.
   ========================================================================== */

(function () {
  'use strict';

  /* ======================================================================
     CONFIG - the only block to edit
     ====================================================================== */
  var CONFIG = {
    LEAD_WEBHOOK_URL: 'https://script.google.com/macros/s/AKfycbx0Od1rp_0fIZYVs7-fnE2TFhuF5hIETn57CojRtS9E6EC7NyDPlqg0KPJ0NS2GBT9V/exec',
    THANKYOU_URL: 'thank-you.html',
    OTP_ENABLED: false,
    OTP_SEND_URL: '',
    OTP_VERIFY_URL: '',
    PHONE: '+913369021000',
    WHATSAPP: '919147770234',
    PRIVACY_URL: 'https://esmerskin.com/privacy-policy/',
    TERMS_URL: 'https://esmerskin.com/terms-and-conditions/'
  };

  /* ======================================================================
     Helpers
     ====================================================================== */
  var $  = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };

  var reduceMotion = function () {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  };

  window.dataLayer = window.dataLayer || [];
  var push = function (payload) { window.dataLayer.push(payload); };

  /* Restart a CSS entrance animation on an element */
  var replay = function (el, cls) {
    if (!el || reduceMotion()) return;
    el.classList.remove(cls);
    void el.offsetWidth;          // force reflow so the animation re-runs
    el.classList.add(cls);
  };

  /* ISO 8601 timestamp in IST, e.g. 2026-12-12T18:40:05+05:30 */
  var istTimestamp = function () {
    var now = new Date();
    var ist = new Date(now.getTime() + (330 + now.getTimezoneOffset()) * 60000);
    var p = function (n) { return String(n).length < 2 ? '0' + n : String(n); };
    return ist.getFullYear() + '-' + p(ist.getMonth() + 1) + '-' + p(ist.getDate()) +
           'T' + p(ist.getHours()) + ':' + p(ist.getMinutes()) + ':' + p(ist.getSeconds()) +
           '+05:30';
  };

  /* 10 digits starting 6-9. Accepts and strips +91, 91, 0, spaces, dashes. */
  var normaliseMobile = function (raw) {
    var d = String(raw || '').replace(/\D/g, '');
    if (d.length === 12 && d.indexOf('91') === 0) d = d.slice(2);
    else if (d.length === 13 && d.indexOf('091') === 0) d = d.slice(3);
    else if (d.length === 11 && d.charAt(0) === '0') d = d.slice(1);
    return d;
  };
  var isMobileValid = function (digits) { return /^[6-9]\d{9}$/.test(digits); };

  /* ======================================================================
     1. Keep links in step with CONFIG
     ====================================================================== */
  function syncConfigLinks() {
    $$('a[href^="tel:"]').forEach(function (a) { a.href = 'tel:' + CONFIG.PHONE; });

    // Rewrite the number but keep each link's own ?text= opening message
    $$('a[href*="wa.me/"]').forEach(function (a) {
      a.href = a.href.replace(/wa\.me\/\d+/, 'wa.me/' + CONFIG.WHATSAPP);
    });

    $$('[data-privacy-link]').forEach(function (a) { a.href = CONFIG.PRIVACY_URL; });
    $$('[data-terms-link]').forEach(function (a) { a.href = CONFIG.TERMS_URL; });
  }

  /* ======================================================================
     2. Attribution: capture on landing, keep for the session
     ====================================================================== */
  var ATTR_KEYS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term',
                   'utm_content', 'gclid', 'gbraid', 'wbraid', 'fbclid'];
  var ATTR_STORE = 'esmer_attr';

  function captureAttribution() {
    var stored = {};
    try { stored = JSON.parse(sessionStorage.getItem(ATTR_STORE) || '{}'); } catch (e) { stored = {}; }

    var params = new URLSearchParams(window.location.search);
    var sawNew = false;
    ATTR_KEYS.forEach(function (key) {
      var v = params.get(key);
      if (v) { stored[key] = v; sawNew = true; }
    });

    if (sawNew) {
      try { sessionStorage.setItem(ATTR_STORE, JSON.stringify(stored)); } catch (e) { /* private mode */ }
    }
    return stored;
  }

  var attribution = captureAttribution();

  function fillHiddenFields(form) {
    var set = function (name, value) {
      var el = form.elements[name];
      if (el) el.value = value;
    };
    set('page_url', window.location.href);
    ATTR_KEYS.forEach(function (k) { set(k, attribution[k] || ''); });
    set('otp_verified', 'false');   // becomes true only after a verified code
  }

  /* ======================================================================
     3. Hero "Book a Consultation": the hero form on desktop, #enquire on
        mobile (where the form sits far below the fold)
     ====================================================================== */
  function syncHeroBookTarget() {
    var link = $('[data-hero-book]');
    if (!link) return;
    var desktop = window.matchMedia('(min-width: 761px)').matches;
    link.setAttribute('href', desktop ? '#hero-form' : '#enquire');
  }

  /* ======================================================================
     4. Seasonal plan tabs - full ARIA tabs pattern
     ====================================================================== */
  function initPlanTabs() {
    var tabs = $$('[role="tab"]', $('[role="tablist"]'));
    if (!tabs.length) return;

    var panels = tabs.map(function (tab) {
      return document.getElementById(tab.getAttribute('aria-controls'));
    });

    function select(index, moveFocus) {
      tabs.forEach(function (tab, i) {
        var on = i === index;
        tab.setAttribute('aria-selected', on ? 'true' : 'false');
        tab.tabIndex = on ? 0 : -1;
        if (panels[i]) panels[i].hidden = !on;
      });

      var panel = panels[index];
      if (panel) {
        // Panel re-enters with the fade-rise; the photo gets the Ken Burns settle
        replay($('.plan-body', panel), 'in');
        replay($('.plan-meta', panel), 'in');
        replay($('.kb', panel), 'kb');
      }

      if (moveFocus) tabs[index].focus();

      push({ event: 'plan_tab', plan: tabs[index].getAttribute('data-plan') || '' });
    }

    tabs.forEach(function (tab, i) {
      tab.addEventListener('click', function () { select(i, false); });

      tab.addEventListener('keydown', function (e) {
        var last = tabs.length - 1;
        var next = null;
        if (e.key === 'ArrowRight') next = i === last ? 0 : i + 1;
        else if (e.key === 'ArrowLeft') next = i === 0 ? last : i - 1;
        else if (e.key === 'Home') next = 0;
        else if (e.key === 'End') next = last;
        if (next === null) return;
        e.preventDefault();
        select(next, true);
      });
    });
  }

  /* ======================================================================
     5. Technology rail - native scroll snap, prev/next by one card
     ====================================================================== */
  function initRail() {
    var rail = $('.rail');
    if (!rail) return;

    var step = function (direction) {
      rail.scrollBy({
        left: direction * 320,
        behavior: reduceMotion() ? 'instant' : 'smooth'
      });
    };

    var prev = $('[data-rail-prev]');
    var next = $('[data-rail-next]');
    if (prev) prev.addEventListener('click', function () { step(-1); });
    if (next) next.addEventListener('click', function () { step(1); });
  }

  /* ======================================================================
     5b. Reviews slider - native scroll snap, prev/next, dots, autoplay
     Same technique as the technology rail: no library, no marquee. The card
     count lives in the HTML and in one CSS flex-basis, so adding reviews
     needs no change here.

     Autoplay is a single setTimeout chain, never an interval: every state
     change re-runs schedule(), which clears the pending timer and sets a new
     one only if nothing is blocking. That way there is only ever one timer
     alive and "paused" is derived, not tracked in a second flag.
     ====================================================================== */
  function initReviewRail() {
    var rail = $('[data-review-rail]');
    if (!rail) return;

    var cards = $$('.review-card', rail);
    if (!cards.length) return;

    var prev    = $('[data-reviews-prev]');
    var next    = $('[data-reviews-next]');
    var dotsBox = $('[data-review-dots]');
    var dots    = [];

    /* One card plus one gap. Measured, not assumed, so it stays right at
       every breakpoint and after a resize. */
    var cardStep = function () {
      if (cards.length > 1) return cards[1].offsetLeft - cards[0].offsetLeft;
      return cards[0].offsetWidth;
    };

    var maxScroll = function () { return rail.scrollWidth - rail.clientWidth; };
    var overflows = function () { return maxScroll() > 2; };

    var scrollTo = function (left) {
      rail.scrollTo({ left: left, behavior: reduceMotion() ? 'instant' : 'smooth' });
    };

    var step = function (direction) {
      rail.scrollBy({
        left: direction * cardStep(),
        behavior: reduceMotion() ? 'instant' : 'smooth'
      });
    };

    if (dotsBox) {
      cards.forEach(function (card, i) {
        var dot = document.createElement('button');
        dot.type = 'button';
        dot.className = 'review-dot';
        dot.setAttribute('aria-label', 'Go to review ' + (i + 1));
        dot.addEventListener('click', function () {
          scrollTo(card.offsetLeft - cards[0].offsetLeft);
          noteInteraction();
        });
        dotsBox.appendChild(dot);
        dots.push(dot);
      });
    }

    var sync = function () {
      var endReached = rail.scrollLeft >= maxScroll() - 2;
      var index = endReached
        ? cards.length - 1
        : Math.round(rail.scrollLeft / cardStep());

      if (index < 0) index = 0;
      if (index > cards.length - 1) index = cards.length - 1;

      dots.forEach(function (dot, i) {
        if (i === index) dot.setAttribute('aria-current', 'true');
        else dot.removeAttribute('aria-current');
      });

      if (prev) prev.disabled = rail.scrollLeft <= 2;
      if (next) next.disabled = endReached;

      /* Nothing to scroll: the dots would be a row of dead controls. */
      if (dotsBox) dotsBox.hidden = !overflows();
    };

    /* ---- autoplay -------------------------------------------------- */

    var SLIDE_MS       = 5000;   // one card every 5s
    var INTERACTION_MS = 8000;   // hands-off window after the visitor acts

    var section = rail.closest ? rail.closest('.s-reviews') : null;
    var toggle  = $('[data-reviews-toggle]');

    var timer        = null;
    var userPaused   = false;    // sticky: only the play button clears it
    var pointerOver  = false;
    var focusInside  = false;
    var onScreen     = false;
    var suspendUntil = 0;        // timestamp; set by any manual interaction

    /* Reduced motion never autoplays, and neither does a rail whose cards all
       fit: there would be nothing to scroll to. */
    var canAutoplay = function () {
      return !reduceMotion() && cards.length > 1 && overflows();
    };

    var blocked = function () {
      return !canAutoplay() || userPaused || pointerOver ||
             focusInside || !onScreen || document.hidden;
    };

    var stopTimer = function () {
      if (timer) { window.clearTimeout(timer); timer = null; }
    };

    var syncToggle = function () {
      if (!toggle) return;
      toggle.hidden = !cards.length || !overflows();
      /* Under reduced motion the control is shown but inert, so it never
         offers to start something the visitor has asked not to see. */
      toggle.disabled = reduceMotion();
      var paused = userPaused || reduceMotion();
      toggle.setAttribute('aria-pressed', paused ? 'true' : 'false');
      toggle.setAttribute('aria-label', paused ? 'Play reviews' : 'Pause reviews');
    };

    var schedule = function () {
      stopTimer();
      if (!blocked()) {
        var remaining = suspendUntil - Date.now();
        timer = window.setTimeout(tick, remaining > 0 ? remaining : SLIDE_MS);
      }
      /* Autoplaying: silence the region, or a screen reader narrates it every
         5s. Paused: let it announce, since the visitor is driving. */
      rail.setAttribute('aria-live', timer ? 'off' : 'polite');
      syncToggle();
    };

    function tick() {
      timer = null;
      if (blocked()) { schedule(); return; }
      if (rail.scrollLeft >= maxScroll() - 2) scrollTo(0);   // loop to the first
      else step(1);
      schedule();
    }

    /* Any manual use buys the visitor INTERACTION_MS of stillness. */
    var noteInteraction = function () {
      suspendUntil = Date.now() + INTERACTION_MS;
      schedule();
    };

    /* ---- wiring ------------------------------------------------------ */

    if (prev) prev.addEventListener('click', function () { step(-1); noteInteraction(); });
    if (next) next.addEventListener('click', function () { step(1); noteInteraction(); });

    if (toggle) {
      toggle.addEventListener('click', function () {
        if (reduceMotion()) return;
        userPaused = !userPaused;
        schedule();
      });
    }

    rail.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight') { e.preventDefault(); step(1); noteInteraction(); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); step(-1); noteInteraction(); }
    });

    /* Mouse only. On touch, pointerenter fires on tap and the matching
       pointerleave is not guaranteed, which would leave the rail hovered
       for good and autoplay dead on phones. Touch is covered below by the
       INTERACTION_MS window instead. */
    var hover = function (over) {
      return function (e) {
        if (e.pointerType && e.pointerType !== 'mouse') return;
        pointerOver = over;
        schedule();
      };
    };
    rail.addEventListener('pointerenter', hover(true));
    rail.addEventListener('pointerleave', hover(false));

    /* Touch and drag both start with a pointerdown on the rail. */
    rail.addEventListener('pointerdown', noteInteraction);
    rail.addEventListener('touchstart', noteInteraction, { passive: true });

    /* Focus inside the section pauses it, with one carve-out: the rail's own
       controls. A mouse click leaves focus sitting on the button that was
       pressed, so counting those would stop the rail for good after a single
       click on Next - and the play button could never restart it. Using them
       already buys INTERACTION_MS of stillness, which is the real intent. */
    var isOwnControl = function (el) {
      if (!el) return false;
      if (el === toggle || el === prev || el === next) return true;
      return !!(el.classList && el.classList.contains('review-dot'));
    };
    var focusPauses = function (el) {
      return !!(el && section && section.contains(el) && !isOwnControl(el));
    };

    if (section) {
      section.addEventListener('focusin', function (e) {
        focusInside = focusPauses(e.target);
        schedule();
      });
      section.addEventListener('focusout', function (e) {
        focusInside = focusPauses(e.relatedTarget);
        schedule();
      });
    }

    document.addEventListener('visibilitychange', schedule);

    if (section && window.IntersectionObserver) {
      new window.IntersectionObserver(function (entries) {
        entries.forEach(function (entry) { onScreen = entry.isIntersecting; });
        schedule();
      }, { threshold: 0.2 }).observe(section);
    } else {
      onScreen = true;                      // no observer: treat it as visible
    }

    /* One sync per frame while scrolling, instead of one per scroll event.
       passive: true tells the browser this handler will never preventDefault,
       so it can commit the scroll without waiting on JS. */
    var queued = false;
    rail.addEventListener('scroll', function () {
      if (queued) return;
      queued = true;
      window.requestAnimationFrame(function () { queued = false; sync(); });
    }, { passive: true });

    /* Resize fires in bursts; coalesce to one measure per frame. */
    var resizeQueued = false;
    window.addEventListener('resize', function () {
      if (resizeQueued) return;
      resizeQueued = true;
      window.requestAnimationFrame(function () {
        resizeQueued = false;
        sync();
        schedule();
      });
    }, { passive: true });

    sync();
    schedule();
  }

  /* ======================================================================
     6. Seasonal plan buttons -> final form, with concern and plan preset
     ====================================================================== */
  function initPlanEnquiry() {
    var form = $('#final-form');

    $$('[data-plan-enquire]').forEach(function (link) {
      link.addEventListener('click', function (e) {
        if (!form) return;              // no form: let the anchor do its job
        e.preventDefault();

        var concern = link.getAttribute('data-concern') || '';
        var plan = link.getAttribute('data-plan') || '';

        var concernField = form.elements.concern;
        if (concernField && concern) {
          var matched = Array.prototype.some.call(concernField.options, function (opt) {
            if (opt.value === concern || opt.text === concern) {
              concernField.value = opt.value || opt.text;
              return true;
            }
            return false;
          });
          if (matched) clearFieldError(form, 'concern');
        }

        var planField = form.elements.plan;
        if (planField) planField.value = plan;

        var target = document.getElementById('enquire');
        if (target) {
          target.scrollIntoView({ behavior: reduceMotion() ? 'auto' : 'smooth', block: 'start' });
        }
        // Focus the first field without fighting the scroll
        var nameField = form.elements.name;
        if (nameField) {
          window.setTimeout(function () {
            try { nameField.focus({ preventScroll: true }); } catch (err) { nameField.focus(); }
          }, reduceMotion() ? 0 : 500);
        }
      });
    });
  }

  /* ======================================================================
     7. Call and WhatsApp tracking
        form_submit is pushed from the submit handler instead, so it only
        counts leads the webhook actually accepted.
     ====================================================================== */
  function initClickTracking() {
    document.addEventListener('click', function (e) {
      var el = e.target.closest ? e.target.closest('[data-track]') : null;
      if (!el) return;

      var kind = el.getAttribute('data-track');
      if (kind !== 'call_click' && kind !== 'whatsapp_click') return;

      push({ event: kind, location: el.getAttribute('data-location') || '' });
    });
  }

  /* ======================================================================
     8. Forms: validation, spam guards, OTP, submit
     ====================================================================== */
  var MIN_DWELL_MS = 3000;   // a real visitor needs longer than this
  var formState = new Map();

  function errorNode(form, field) {
    return form.querySelector('[data-error-for="' + field + '"]');
  }

  function setFieldError(form, field, message) {
    var node = errorNode(form, field);
    if (node) node.textContent = message;
    var input = form.elements[field];
    if (input && input.setAttribute) input.setAttribute('aria-invalid', 'true');
  }

  function clearFieldError(form, field) {
    var node = errorNode(form, field);
    if (node) node.textContent = '';
    var input = form.elements[field];
    if (input && input.removeAttribute) input.removeAttribute('aria-invalid');
  }

  function formMessage(form, message) {
    var state = formState.get(form);
    if (!state.messageNode) {
      var node = document.createElement('p');
      node.className = 'field-error form-message';
      node.setAttribute('role', 'alert');
      form.querySelector('.form-submit').insertAdjacentElement('afterend', node);
      state.messageNode = node;
    }
    state.messageNode.textContent = message || '';
  }

  function validate(form) {
    var errors = [];
    ['name', 'mobile', 'concern', 'timing', 'consent'].forEach(function (f) { clearFieldError(form, f); });

    var name = (form.elements.name.value || '').trim();
    if (!name) errors.push(['name', 'Please enter your name.']);
    else if (name.length < 2 || name.length > 60) errors.push(['name', 'Please use between 2 and 60 characters.']);

    var mobileRaw = form.elements.mobile.value || '';
    var mobile = normaliseMobile(mobileRaw);
    if (!mobileRaw.trim()) errors.push(['mobile', 'Please enter your mobile number.']);
    else if (!isMobileValid(mobile)) errors.push(['mobile', 'Please enter a 10-digit Indian mobile number.']);

    if (!form.elements.concern.value) errors.push(['concern', 'Please choose a concern.']);
    if (!form.elements.timing.value) errors.push(['timing', 'Please choose a preferred timing.']);
    if (!form.elements.consent.checked) errors.push(['consent', 'Please accept the privacy policy so we can contact you.']);

    errors.forEach(function (pair) { setFieldError(form, pair[0], pair[1]); });

    if (errors.length) {
      var first = form.elements[errors[0][0]];
      if (first && first.focus) first.focus();
      return null;
    }
    return { name: name, mobile: mobile };
  }

  function leadBody(form, clean) {
    var state = formState.get(form);
    var get = function (n) { return (form.elements[n] && form.elements[n].value) || ''; };

    // Order matches the sheet header documented at the top of this file
    var body = new URLSearchParams();
    body.set('submitted_at', istTimestamp());
    body.set('name', clean.name);
    body.set('mobile', clean.mobile);
    body.set('concern', get('concern'));
    body.set('timing', get('timing'));
    body.set('plan', get('plan'));
    body.set('form_id', get('form_id'));
    body.set('consent', form.elements.consent.checked ? 'true' : 'false');
    body.set('otp_verified', state.otpVerified ? 'true' : 'false');
    body.set('page_url', window.location.href);
    ATTR_KEYS.forEach(function (k) { body.set(k, attribution[k] || ''); });
    body.set('user_agent', navigator.userAgent);
    return body;
  }

  /* How long a successful submit may wait for GTM before the redirect
     happens anyway. Long enough for a container to fire its tags, short
     enough that nobody sits looking at a finished form. */
  var REDIRECT_MAX_MS = 1200;

  /* The lead detail the thank-you page prints and pushes to dataLayer.
     It travels in sessionStorage, NOT in the query string, on purpose: the
     name is personal and the concern is health information, and anything in
     the URL would end up in GA4's page-path reports and in server logs.
     Same origin, one navigation, so sessionStorage always survives the hop. */
  var LEAD_STORE = 'esmer_lead';

  function rememberLead(form, clean) {
    var get = function (n) { return (form.elements[n] && form.elements[n].value) || ''; };
    try {
      sessionStorage.setItem(LEAD_STORE, JSON.stringify({
        name: clean.name,
        form_id: get('form_id'),
        concern: get('concern'),
        timing: get('timing'),
        plan: get('plan')
      }));
    } catch (e) { /* private mode: the page falls back to generic copy */ }
  }

  function showSuccess(form) {
    var fields = form.querySelector('[data-form-fields]');
    var success = form.querySelector('[data-form-success]');
    if (fields) fields.hidden = true;
    if (success) success.setAttribute('data-active', 'true');
    var title = form.querySelector('.form-title');
    if (title) title.hidden = true;
  }

  function sendLead(form, clean) {
    var state = formState.get(form);
    var button = form.querySelector('.form-submit');
    var label = form.querySelector('[data-submit-label]');

    state.locked = true;
    button.disabled = true;
    if (label) label.textContent = 'Sending...';
    formMessage(form, '');

    if (!CONFIG.LEAD_WEBHOOK_URL) {
      console.warn('[ESMER] CONFIG.LEAD_WEBHOOK_URL is empty - this lead was NOT sent. ' +
                   'Set it in js/script.js before going live.');
      state.locked = false;
      button.disabled = false;
      if (label) label.textContent = 'Book a Consultation';
      formMessage(form, 'We could not send your request just now. Please call 033 6902 1000.');
      return;
    }

    // Honour the minimum time-to-submit without ever turning a real
    // visitor away: wait out the remainder instead of rejecting.
    var waited = Date.now() - state.startedAt;
    var delay = Math.max(0, MIN_DWELL_MS - waited);

    window.setTimeout(function () {
      fetch(CONFIG.LEAD_WEBHOOK_URL, {
        method: 'POST',
        body: leadBody(form, clean)   // sets the urlencoded content type, so no CORS preflight
      })
        // No custom headers (URLSearchParams sets the urlencoded type on its
        // own, so there is no CORS preflight) and the default redirect:
        // 'follow', because Apps Script answers with a 302 to
        // googleusercontent.com and the JSON only arrives after that hop.
        .then(function (res) { return res.json(); })
        .then(function (data) {
          // { ok: true } is the only success. { ok: false, error: ... },
          // a network failure and a reply that is not JSON all fall through
          // to the catch below, which keeps the "please call" message and
          // pushes nothing.
          if (!data || data.ok !== true) {
            throw new Error('webhook: ' + ((data && data.error) || 'unknown'));
          }
          // Only now is this a real lead.

          // The card is swapped in first so the form is visibly finished
          // while the redirect is being arranged.
          showSuccess(form);
          rememberLead(form, clean);

          // Exactly one redirect, whichever of the two paths gets there
          // first. state.locked is left true, so nothing can be submitted
          // again in the meantime.
          var goToThankYou = function () {
            if (state.redirected) return;
            state.redirected = true;
            window.location.assign(CONFIG.THANKYOU_URL || 'thank-you.html');
          };

          push({
            event: 'form_submit',
            form_id: (form.elements.form_id && form.elements.form_id.value) || '',
            concern: (form.elements.concern && form.elements.concern.value) || '',
            timing: (form.elements.timing && form.elements.timing.value) || '',
            plan: (form.elements.plan && form.elements.plan.value) || '',
            // GTM calls this back once it has finished with the push, and
            // after eventTimeout regardless. Any other consumer of dataLayer
            // simply ignores the two extra keys.
            eventCallback: goToThankYou,
            eventTimeout: REDIRECT_MAX_MS
          });

          // Fallback for when GTM is not installed, is blocked by an ad
          // blocker, or never calls back: the visitor still gets the page.
          window.setTimeout(goToThankYou, REDIRECT_MAX_MS);
        })
        .catch(function (err) {
          console.warn('[ESMER] Lead submit failed:', err);
          state.locked = false;
          button.disabled = false;
          if (label) label.textContent = 'Book a Consultation';
          formMessage(form, 'We could not send your request just now. Please call 033 6902 1000.');
        });
    }, delay);
  }

  /* --- OTP: two steps, only when CONFIG.OTP_ENABLED is true ------------- */
  function sendOtp(form, clean) {
    var state = formState.get(form);
    var button = form.querySelector('.form-submit');
    var label = form.querySelector('[data-submit-label]');

    button.disabled = true;
    if (label) label.textContent = 'Sending code...';
    formMessage(form, '');

    var body = new URLSearchParams();
    body.set('mobile', clean.mobile);

    fetch(CONFIG.OTP_SEND_URL, { method: 'POST', body: body })
      .then(function (res) { if (!res.ok) throw new Error('HTTP ' + res.status); return res.json().catch(function () { return {}; }); })
      .then(function () {
        state.otpSent = true;
        button.disabled = false;
        if (label) label.textContent = 'Verify and book';
        var step = form.querySelector('[data-otp-step]');
        if (step) {
          step.setAttribute('data-active', 'true');
          var input = step.querySelector('.otp-input');
          if (input) input.focus();
        }
      })
      .catch(function (err) {
        console.warn('[ESMER] OTP send failed:', err);
        button.disabled = false;
        if (label) label.textContent = 'Book a Consultation';
        formMessage(form, 'We could not send the code. Please call 033 6902 1000.');
      });
  }

  function verifyOtp(form, clean) {
    var state = formState.get(form);
    var button = form.querySelector('.form-submit');
    var label = form.querySelector('[data-submit-label]');
    var input = form.querySelector('.otp-input');
    var code = (input && input.value || '').replace(/\D/g, '');

    clearFieldError(form, 'otp');
    if (code.length !== 6) {
      setFieldError(form, 'otp', 'Please enter the 6-digit code.');
      if (input) input.focus();
      return;
    }

    button.disabled = true;
    if (label) label.textContent = 'Verifying...';

    var body = new URLSearchParams();
    body.set('mobile', clean.mobile);
    body.set('code', code);

    fetch(CONFIG.OTP_VERIFY_URL, { method: 'POST', body: body })
      .then(function (res) { if (!res.ok) throw new Error('HTTP ' + res.status); return res.json().catch(function () { return { ok: true }; }); })
      .then(function (data) {
        if (data && data.ok === false) throw new Error('rejected');
        state.otpVerified = true;
        button.disabled = false;
        sendLead(form, clean);
      })
      .catch(function (err) {
        console.warn('[ESMER] OTP verify failed:', err);
        button.disabled = false;
        if (label) label.textContent = 'Verify and book';
        setFieldError(form, 'otp', 'That code did not match. Please try again.');
      });
  }

  function initForm(form) {
    formState.set(form, {
      startedAt: Date.now(),
      locked: false,
      redirected: false,
      otpSent: false,
      otpVerified: false,
      messageNode: null
    });

    fillHiddenFields(form);

    // Hide the one-time-code sentence while OTP is off, so the page never
    // claims a verification it does not perform
    if (!CONFIG.OTP_ENABLED) {
      $$('[data-otp-note]', form).forEach(function (n) { n.hidden = true; });
      var note = form.querySelector('.form-note');
      if (note) {
        var rest = note.cloneNode(true);
        $$('[data-otp-note]', rest).forEach(function (n) { n.remove(); });
        if (!rest.textContent.trim()) note.hidden = true;   // final form: the whole line was the claim
      }
    }

    // Clear an error as soon as the visitor fixes the field
    ['name', 'mobile', 'concern', 'timing', 'consent'].forEach(function (f) {
      var el = form.elements[f];
      if (!el) return;
      var evt = (el.tagName === 'SELECT' || el.type === 'checkbox') ? 'change' : 'input';
      el.addEventListener(evt, function () { clearFieldError(form, f); });
    });

    var resend = form.querySelector('[data-otp-resend]');
    if (resend) {
      resend.addEventListener('click', function () {
        var clean = validate(form);
        if (clean) sendOtp(form, clean);
      });
    }

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var state = formState.get(form);
      if (state.locked) return;               // duplicate-submit lock

      // Spam trap: people never see this field
      if ((form.elements.website && form.elements.website.value || '').trim()) {
        console.warn('[ESMER] Honeypot filled - submission ignored.');
        return;
      }

      var clean = validate(form);
      if (!clean) return;

      if (CONFIG.OTP_ENABLED && !state.otpVerified) {
        if (!state.otpSent) sendOtp(form, clean);
        else verifyOtp(form, clean);
        return;
      }

      sendLead(form, clean);
    });
  }

  /* ======================================================================
     9. Start
     ====================================================================== */
  syncConfigLinks();
  syncHeroBookTarget();
  initPlanTabs();
  initRail();
  initReviewRail();
  initPlanEnquiry();
  initClickTracking();
  $$('form.lead-form').forEach(initForm);

  /* Same treatment as the rail's: one call per frame, never scroll-blocking. */
  var heroResizeQueued = false;
  window.addEventListener('resize', function () {
    if (heroResizeQueued) return;
    heroResizeQueued = true;
    window.requestAnimationFrame(function () {
      heroResizeQueued = false;
      syncHeroBookTarget();
    });
  }, { passive: true });
})();
