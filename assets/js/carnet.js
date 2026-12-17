/* Les Treilles Gourmandes — Le Carnet : interactions (sans dépendance)
   Chargé par les pages de carnet/, après main.js (en-tête, tiroir, lettre). */
(function () {
  'use strict';

  var calme = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var pointeurFin = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  /* ---------- Barre de lecture ---------- */
  var lecture = document.querySelector('[data-lecture]');
  if (lecture && !calme) {
    var attente = false;
    var majLecture = function () {
      attente = false;
      var h = document.documentElement.scrollHeight - window.innerHeight;
      lecture.style.setProperty('--lu', h > 0 ? Math.min(1, window.scrollY / h).toFixed(4) : 0);
    };
    window.addEventListener('scroll', function () {
      if (!attente) { attente = true; requestAnimationFrame(majLecture); }
    }, { passive: true });
    majLecture();
  }

  /* (aperçu photo au survol du sommaire retiré) */

  /* ---------- Pas à pas : l'image et le minuteur suivent l'étape lue ---------- */
  var pas = document.querySelector('[data-carnet-pas]');
  if (pas) {
    var etapes = Array.prototype.slice.call(pas.querySelectorAll('[data-etape]'));
    var images = pas.querySelectorAll('[data-scene-i]');
    var chiffre = pas.querySelector('[data-pas-chiffre]');
    var minute = pas.querySelector('[data-pas-minute]');
    var minuteValeur = pas.querySelector('[data-pas-minute-valeur]');
    var minuteMot = pas.querySelector('[data-pas-minute-mot]');
    var actif = -1;
    var activer = function (i) {
      if (i === actif) return;
      actif = i;
      etapes.forEach(function (e, k) { e.classList.toggle('is-actif', k === i); });
      var img = etapes[i].getAttribute('data-image');
      images.forEach(function (im) { im.classList.toggle('is-actif', im.getAttribute('data-scene-i') === img); });
      if (chiffre) chiffre.textContent = String(i + 1).padStart(2, '0');
      if (minute) {
        var t = etapes[i].getAttribute('data-temps');
        minute.classList.toggle('is-vide', !t);
        if (t) {
          minuteValeur.textContent = t;
          minuteMot.textContent = etapes[i].getAttribute('data-temps-mot') || '';
        }
      }
    };
    activer(0);
    var choisir = function () {
      var milieu = window.innerHeight * .55, meilleur = 0, ecart = Infinity;
      etapes.forEach(function (e, k) {
        var r = e.getBoundingClientRect();
        var d = Math.abs(r.top + r.height / 2 - milieu);
        if (d < ecart) { ecart = d; meilleur = k; }
      });
      activer(meilleur);
    };
    var enAttente = false;
    window.addEventListener('scroll', function () {
      if (!enAttente) { enAttente = true; requestAnimationFrame(function () { enAttente = false; choisir(); }); }
    }, { passive: true });
    window.addEventListener('resize', choisir);
    choisir();
  }

  /* ---------- Onglets des méthodes (clavier : flèches, Début, Fin) ---------- */
  document.querySelectorAll('[data-onglets]').forEach(function (groupe) {
    var onglets = Array.prototype.slice.call(groupe.querySelectorAll('[role="tab"]'));
    var montrer = function (i, focus) {
      onglets.forEach(function (o, k) {
        var sel = k === i;
        o.setAttribute('aria-selected', sel ? 'true' : 'false');
        o.tabIndex = sel ? 0 : -1;
        var p = document.getElementById(o.getAttribute('aria-controls'));
        if (p) {
          p.hidden = !sel;
          if (sel) {   // relance l'animation de la frise
            p.querySelectorAll('.c-frise__temps').forEach(function (t) {
              t.style.animation = 'none'; void t.offsetWidth; t.style.animation = '';
            });
          }
        }
      });
      if (focus) onglets[i].focus();
    };
    onglets.forEach(function (o, k) {
      o.addEventListener('click', function () { montrer(k); });
      o.addEventListener('keydown', function (e) {
        var n = onglets.length, j = null;
        if (e.key === 'ArrowRight') j = (k + 1) % n;
        else if (e.key === 'ArrowLeft') j = (k - 1 + n) % n;
        else if (e.key === 'Home') j = 0;
        else if (e.key === 'End') j = n - 1;
        if (j !== null) { e.preventDefault(); montrer(j, true); }
      });
    });
  });
})();
