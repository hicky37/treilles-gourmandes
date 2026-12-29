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
      (r.dans ? '<div class="bq-fiche__description bq-fiche__dedans"><h3>Dans le coffret</h3><p>' + ech(r.dans) + '</p></div>' : '') +
      (coffret && !r.dans ? '<div class="bq-fiche__description"><p>Pour connaître la composition du moment, la Maison vous répond au <a href="tel:+33241958282">02&nbsp;41&nbsp;95&nbsp;82&nbsp;82</a>.</p></div>' : '') +
      (r.co ? '<details open><summary>Nos conseils</summary>' + texteEnParagraphes(r.co) + '</details>' : '') +
      (r.ing ? '<details><summary>Ingrédients</summary>' + texteEnParagraphes(r.ing) + '</details>' : '') +
      (r.c ? '<details><summary>Conservation</summary>' + texteEnParagraphes(r.c) + '</details>' : '') +
      (r.n100 ? '<details><summary>Valeurs nutritionnelles, pour 100 g</summary><dl class="bq-fiche__valeurs">' + r.n100.map(function (x) { return '<div' + (x[0].indexOf('dont') === 0 ? ' class="est-dont"' : '') + '><dt>' + ech(x[0]) + '</dt><dd>' + ech(x[1]) + '</dd></div>'; }).join('') + '</dl></details>' : '') +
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
  function depuisAdresse() { var h = decodeURIComponent(location.hash.slice(1)), x = h.split('/'); if (x.length === 2 && filtrer(x[0], x[1], true)) return; if (Object.prototype.hasOwnProperty.call(D, h)) ouvrirFiche(h); }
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

  /* ---------- Recherche et filtres ---------- */
  var plat = function (s) { return s.toLowerCase().replace(/œ/g, 'oe').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[’']/g, ' '); };
  var liste = function (el, q) { return Array.prototype.slice.call(el.querySelectorAll(q)); };
  var champ = document.getElementById('bq-q'), res = document.querySelector('[data-resultat]');
  var rayons = liste(document, '[data-rayon]').map(function (r) {
    return {
      el: r, id: r.id, filtre: '', grille: r.querySelector('[data-grille]'), demande: r.querySelector('[data-demande]'),
      boutons: liste(r, '[data-filtre]'), sous: liste(r, '[data-sous]'), dit: r.querySelector('[data-filtres-dit]'),
      lignes: liste(r, '[data-cherche]').map(function (c) {
        return { el: c, genre: c.getAttribute('data-genre'), f: c.getAttribute('data-f').split(' '), t: plat(c.getAttribute('data-cherche')) };
      })
    };
  });

  // Sans filtre : une carte par produit. Avec un filtre ou une recherche : une carte par recette.
  function afficher() {
    var mots = plat(champ.value).split(/\s+/).filter(Boolean), total = 0;
    document.body.classList.toggle('bq-cherche', mots.length > 0);
    rayons.forEach(function (r) {
      var carte = 0, tel = 0;
      r.lignes.forEach(function (l) {
        var ok = mots.length ? l.genre !== 'groupe' && mots.every(function (m) { return l.t.indexOf(m) > -1; })
          : r.filtre ? l.genre !== 'groupe' && l.f.indexOf(r.filtre) > -1
          : l.genre !== 'recette';
        l.el.hidden = !ok;
        if (ok) { if (l.genre) carte++; else tel++; }
      });
      r.nombre = carte + tel;
      total += r.nombre;
      r.grille.hidden = !carte;
      if (r.demande) r.demande.hidden = !tel;
      r.el.hidden = mots.length > 0 && !r.nombre;
      r.el.classList.toggle('is-filtre', !mots.length && !!r.filtre);
    });
    res.hidden = !mots.length;
    if (mots.length) res.textContent = total ? total + (total > 1 ? ' produits pour « ' : ' produit pour « ') + champ.value.trim() + ' »'
      : 'Rien à ce nom. Essayez « foie gras », « sanglier » ou « coffret ».';
  }

  function filtrer(id, cle, aller) {
    var r = rayons.filter(function (x) { return x.id === id; })[0];
    var b = r && r.boutons.filter(function (x) { return x.getAttribute('data-filtre') === cle; })[0];
    if (!b) return false;
    r.filtre = cle;
    if (champ.value) champ.value = '';
    var parent = b.parentNode.getAttribute('data-sous');
    r.boutons.forEach(function (x) {
      var c = x.getAttribute('data-filtre');
      x.setAttribute('aria-pressed', c === cle);
      x.classList.toggle('is-parent', !!parent && c === parent);
    });
    r.sous.forEach(function (s) { var p = s.getAttribute('data-sous'); s.hidden = p !== cle && p !== parent; });
    afficher();
    r.dit.textContent = r.nombre + (r.nombre > 1 ? ' produits' : ' produit');
    history.replaceState(null, '', cle ? '#' + id + '/' + cle : location.pathname + location.search);
    if (aller) {
      r.el.querySelector('[data-filtres]').scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
      b.focus({ preventScroll: true });
    }
    return true;
  }
  rayons.forEach(function (r) {
    r.boutons.forEach(function (b) { b.addEventListener('click', function () { filtrer(r.id, b.getAttribute('data-filtre')); }); });
  });

  champ.addEventListener('input', function () {
    afficher();
    // la barre est collante : son offsetTop suit le défilement, on part donc du bas de l'ouverture
    var o = document.querySelector('.bq-ouverture'), haut = o.offsetTop + o.offsetHeight - 70;
    if (window.scrollY > haut) window.scrollTo({ top: haut, behavior: 'instant' });
  });
  document.querySelector('[data-recherche]').addEventListener('submit', function (e) { e.preventDefault(); afficher(); champ.blur(); });
  if (champ.value) afficher();

  /* ---------- Au survol d'un rayon : ce qu'il contient ---------- */
  var onglets = liste(document, '[data-onglet]'), ouvert = null, minuterie;
  function montrer(o) {
    clearTimeout(minuterie);
    if (ouvert && ouvert !== o) ouvert.classList.remove('is-ouvert');
    ouvert = o;
    if (o) o.classList.add('is-ouvert');
  }
  onglets.forEach(function (o) {
    var lien = o.querySelector('a');
    o.addEventListener('pointerenter', function (e) {
      if (e.pointerType !== 'mouse') return;
      clearTimeout(minuterie);
      minuterie = setTimeout(function () { montrer(o); }, ouvert ? 60 : 140);
    });
    o.addEventListener('pointerleave', function () { clearTimeout(minuterie); minuterie = setTimeout(function () { montrer(null); }, 220); });
    o.addEventListener('click', function (e) {
      var va = e.target.closest('[data-va]');
      if (va) { e.preventDefault(); var x = va.getAttribute('data-va').split('/'); filtrer(x[0], x[1], true); }
      if (e.target.closest('a')) montrer(null);
      // le rayon lui-même : on le montre en entier
      if (e.target.closest('a') === lien) filtrer(lien.getAttribute('href').slice(1), '');
    });
    o.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowDown' && document.activeElement === lien) { e.preventDefault(); montrer(o); setTimeout(function () { o.querySelector('[data-panneau] a').focus(); }, 30); }
      if (e.key === 'Escape' && ouvert === o) { montrer(null); lien.focus(); }
    });
    o.addEventListener('focusout', function (e) { if (ouvert === o && e.relatedTarget && !o.contains(e.relatedTarget)) montrer(null); });
  });

  /* ---------- Le rayon où l'on se trouve ---------- */
  var liens = document.querySelectorAll('[data-onglet] > a');
  if ('IntersectionObserver' in window) {
    var obs = new IntersectionObserver(function (es) {
      es.forEach(function (x) {
        if (!x.isIntersecting) return;
        liens.forEach(function (a) {
          var ici = a.getAttribute('href') === '#' + x.target.id;
          if (ici) {
            a.setAttribute('aria-current', 'true');
            var nav = a.closest('nav');
            nav.scrollTo({ left: a.offsetLeft - nav.offsetLeft - 24, behavior: 'smooth' });
          } else a.removeAttribute('aria-current');
        });
      });
    }, { rootMargin: '-30% 0px -65% 0px' });
    document.querySelectorAll('[data-rayon]').forEach(function (r) { obs.observe(r); });
  }

  if (location.hash === '#chercher') champ.focus(); else depuisAdresse();
})();
