/*
  site.js — small shared behaviors, loaded on every page.
  1. Footer year
  2. "Read More" on case studies: shows 3 random other case studies
*/
(function () {
    'use strict';

    // 1. Footer year
    document.querySelectorAll('.js-year').forEach(function (el) {
        el.textContent = new Date().getFullYear();
    });

    // 2. Read More: shuffle the cards; CSS shows only the first 3
    document.querySelectorAll('.read-more-grid').forEach(function (grid) {
        var cards = Array.prototype.slice.call(grid.children);
        for (var i = cards.length - 1; i > 0; i--) {
            var j = Math.floor(Math.random() * (i + 1));
            var t = cards[i]; cards[i] = cards[j]; cards[j] = t;
        }
        cards.forEach(function (c) { grid.appendChild(c); });
    });

})();
