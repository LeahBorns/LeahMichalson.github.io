/*
  contact.js — the "Contact" buttons (nav and footer).

  Opens the Cal.com booking popup (event: contact-leah-michalson).
  Uses the embed code from Cal.com, plus Google Analytics tracking:
    contact_click   — someone clicked a Contact button
    generate_lead   — someone finished booking a call in the popup
  If the Cal.com script can't load, the button opens the booking page
  in a new tab instead.
*/
var CAL_LINK = 'leah-michalson-a0epkb/contact-leah-michalson';
var CAL_NS = 'contact-leah-michalson';

(function () {
    'use strict';

    var buttons = document.querySelectorAll('a.nav-contact, a.js-contact');
    if (!buttons.length) return;

    function track(name, params) {
        if (typeof window.gtag === 'function') {
            params = params || {};
            params.page_path = location.pathname;
            window.gtag('event', name, params);
        }
    }

    var calReady = false;

    // Cal.com element-click embed loader (from the Cal.com embed code)
    (function (C, A, L) {
        var p = function (a, ar) { a.q.push(ar); };
        var d = C.document;
        C.Cal = C.Cal || function () {
            var cal = C.Cal;
            var ar = arguments;
            if (!cal.loaded) {
                cal.ns = {};
                cal.q = cal.q || [];
                var s = d.createElement('script');
                s.src = A;
                s.onload = function () { calReady = true; };
                d.head.appendChild(s);
                cal.loaded = true;
            }
            if (ar[0] === L) {
                var api = function () { p(api, arguments); };
                var namespace = ar[1];
                api.q = api.q || [];
                if (typeof namespace === 'string') {
                    cal.ns[namespace] = cal.ns[namespace] || api;
                    p(cal.ns[namespace], ar);
                    p(cal, ['initNamespace', namespace]);
                } else {
                    p(cal, ar);
                }
                return;
            }
            p(cal, ar);
        };
    })(window, 'https://app.cal.com/embed/embed.js', 'init');

    window.Cal('init', CAL_NS, { origin: 'https://app.cal.com' });
    window.Cal.config = window.Cal.config || {};
    window.Cal.config.forwardQueryParams = true;

    window.Cal.ns[CAL_NS]('ui', {
        theme: 'light',
        cssVarsPerTheme: { light: { 'cal-brand': '#5f259f' } },
        hideEventTypeDetails: false,
        layout: 'month_view'
    });

    // A finished booking counts as a lead in Google Analytics
    window.Cal.ns[CAL_NS]('on', {
        action: 'bookingSuccessfulV2',
        callback: function () {
            track('generate_lead', { method: 'cal_com' });
        }
    });

    buttons.forEach(function (b) {
        // Real link as a fallback: if the popup script is blocked, the
        // booking page opens in a new tab instead.
        b.href = 'https://cal.com/' + CAL_LINK;
        b.target = '_blank';
        b.rel = 'noopener';
        b.setAttribute('data-cal-link', CAL_LINK);
        b.setAttribute('data-cal-namespace', CAL_NS);
        b.setAttribute('data-cal-config', '{"layout":"month_view","useSlotsViewOnSmallScreen":"true","theme":"light"}');
        b.addEventListener('click', function (e) {
            track('contact_click');
            // Once the popup script has loaded it opens the popup itself,
            // so stop the new-tab fallback.
            if (calReady) e.preventDefault();
        });
    });
})();
