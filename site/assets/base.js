/* Vartamaan AI, every page: phone menu, logo background, contact form, role list, footer drawing. No libraries. */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  var nav = $('#nav'), menu = $('#menu'), burger = $('.burger');
  function setMenu(open) { menu.classList.toggle('open', open); burger.setAttribute('aria-expanded', String(open)); burger.textContent = open ? 'Close' : 'Menu'; }
  burger.addEventListener('click', function () { setMenu(!menu.classList.contains('open')); });
  menu.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && menu.classList.contains('open')) { setMenu(false); burger.focus(); } });

  /* the home page colours its own logo as the photo panels pass (site.js) */
  if (!$('#stage')) {
    var dark = document.body.classList.contains('dark-top');
    var bar = function () { nav.classList.toggle('past', scrollY > 60); nav.classList.toggle('light', dark && scrollY <= 60); };
    addEventListener('scroll', bar, { passive: true }); bar();
  }

  var draw = $('.draw');
  if (draw) { var rev = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { draw.classList.add('seen'); rev.disconnect(); } }, { threshold: .35 }); rev.observe(draw); }

  /* who can do what */
  var can = $('#can');
  if (can) {
    var who = $$('.who button'), show = function (b) {
      who.forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
      $$('li', can).forEach(function (li) {
        var ok = li.dataset.for.split(' ').indexOf(b.dataset.r) > -1, s = $('.sr', li);
        if (!s) { s = document.createElement('span'); s.className = 'sr'; li.insertBefore(s, li.firstChild); }
        li.classList.toggle('no', !ok); s.textContent = ok ? 'Yes: ' : 'No: ';
      });
    };
    who.forEach(function (b) { b.addEventListener('click', function () { show(b); }); }); show(who[1]);
  }

  /* contact: opens the visitor's own email app */
  var form = $('#form');
  if (form) form.addEventListener('submit', function (e) {
    e.preventDefault(); var f = form.elements;
    location.href = 'mailto:arathore@dorefinai.com?subject=' + encodeURIComponent(form.dataset.subject) + '&body=' + encodeURIComponent('Name: ' + f.name.value + '\nNewsroom: ' + f.room.value + '\n\n' + f.msg.value);
    $('.form__n', form).textContent = 'If your email app did not open, write to arathore@dorefinai.com.';
  });
})();
