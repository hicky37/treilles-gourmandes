/* La boutique en ligne : fiches, choix du format, convives, recherche (sans dépendance) */
(function () {
  'use strict';
  var D = window.LTG_BOUTIQUE, P = window.LTG_PANIER;
  if (!D || !P) return;
  var ech = P.ech, euros = P.euros;
  var boite = document.querySelector('[data-fiche-boite]');

  function trouver(id) {
    for (var fid in D) {
      for (var i = 0; i < D[fid].r.length; i++) {
        for (var j = 0; j < D[fid].r[i].v.length; j++) {
          if (D[fid].r[i].v[j].id === id) return { fid: fid, i: i, j: j };
        }
      }
    }
    return null;
  }
  function ligne(id) {
    var o = trouver(id);
    if (!o) return null;
    var d = D[o.fid], r = d.r[o.i], v = r.v[o.j];
    return { id: v.id, t: r.t, n: d.n, r: r.n, f: v.f === 'Coffret' ? '' : v.f, p: v.p, i: v.i };
  }
  P.actualiser(ligne);

  /* ---------- La fiche ---------- */
  var etat = null;
  var texteEnParagraphes = function (t) {
    return t.split('\n').filter(Boolean).map(function (l) { return '<p>' + ech(l) + '</p>'; }).join('');
  };

  function ouvrirFiche(fid, format) {
    var d = D[fid];
    if (!d) return;
    var o = format && trouver(format);
    etat = { fid: fid, i: o ? o.i : 0, j: o ? o.j : 0, q: 1, vue: 0 };
    var choixRecette = d.r.length > 1 ? '<fieldset class="bq-choix"><legend>La recette</legend><div>' + d.r.map(function (r, i) {
      return '<label><input type="radio" name="bq-recette" value="' + i + '"' + (i === etat.i ? ' checked' : '') + '><span>' + ech(r.n) + '</span></label>';
    }).join('') + '</div></fieldset>' : '';
    boite.innerHTML =
      '<button type="button" class="bq-fiche__fermer" data-fermer aria-label="Fermer la fiche"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l14 14M19 5 5 19"/></svg></button>' +
      '<div class="bq-fiche__grille"><div class="bq-fiche__photos" data-photos></div><div class="bq-fiche__texte">' +
      '<h2 class="bq-fiche__nom" id="bq-fiche-nom" tabindex="-1">' + ech(d.n) + '</h2>' + (d.l ? '<p class="bq-fiche__ligne">' + ech(d.l) + '</p>' : '') +
      choixRecette + '<div data-formats></div>' +
      '<div class="bq-fiche__achat"><div class="pn-qte" role="group" aria-label="Quantité"><button type="button" data-q="-1" aria-label="En enlever un">−</button><span data-quantite aria-live="polite">1</span><button type="button" data-q="1" aria-label="En ajouter un">+</button></div>' +
      '<button type="button" class="bouton bouton--rouge" data-mettre></button></div>' +
      '<div class="bq-fiche__details" data-details></div></div></div>';
    dessinerRecette();
    if (!boite.open) boite.showModal();
    boite.scrollTop = 0;
    boite.querySelector('#bq-fiche-nom').focus({ preventScroll: true });
    if (location.hash !== '#' + fid) history.replaceState(null, '', '#' + fid);
  }

  function dessinerRecette() {
    var d = D[etat.fid], r = d.r[etat.i];
    if (!r.v[etat.j]) etat.j = 0;
    boite.querySelector('[data-formats]').innerHTML = r.v.length > 1 ? '<fieldset class="bq-choix bq-choix--formats"><legend>Le format</legend><div>' + r.v.map(function (v, j) {
      return '<label><input type="radio" name="bq-format" value="' + j + '"' + (j === etat.j ? ' checked' : '') + '><span>' + ech(v.f) + '<b>' + euros(v.p) + '</b></span></label>';
    }).join('') + '</div></fieldset>' : (r.v[0].f && r.v[0].f !== 'Coffret' ? '<p class="bq-fiche__format">' + ech(r.v[0].f) + '</p>' : '');
    var coffret = etat.fid.indexOf('coffret') === 0;
    boite.querySelector('[data-details]').innerHTML =
      (r.d ? '<div class="bq-fiche__description">' + texteEnParagraphes(r.d) + '</div>' : '') +
      (coffret ? '<div class="bq-fiche__description"><p>Pour connaître la composition du moment, la Maison vous répond au <a href="tel:+33241958282">02&nbsp;41&nbsp;95&nbsp;82&nbsp;82</a>.</p></div>' : '') +
      (r.ing ? '<details><summary>Ingrédients</summary>' + texteEnParagraphes(r.ing) + '</details>' : '') +
      (r.c ? '<details><summary>Conservation</summary>' + texteEnParagraphes(r.c) + '</details>' : '') +
      (d.frais ? '<details><summary>Livraison du frais</summary><p>Ce produit voyage en Chronofresh, livré du mardi au vendredi entre 8 h et 14 h.</p></details>' : '');
    dessinerFormat();
  }

  function dessinerFormat() {
    var d = D[etat.fid], v = d.r[etat.i].v[etat.j];
    var vues = [v.i].concat(d.s ? [d.s] : []);
    if (etat.vue >= vues.length) etat.vue = 0;
    boite.querySelector('[data-photos]').innerHTML = '<div class="bq-fiche__photo">' + vues.map(function (i, k) {
      return '<img src="assets/img/' + i + '-960.webp" width="960" height="960" alt="' + (k === etat.vue ? ech(d.n + (k ? ', servi' : ', ' + v.f)) : '') + '"' + (k === etat.vue ? ' class="is-vue"' : '') + '>';
    }).join('') + '</div>' + (vues.length > 1 ? '<div class="bq-fiche__vues">' + vues.map(function (i, k) {
      return '<button type="button" data-vue="' + k + '" aria-pressed="' + (k === etat.vue) + '" aria-label="' + (k ? 'Voir le produit servi' : 'Voir le produit') + '"><img src="assets/img/' + i + '-480.webp" width="72" height="72" alt=""></button>';
    }).join('') + '</div>' : '');
    majAchat();
  }
  function majAchat() {
    var v = D[etat.fid].r[etat.i].v[etat.j], b = boite.querySelector('[data-mettre]');
    boite.querySelector('[data-quantite]').textContent = etat.q;
    boite.querySelector('[data-q="-1"]').disabled = etat.q <= 1;
    b.disabled = !!v.x;
    b.textContent = v.x ? 'Épuisé pour le moment' : 'Ajouter · ' + euros(v.p * etat.q);
  }

  boite.addEventListener('change', function (e) {
    if (e.target.name === 'bq-recette') { etat.i = Number(e.target.value); etat.j = 0; etat.vue = 0; dessinerRecette(); }
    if (e.target.name === 'bq-format') { etat.j = Number(e.target.value); etat.vue = 0; dessinerFormat(); }
  });
  boite.addEventListener('click', function (e) {
    if (e.target === boite) return boite.close();
    var b = e.target.closest('button');
    if (!b) return;
    if (b.hasAttribute('data-fermer')) return boite.close();
    if (b.hasAttribute('data-q')) { etat.q = Math.max(1, Math.min(99, etat.q + Number(b.getAttribute('data-q')))); return majAchat(); }
    if (b.hasAttribute('data-vue')) {
      etat.vue = Number(b.getAttribute('data-vue'));
      boite.querySelectorAll('.bq-fiche__photo img').forEach(function (im, k) { im.classList.toggle('is-vue', k === etat.vue); });
      boite.querySelectorAll('[data-vue]').forEach(function (x, k) { x.setAttribute('aria-pressed', k === etat.vue); });
      return;
    }
    if (b.hasAttribute('data-mettre')) {
      var id = D[etat.fid].r[etat.i].v[etat.j].id, q = etat.q;
      boite.close();
      P.ajouter(ligne(id), q);
    }
  });
  boite.addEventListener('close', function () {
    if (etat && location.hash === '#' + etat.fid) history.replaceState(null, '', location.pathname + location.search);
  });

  /* ---------- Les boutons de la page ---------- */
  document.addEventListener('click', function (e) {
    var a = e.target.closest('[data-ajouter]');
    if (a) {
      P.ajouter(ligne(Number(a.getAttribute('data-ajouter').split(':')[1])), 1);
      return;
    }
    var f = e.target.closest('[data-fiche]');
    if (f && !e.metaKey && !e.ctrlKey) {
      e.preventDefault();
      ouvrirFiche(f.getAttribute('data-fiche'), Number(f.getAttribute('data-format')) || null);
    }
  });
  function depuisAdresse() { var h = decodeURIComponent(location.hash.slice(1)); if (Object.prototype.hasOwnProperty.call(D, h)) ouvrirFiche(h); }
  window.addEventListener('hashchange', depuisAdresse);

  /* ---------- Vous serez combien ? ---------- */
  var conv = document.querySelector('[data-convives]');
  if (conv) {
    var photo = conv.querySelector('[data-convive-photo]');
    conv.addEventListener('click', function (e) {
      var b = e.target.closest('[data-convive]');
      if (!b) return;
      conv.querySelectorAll('[data-convive]').forEach(function (x) { x.setAttribute('aria-pressed', x === b); });
      conv.querySelector('[data-convive-nom]').textContent = b.getAttribute('data-nom');
      conv.querySelector('[data-convive-mot]').textContent = b.getAttribute('data-mot');
      conv.querySelector('[data-convive-prix]').textContent = b.getAttribute('data-prix');
      conv.querySelector('[data-convive-ajout]').setAttribute('data-ajouter', b.getAttribute('data-convive'));
      var src = 'assets/img/' + b.getAttribute('data-photo') + '-960.webp', im = new Image();
      photo.setAttribute('data-attendu', src);
      photo.classList.add('is-change');
      im.onload = im.onerror = function () {
        setTimeout(function () {
          if (photo.getAttribute('data-attendu') !== src) return;
          photo.src = src; photo.classList.remove('is-change');
        }, 180);
      };
      im.src = src;
    });
  }

  /* ---------- Recherche ---------- */
  var plat = function (s) { return s.toLowerCase().replace(/œ/g, 'oe').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[’']/g, ' '); };
  var champ = document.getElementById('bq-q'), res = document.querySelector('[data-resultat]');
  var cartes = Array.prototype.map.call(document.querySelectorAll('[data-cherche]'), function (c) { return { el: c, t: plat(c.getAttribute('data-cherche')) }; });
  function chercher() {
    var mots = plat(champ.value).split(/\s+/).filter(Boolean), n = 0;
    cartes.forEach(function (c) {
      var ok = mots.every(function (m) { return c.t.indexOf(m) > -1; });
      c.el.hidden = !ok; if (ok) n++;
    });
    document.body.classList.toggle('bq-cherche', mots.length > 0);
    document.querySelectorAll('[data-rayon]').forEach(function (r) { r.hidden = mots.length > 0 && !r.querySelector('[data-cherche]:not([hidden])'); });
    res.hidden = !mots.length;
    if (mots.length) res.textContent = n ? n + (n > 1 ? ' produits pour « ' : ' produit pour « ') + champ.value.trim() + ' »'
      : 'Rien à ce nom. Essayez « foie gras », « terrine » ou « coffret ».';
  }
  champ.addEventListener('input', function () {
    chercher();
    // la barre est collante : son offsetTop suit le défilement, on part donc du bas de l'ouverture
    var o = document.querySelector('.bq-ouverture'), haut = o.offsetTop + o.offsetHeight - 70;
    if (window.scrollY > haut) window.scrollTo({ top: haut, behavior: 'instant' });
  });
  document.querySelector('[data-recherche]').addEventListener('submit', function (e) { e.preventDefault(); chercher(); champ.blur(); });
  if (champ.value) chercher();

  /* ---------- Le rayon où l'on se trouve ---------- */
  var liens = document.querySelectorAll('.bq-barre__nav a');
  if ('IntersectionObserver' in window) {
    var obs = new IntersectionObserver(function (es) {
      es.forEach(function (x) {
        if (!x.isIntersecting) return;
        liens.forEach(function (a) {
          var ici = a.getAttribute('href') === '#' + x.target.id;
          if (ici) {
            a.setAttribute('aria-current', 'true');
            var nav = a.parentNode;
            nav.scrollTo({ left: a.offsetLeft - nav.offsetLeft - 24, behavior: 'smooth' });
          } else a.removeAttribute('aria-current');
        });
      });
    }, { rootMargin: '-30% 0px -65% 0px' });
    document.querySelectorAll('[data-rayon]').forEach(function (r) { obs.observe(r); });
  }

  if (location.hash === '#chercher') champ.focus(); else depuisAdresse();
})();
