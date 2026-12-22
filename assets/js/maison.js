/* Les Treilles Gourmandes — La Maison : le récit suit le défilement (sans dépendance) */
(function () {
  'use strict';

  var recit = document.querySelector('[data-recit]');
  if (!recit) return;
  var scene = recit.querySelector('[data-recit-scene]');
  var coeur = recit.querySelector('[data-recit-coeur]');
  var grand = recit.querySelector('[data-coeur-grand]');
  var sous = recit.querySelector('[data-coeur-sous]');
  var chapitres = Array.prototype.slice.call(recit.querySelectorAll('[data-chapitre]'));
  var fils = recit.querySelectorAll('[data-fil]');
  var calme = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var actif = -1, minuteur = null, attente = false;

  // La treille : la tige avance avec le défilement, feuilles et grappes s'ouvrent à son passage.
  var treille = recit.querySelector('[data-treille]');
  var plantes = [];
  var planter = function (svg, avance) {
    plantes.push({ svg: svg, avance: avance, pousses: Array.prototype.map.call(svg.querySelectorAll('.pousse'), function (g) {
      return { g: g, t: parseFloat(g.getAttribute('data-t')) };
    }) });
  };
  var borne = function (v) { return Math.max(0, Math.min(1, v)); };
  // sur grand écran : un tiers de la couronne au prologue, la couronne entière à la dernière planche
  planter(treille, function (vh) {
    var a = chapitres[0].getBoundingClientRect(), b = chapitres[chapitres.length - 1].getBoundingClientRect();
    var debut = a.top + a.height / 2, fin = b.top + b.height * .4;
    if (a.top > vh * .35) return .34 * borne((vh - a.top) / (vh * .65));
    return .34 + .66 * borne((vh / 2 - debut) / (fin - debut));
  });
  // sur mobile : la couronne prend place dans la page, au début et à la fin du récit
  Array.prototype.forEach.call(recit.querySelectorAll('[data-medaillon]'), function (m) {
    var mots = m.getAttribute('data-medaillon').split('|');
    var copie = treille.cloneNode(true), defs = copie.querySelector('defs'), p = coeur.cloneNode(true);
    copie.removeChild(defs);
    p.querySelector('[data-coeur-grand]').textContent = mots[0];
    p.querySelector('[data-coeur-sous]').textContent = mots[1];
    p.classList.toggle('is-mot', mots[0].length > 4);
    m.appendChild(copie); m.appendChild(p);
    planter(copie, function (vh) {
      var r = m.getBoundingClientRect();
      return r.height ? borne((vh * .95 - r.top) / (vh * .5)) : 0;
    });
  });
  var pousser = function (vh) {
    plantes.forEach(function (pl) {
      var p = calme ? 1 : pl.avance(vh);
      if (p === pl.p) return;
      pl.p = p;
      pl.svg.style.setProperty('--pousse', p.toFixed(4));
      pl.pousses.forEach(function (o) { o.g.classList.toggle('is-ouverte', o.t <= p || p === 1); });
    });
  };

  // Un chapitre devient actif : le mot au cœur de la treille change,
  // la frise avance, et la planche s'ouvre à la fin.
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

    if (grand.textContent === ch.getAttribute('data-grand')) return;
    coeur.classList.add('is-change');
    clearTimeout(minuteur);
    minuteur = setTimeout(function () {
      grand.textContent = ch.getAttribute('data-grand');
      sous.textContent = ch.getAttribute('data-sous');
      coeur.classList.toggle('is-mot', ch.classList.contains('chapitre--planche'));
      coeur.classList.remove('is-change');
    }, calme ? 0 : 280);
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
    pousser(vh);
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
