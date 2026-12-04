/*
  protected.js — password-protected case studies.

  The case study text and screenshots are stored encrypted. The right
  password unlocks them here in the browser; without it there is nothing
  readable in the page. Built by portfolio-private/<case study>/build.mjs.

  Once unlocked, the key is kept for this browser tab only (sessionStorage),
  so a reload doesn't ask again. Closing the tab forgets it.
*/
(function () {
    'use strict';

    var payloadEl = document.getElementById('cs-payload');
    var form = document.getElementById('cs-lock-form');
    if (!payloadEl || !form || !window.crypto || !window.crypto.subtle) return;

    var payload = JSON.parse(payloadEl.textContent);
    var STORE = 'cs-key:' + location.pathname;
    var input = document.getElementById('cs-pass');
    var error = document.getElementById('cs-lock-error');
    var button = form.querySelector('button');

    function bytes(b64) {
        var s = atob(b64), out = new Uint8Array(s.length);
        for (var i = 0; i < s.length; i++) out[i] = s.charCodeAt(i);
        return out;
    }

    function toB64(buf) {
        var s = '', b = new Uint8Array(buf);
        for (var i = 0; i < b.length; i++) s += String.fromCharCode(b[i]);
        return btoa(s);
    }

    function open(key, sealed) {
        return crypto.subtle.decrypt({ name: 'AES-GCM', iv: sealed.slice(0, 12) }, key, sealed.slice(12));
    }

    function keyFromPassword(pw) {
        return crypto.subtle.importKey('raw', new TextEncoder().encode(pw), 'PBKDF2', false, ['deriveKey'])
            .then(function (base) {
                return crypto.subtle.deriveKey(
                    { name: 'PBKDF2', salt: bytes(payload.salt), iterations: payload.iter, hash: 'SHA-256' },
                    base, { name: 'AES-GCM', length: 256 }, true, ['decrypt']);
            });
    }

    function unlock(key) {
        return open(key, bytes(payload.data)).then(function (plain) {
            var data = JSON.parse(new TextDecoder().decode(plain));
            var lock = document.getElementById('cs-lock');
            lock.insertAdjacentHTML('afterend', data.overview);
            lock.remove();
            document.getElementById('cs-content').outerHTML = data.body;
            showImagesIn(key);
            if (window.AOS) window.AOS.refreshHard();
            return crypto.subtle.exportKey('raw', key).then(function (raw) {
                try { sessionStorage.setItem(STORE, toB64(raw)); } catch (e) { /* private mode */ }
            });
        });
    }

    function showImagesIn(key) {
        document.querySelectorAll('img[data-enc]').forEach(function (img) {
            fetch(img.getAttribute('data-enc'))
                .then(function (r) { return r.arrayBuffer(); })
                .then(function (buf) { return open(key, new Uint8Array(buf)); })
                .then(function (plain) {
                    img.src = URL.createObjectURL(new Blob([plain], { type: 'image/webp' }));
                    img.removeAttribute('data-enc');
                })
                .catch(function () { /* leave the image empty */ });
        });
    }

    // Already unlocked in this tab?
    var saved = null;
    try { saved = sessionStorage.getItem(STORE); } catch (e) { /* ignore */ }
    if (saved) {
        crypto.subtle.importKey('raw', bytes(saved), 'AES-GCM', true, ['decrypt'])
            .then(unlock)
            .catch(function () { try { sessionStorage.removeItem(STORE); } catch (e) { /* ignore */ } });
    }

    form.addEventListener('submit', function (e) {
        e.preventDefault();
        error.hidden = true;
        button.disabled = true;
        button.textContent = 'Unlocking...';
        keyFromPassword(input.value)
            .then(unlock)
            .catch(function () {
                error.hidden = false;
                button.disabled = false;
                button.textContent = 'View Case Study';
                input.select();
            });
    });
})();
