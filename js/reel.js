/* reel.js — plays the Borns Design highlight reel only while it's on screen,
   with a pause/play button. Respects "reduce motion" (starts paused). */
(function () {
    'use strict';
    var video = document.getElementById('borns-reel');
    if (!video) return;
    var btn = document.querySelector('.reel-toggle');
    var pauseIcon = btn.querySelector('.icon-pause');
    var playIcon = btn.querySelector('.icon-play');
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var userPaused = reduce;
    var onScreen = false;

    function sync() {
        var playing = !video.paused;
        pauseIcon.style.display = playing ? '' : 'none';
        playIcon.style.display = playing ? 'none' : '';
        btn.setAttribute('aria-label', playing ? 'Pause video' : 'Play video');
    }

    function update() {
        if (onScreen && !userPaused) {
            var p = video.play();
            if (p && p.catch) p.catch(function () {});
        } else {
            video.pause();
        }
    }

    video.addEventListener('play', sync);
    video.addEventListener('pause', sync);

    btn.addEventListener('click', function () {
        userPaused = !video.paused;
        if (userPaused) video.pause(); else video.play();
    });

    if ('IntersectionObserver' in window) {
        new IntersectionObserver(function (entries) {
            onScreen = entries[0].isIntersecting;
            update();
        }, { threshold: 0.25 }).observe(video);
    } else {
        onScreen = true;
        update();
    }
    sync();
})();
