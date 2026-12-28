/* Les Treilles Gourmandes — le panier, présent sur toutes les pages (sans dépendance).
   Les choix sont gardés dans le navigateur, puis transmis à la boutique Odoo par la page passerelle
   (outils/boutique/passerelle-odoo.html). Une fois cette page installée et testée dans Odoo,
   passer « active » à true. */
(function () {
  'use strict';

  var PASSERELLE = window.LTG_PASSERELLE || {
    active: false,
    adresse: 'https://treilles-gourmand.odoo.com/commande-treilles',
    boutique: 'https://treilles-gourmand.odoo.com/shop'
  };
  var CLE = 'ltg-panier', CLE_ENVOI = 'ltg-panier-envoye', MAX = 99;
  var script = document.currentScript;
  var base = script ? script.getAttribute('src').replace(/assets\/js\/panier\.js.*$/, '') : '';

  var euros = function (n) { return n.toFixed(2).replace('.', ',') + ' €'; };
  var ech = function (s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  };
  var entier = function (n) { n = Math.floor(Number(n)); return n > 0 ? Math.min(n, MAX) : 0; };

  /* ---------- Mémoire ---------- */
  var memoire = null;
  function lire() {
    var brut;
    try { brut = JSON.parse(localStorage.getItem(CLE) || '[]'); } catch (e) { brut = memoire || []; }
    if (!Array.isArray(brut)) return [];
    return brut.filter(function (l) { return l && l.id > 0 && l.t > 0 && entier(l.q) && typeof l.p === 'number'; });
  }
  function ecrire(lignes) {
    memoire = lignes;
    try { localStorage.setItem(CLE, JSON.stringify(lignes)); } catch (e) { /* navigation privée : le panier vit le temps de la page */ }
    dessiner();
  }
  var nombre = function (l) { return l.reduce(function (s, x) { return s + x.q; }, 0); };
  var total = function (l) { return l.reduce(function (s, x) { return s + x.q * x.p; }, 0); };

  /* ---------- Boîtes ---------- */
  var boite = document.createElement('dialog');
  boite.className = 'pn';
  boite.setAttribute('aria-labelledby', 'pn-titre');
  document.body.appendChild(boite);

  var avis = document.createElement('div');
  avis.className = 'pn-avis';
  avis.setAttribute('role', 'status');
  document.body.appendChild(avis);
  var minuterie = null;

  var boutons = Array.prototype.slice.call(document.querySelectorAll('[data-panier-ouvrir]'));
  boutons.forEach(function (b) {
    var n = document.createElement('span');
    n.className = 'pn-nombre';
    n.setAttribute('aria-hidden', 'true');
    b.appendChild(n);
    b.addEventListener('click', function (e) { e.preventDefault(); ouvrir(); });
  });

  function ligneHtml(l) {
    var nom = ech(l.n) + (l.r ? ', <em>' + ech(l.r.charAt(0).toLowerCase() + l.r.slice(1)) + '</em>' : '');
    var clair = ech(l.n + (l.r ? ' ' + l.r : '') + (l.f ? ', ' + l.f : ''));
    return '<li class="pn-ligne" data-id="' + l.id + '">' +
      '<img src="' + base + 'assets/img/' + ech(l.i) + '-480.webp" width="96" height="96" alt="">' +
      '<div class="pn-ligne__texte"><p class="pn-ligne__nom">' + nom + '</p>' +
      '<p class="pn-ligne__format">' + (l.f ? ech(l.f) + ' · ' : '') + euros(l.p) + '</p>' +
      '<div class="pn-qte" role="group" aria-label="Quantité : ' + clair + '">' +
      '<button type="button" data-moins aria-label="' + (l.q === 1 ? 'Retirer' : 'En enlever un') + '">−</button>' +
      '<span aria-live="polite">' + l.q + '</span>' +
      '<button type="button" data-plus aria-label="En ajouter un"' + (l.q >= MAX ? ' disabled' : '') + '>+</button></div></div>' +
      '<div class="pn-ligne__fin"><p class="pn-ligne__prix">' + euros(l.p * l.q) + '</p>' +
      '<button type="button" class="pn-retirer" data-retirer aria-label="Retirer ' + clair + '">Retirer</button></div></li>';
  }

  function dessiner() {
    var l = lire(), n = nombre(l), envoye = false;
    try { envoye = !!localStorage.getItem(CLE_ENVOI); } catch (e) { /* rien */ }
    boutons.forEach(function (b) {
      b.setAttribute('aria-label', n ? 'Mon panier, ' + n + ' article' + (n > 1 ? 's' : '') : 'Mon panier, vide');
      b.querySelector('.pn-nombre').textContent = n || '';
      b.classList.toggle('a-des-articles', n > 0);
    });
    var tete = '<div class="pn__tete"><h2 id="pn-titre">Votre panier</h2>' +
      '<button type="button" class="pn__fermer" data-fermer aria-label="Fermer le panier"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l14 14M19 5 5 19"/></svg></button></div>';
    if (!n) {
      boite.innerHTML = tete + '<div class="pn__vide"><p class="pn__vide-titre">Rien sur la table <em>pour l\'instant.</em></p>' +
        '<p>Un foie gras, une terrine, un coffret : tout se choisit dans la boutique.</p>' +
        '<a class="bouton bouton--rouge" href="' + base + 'boutique-en-ligne.html" data-vers-boutique>Aller à la boutique</a></div>';
      return;
    }
    boite.innerHTML = tete +
      (envoye ? '<p class="pn__envoye">Ce panier a déjà été transmis à la commande. Si elle est passée, vous pouvez <button type="button" data-vider>le vider</button>.</p>' : '') +
      '<ul class="pn__lignes">' + l.map(ligneHtml).join('') + '</ul>' +
      '<div class="pn__pied"><p class="pn__total"><span>Total TTC</span><strong>' + euros(total(l)) + '</strong></p>' +
      '<p class="pn__note">Livraison ou retrait au Lion-d\'Angers : vous choisissez à l\'étape suivante.</p>' +
      '<button type="button" class="bouton bouton--rouge pn__commander" data-commander>Commander</button>' +
      '<div class="pn__bientot" role="alert" hidden></div></div>';
  }

  function ouvrir() {
    avis.classList.remove('is-la');
    dessiner();
    if (!boite.open) boite.showModal();
  }

  /* ---------- Actions ---------- */
  function ajouter(ligne, q) {
    var l = lire(), deja = l.filter(function (x) { return x.id === ligne.id; })[0];
    q = entier(q) || 1;
    if (deja) { deja.q = Math.min(MAX, deja.q + q); deja.p = ligne.p; } else { ligne.q = q; l.push(ligne); }
    oublierEnvoi();
    ecrire(l);
    boutons.forEach(function (b) { b.classList.remove('bat'); void b.offsetWidth; b.classList.add('bat'); });
    avis.innerHTML = '<img src="' + base + 'assets/img/' + ech(ligne.i) + '-480.webp" width="64" height="64" alt="">' +
      '<p><strong>' + ech(ligne.n) + '</strong><span>ajouté au panier</span></p><button type="button">Voir le panier</button>';
    avis.querySelector('button').addEventListener('click', ouvrir);
    avis.classList.add('is-la');
    clearTimeout(minuterie);
    minuterie = setTimeout(function () { avis.classList.remove('is-la'); }, 5000);
  }
  function oublierEnvoi() { try { localStorage.removeItem(CLE_ENVOI); } catch (e) { /* rien */ } }
  function changer(id, q) {
    var l = lire();
    l.forEach(function (x) { if (x.id === id) x.q = Math.min(MAX, q); });
    oublierEnvoi();
    ecrire(l.filter(function (x) { return x.q > 0; }));
  }

  function commander() {
    var l = lire();
    if (!l.length) return;
    if (!PASSERELLE.active) {
      var b = boite.querySelector('.pn__bientot');
      b.hidden = false;
      b.innerHTML = '<p>La commande n\'est pas encore reliée à cette page. Votre panier est gardé ici.</p>' +
        '<p>Pour commander dès maintenant : <a href="' + PASSERELLE.boutique + '">la boutique actuelle</a> ou le <a href="tel:+33241958282">02&nbsp;41&nbsp;95&nbsp;82&nbsp;82</a>.</p>';
      return;
    }
    // produit Odoo . format Odoo . quantité — après le « # », donc jamais envoyé dans l'adresse au serveur
    var liste = l.map(function (x) { return x.t + '.' + x.id + '.' + x.q; }).join(',');
    try { localStorage.setItem(CLE_ENVOI, '1'); } catch (e) { /* rien */ }
    var c = boite.querySelector('[data-commander]');
    c.disabled = true;
    c.textContent = 'Un instant…';
    window.location.href = PASSERELLE.adresse + '#p=' + liste;
  }

  boite.addEventListener('click', function (e) {
    if (e.target === boite) { boite.close(); return; }
    var b = e.target.closest('button, a');
    if (!b) return;
    if (b.hasAttribute('data-fermer')) return boite.close();
    if (b.hasAttribute('data-commander')) return commander();
    if (b.hasAttribute('data-vider')) { oublierEnvoi(); return ecrire([]); }
    if (b.hasAttribute('data-vers-boutique')) {
      if (document.querySelector('[data-barre]')) { e.preventDefault(); boite.close(); }
      return;
    }
    var ligne = b.closest('[data-id]');
    if (!ligne) return;
    var id = Number(ligne.getAttribute('data-id'));
    var courante = lire().filter(function (x) { return x.id === id; })[0];
    if (!courante) return;
    var role = b.hasAttribute('data-plus') ? 'data-plus' : b.hasAttribute('data-moins') ? 'data-moins' : 'data-retirer';
    changer(id, role === 'data-plus' ? courante.q + 1 : role === 'data-moins' ? courante.q - 1 : 0);
    // la liste est redessinée : le clavier retrouve sa place
    var suite = boite.querySelector('[data-id="' + id + '"] [' + role + ']:not([disabled])') || boite.querySelector('[data-fermer]');
    suite.focus({ preventScroll: true });
  });

  window.addEventListener('storage', function (e) { if (e.key === CLE || e.key === null) dessiner(); });
  // retour arrière depuis Odoo : la page revient telle quelle, le bouton aussi doit redevenir actif
  window.addEventListener('pageshow', function (e) { if (e.persisted) dessiner(); });

  window.LTG_PANIER = {
    ajouter: ajouter, ouvrir: ouvrir, lire: lire, euros: euros, ech: ech,
    /* prix, noms et photos suivent la dernière mise à jour de la boutique */
    actualiser: function (trouver) {
      var l = lire(), avant = JSON.stringify(l);
      l = l.map(function (x) { var v = trouver(x.id); if (v) v.q = x.q; return v; }).filter(Boolean);
      if (JSON.stringify(l) !== avant) ecrire(l);
    }
  };
  dessiner();
  if (window.location.hash === '#panier') ouvrir();
})();
