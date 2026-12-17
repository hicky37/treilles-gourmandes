/* Les Treilles Gourmandes — La Maison : le récit suit le défilement (sans dépendance) */
(function () {
  'use strict';

  var recit = document.querySelector('[data-recit]');
  if (!recit) return;
  var scene = recit.querySelector('[data-recit-scene]');
  var fond = recit.querySelector('[data-recit-fond]');
  var chapitres = Array.prototype.slice.call(recit.querySelectorAll('[data-chapitre]'));
  var fils = recit.querySelectorAll('[data-fil]');
  var calme = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var actif = -1, minuteur = null, attente = false;

  // Un chapitre devient actif : le grand chiffre change, la frise avance,
  // le canard se tourne vers la photo, et la planche s'ouvre à la fin.
  var activer = function (i) {
    if (i === actif) return;
    actif = i;
    var ch = chapitres[i];
    chapitres.forEach(function (c, k) { c.classList.toggle('is-actif', k === i); });
    fils.forEach(function (f, k) {
      f.classList.toggle('is-actif', k === i);
      f.classList.toggle('is-passe', k < i);
    });
    scene.classList.toggle('is-planche', ch.classList.contains('chapitre--planche'));
    var penche = ch.classList.contains('chapitre--gauche') ? 1 : ch.classList.contains('chapitre--droite') ? -1 : 0;
    scene.style.setProperty('--penche', penche);

    var texte = ch.getAttribute('data-fond') || '';
    fond.classList.add('is-change');
    clearTimeout(minuteur);
    minuteur = setTimeout(function () {
      fond.textContent = texte;
      fond.classList.toggle('is-vide', !texte);
      fond.classList.remove('is-change');
    }, calme ? 0 : 320);
  };

  // Le chapitre actif est celui qui couvre le milieu de l'écran ; à défaut, le plus proche.
  var mesurer = function () {
    attente = false;
    var vh = window.innerHeight, milieu = vh / 2, choix = 0, ecart = Infinity, trouve = false;
    chapitres.forEach(function (c, k) {
      var r = c.getBoundingClientRect();
      var centre = r.top + r.height / 2;
      if (!trouve && r.top <= milieu && r.bottom >= milieu) { choix = k; trouve = true; }
      else if (!trouve && Math.abs(centre - milieu) < ecart) { ecart = Math.abs(centre - milieu); choix = k; }
      // position du chapitre par rapport au milieu, pour un léger décalage des photos et des textes
      if (!calme && r.bottom > -vh && r.top < vh * 2) {
        c.style.setProperty('--c', Math.max(-1, Math.min(1, (centre - milieu) / vh)).toFixed(3));
      }
    });
    activer(choix);
  };
  var demander = function () {
    if (attente) return;
    attente = true;
    requestAnimationFrame(mesurer);
  };
  window.addEventListener('scroll', demander, { passive: true });
  window.addEventListener('resize', demander);
  mesurer();
})();
