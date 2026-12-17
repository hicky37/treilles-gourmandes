/* Les Treilles Gourmandes — interactions de la page d'accueil (sans dépendance) */
(function () {
  'use strict';

  var doc = document.documentElement;
  doc.classList.add('js');
  var calme = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var pointeurFin = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  var borne = function (v, a, b) { return Math.min(b, Math.max(a, v)); };

  /* ---------- En-tête : se resserre au défilement ---------- */
  var entete = document.querySelector('[data-entete]');
  if (entete) {
    // sur l'accueil, l'en-tête se pose sur l'ouverture, puis redevient blanc au défilement
    if (document.querySelector('[data-ouverture]')) doc.classList.add('entete-sur');
    var majEntete = function () { entete.classList.toggle('is-defile', window.scrollY > 40); };
    majEntete();
    window.addEventListener('scroll', majEntete, { passive: true });
  }

  /* ---------- En-tête : le grand menu (survol à la souris, bouton au clavier) ---------- */
  var megaItems = entete ? entete.querySelectorAll('[data-mega]') : [];
  if (megaItems.length) {
    var megaOuvert = null, megaMinuterie = null, megaCharge = false;
    var grandEcran = window.matchMedia('(min-width: 1181px)');
    var chargerMega = function () {
      if (megaCharge) return;
      megaCharge = true;
      entete.querySelectorAll('.mega img[data-src]').forEach(function (img) {
        img.src = img.getAttribute('data-src');
        img.removeAttribute('data-src');
      });
    };
    var montrerMega = function (item) {
      clearTimeout(megaMinuterie);
      if (megaOuvert === item) return;
      if (megaOuvert) {
        megaOuvert.classList.remove('is-ouvert');
        megaOuvert.querySelector('.entete__deplier').setAttribute('aria-expanded', 'false');
      }
      megaOuvert = item;
      if (item) {
        chargerMega();
        item.classList.add('is-ouvert');
        item.querySelector('.entete__deplier').setAttribute('aria-expanded', 'true');
      }
      entete.classList.toggle('is-mega', !!item);
    };
    megaItems.forEach(function (item) {
      if (pointeurFin) {
        item.addEventListener('mouseenter', function () {
          if (!grandEcran.matches) return;
          clearTimeout(megaMinuterie);
          megaMinuterie = setTimeout(function () { montrerMega(item); }, megaOuvert ? 0 : 120);
        });
        item.addEventListener('mouseleave', function () {
          clearTimeout(megaMinuterie);
          megaMinuterie = setTimeout(function () { montrerMega(null); }, 200);
        });
      }
      item.querySelector('.entete__deplier').addEventListener('click', function () {
        montrerMega(megaOuvert === item ? null : item);
      });
      item.addEventListener('focusout', function (e) {
        if (megaOuvert === item && !item.contains(e.relatedTarget)) montrerMega(null);
      });
    });
    entete.querySelectorAll('.entete__nav a').forEach(function (a) {
      a.addEventListener('click', function () { montrerMega(null); });
    });
    var voile = entete.querySelector('[data-mega-voile]');
    if (voile) voile.addEventListener('click', function () { montrerMega(null); });
    document.addEventListener('keydown', function (e) {
      if (e.key !== 'Escape' || !megaOuvert) return;
      var retour = megaOuvert.contains(document.activeElement) ? megaOuvert.querySelector('.entete__deplier') : null;
      montrerMega(null);
      if (retour) retour.focus();
    });
    var fermerSiPetit = function () { if (!grandEcran.matches) montrerMega(null); };
    if (grandEcran.addEventListener) grandEcran.addEventListener('change', fermerSiPetit);
  }

  /* ---------- Tiroir mobile ---------- */
  var tiroir = document.querySelector('[data-tiroir]');
  var ouvrir = document.querySelector('[data-menu-ouvrir]');
  if (tiroir && ouvrir) {
    var fermer = function () {
      tiroir.classList.remove('is-ouvert');
      ouvrir.setAttribute('aria-expanded', 'false');
      document.body.style.overflow = '';
      setTimeout(function () { tiroir.hidden = true; }, calme ? 0 : 550);
      ouvrir.focus();
    };
    ouvrir.addEventListener('click', function () {
      tiroir.hidden = false;
      requestAnimationFrame(function () { tiroir.classList.add('is-ouvert'); });
      ouvrir.setAttribute('aria-expanded', 'true');
      document.body.style.overflow = 'hidden';
      var premier = tiroir.querySelector('.tiroir__nav a');
      if (premier) premier.focus();
    });
    tiroir.querySelectorAll('[data-menu-fermer], .tiroir__nav a').forEach(function (el) {
      el.addEventListener('click', fermer);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && !tiroir.hidden) fermer();
    });
  }

  /* ---------- Ouverture : trois tableaux qui se relaient ---------- */
  var ouverture = document.querySelector('[data-ouverture]');
  if (ouverture) {
    var tableaux = ouverture.querySelectorAll('[data-tableau]');
    var puces = ouverture.querySelectorAll('[data-puce]');
    var pause = ouverture.querySelector('[data-pause]');
    var pauseTexte = ouverture.querySelector('[data-pause-texte]');
    var courant = 0;
    var abonnes = [];   // les tableaux interactifs écoutent les changements

    var montrer = function (i, depuisClavier) {
      i = (i + tableaux.length) % tableaux.length;
      if (i === courant) return;
      ouverture.classList.remove('is-premiere');
      courant = i;
      tableaux.forEach(function (t, k) {
        var actif = k === courant;
        t.classList.toggle('is-actif', actif);
        if (actif) t.removeAttribute('inert'); else t.setAttribute('inert', '');
      });
      puces.forEach(function (p, k) {
        var actif = k === courant;
        p.classList.toggle('is-actif', actif);
        p.setAttribute('aria-selected', actif ? 'true' : 'false');
        p.tabIndex = actif ? 0 : -1;
        // relance la jauge de progression du tableau affiché
        var jauge = p.querySelector('.puce__ligne i');
        if (actif && jauge) { jauge.style.animation = 'none'; void jauge.offsetWidth; jauge.style.animation = ''; }
      });
      // un tableau clair fait passer les commandes à l'encre
      var ton = tableaux[courant].getAttribute('data-ton');
      if (ton) ouverture.setAttribute('data-ton', ton); else ouverture.removeAttribute('data-ton');
      if (entete) { if (ton) entete.setAttribute('data-ton', ton); else entete.removeAttribute('data-ton'); }
      abonnes.forEach(function (f) { f(courant); });
      if (depuisClavier && puces[courant]) puces[courant].focus();
    };

    tableaux.forEach(function (t, k) { if (k !== 0) t.setAttribute('inert', ''); });
    puces.forEach(function (p, k) {
      p.tabIndex = k === 0 ? 0 : -1;
      p.addEventListener('click', function () { montrer(k); });
      p.addEventListener('keydown', function (e) {
        if (e.key === 'ArrowRight') { e.preventDefault(); montrer(courant + 1, true); }
        if (e.key === 'ArrowLeft') { e.preventDefault(); montrer(courant - 1, true); }
      });
    });

    var ouvPrec = ouverture.querySelector('[data-ouv-prec]');
    var ouvSuiv = ouverture.querySelector('[data-ouv-suiv]');
    var relancerAuto = null;
    if (ouvPrec) ouvPrec.addEventListener('click', function () { montrer(courant - 1); if (relancerAuto) relancerAuto(); });
    if (ouvSuiv) ouvSuiv.addEventListener('click', function () { montrer(courant + 1); if (relancerAuto) relancerAuto(); });

    // Défilement automatique lent, jamais si l'utilisateur préfère le calme.
    if (!calme && tableaux.length > 1) {
      ouverture.classList.add('is-auto');
      var dureeOuverture = 6000;
      var timerOuverture = null;
      var planifier = function () {
        clearTimeout(timerOuverture);
        timerOuverture = setTimeout(function () {
          if (!ouverture.classList.contains('is-arret') && !ouverture.classList.contains('is-hors') && !ouverture.classList.contains('is-survol')) {
            montrer(courant + 1);
          }
          planifier();
        }, dureeOuverture);
      };
      relancerAuto = planifier;
      planifier();
      if (pause) {
        pause.addEventListener('click', function () {
          var arret = ouverture.classList.toggle('is-arret');
          pause.setAttribute('aria-pressed', arret ? 'true' : 'false');
          if (pauseTexte) pauseTexte.textContent = arret ? 'Reprendre le défilement' : 'Mettre en pause le défilement';
        });
      }
      if ('IntersectionObserver' in window) {
        new IntersectionObserver(function (e) {
          ouverture.classList.toggle('is-hors', !e[0].isIntersecting);
        }, { threshold: 0.35 }).observe(ouverture);
      }
    } else {
      if (pause) pause.style.display = 'none';
    }

    // La pièce suit très légèrement le regard (souris fine uniquement)
    if (!calme && pointeurFin) {
      var pieces = ouverture.querySelectorAll('[data-piece]');
      var cible = { x: 0, y: 0 }, pos = { x: 0, y: 0 }, anim = null;
      var boucle = function () {
        pos.x += (cible.x - pos.x) * 0.06;
        pos.y += (cible.y - pos.y) * 0.06;
        pieces.forEach(function (p) {
          var a = parseFloat(p.getAttribute('data-amplitude')) || 1;
          p.style.transform = 'translate3d(' + (pos.x * a).toFixed(2) + 'px,' + (pos.y * a).toFixed(2) + 'px,0) rotate(' + (pos.x * a * 0.04).toFixed(3) + 'deg)';
        });
        if (Math.abs(cible.x - pos.x) > 0.05 || Math.abs(cible.y - pos.y) > 0.05) anim = requestAnimationFrame(boucle);
        else anim = null;
      };
      ouverture.addEventListener('pointermove', function (e) {
        var r = ouverture.getBoundingClientRect();
        cible.x = ((e.clientX - r.left) / r.width - 0.5) * 18;
        cible.y = ((e.clientY - r.top) / r.height - 0.5) * 10;
        if (!anim) anim = requestAnimationFrame(boucle);
      });
      ouverture.addEventListener('pointerleave', function () {
        cible.x = 0; cible.y = 0;
        if (!anim) anim = requestAnimationFrame(boucle);
      });
    }

    // le défilement attend pendant que la main joue avec la lumière ou les bocaux
    ouverture.querySelectorAll('[data-lampe-scene], [data-cadeau-scene]').forEach(function (z) {
      z.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') ouverture.classList.add('is-survol'); });
      z.addEventListener('pointerleave', function () { ouverture.classList.remove('is-survol'); });
    });

    /* II. La lampe : la lumière suit la main, ou tourne seule autour du lobe */
    var lampe = ouverture.querySelector('[data-lampe]');
    var scene = lampe && lampe.querySelector('[data-lampe-scene]');
    var jour = lampe && lampe.querySelector('.lampe__jour');
    if (lampe && scene && jour && !calme) {
      lampe.classList.add('is-lampe');
      var L = { x: 0, y: 0, cx: 0, cy: 0, pret: false, raf: null, main: false, repos: 0, t: 0 };
      var ecranVisible = true;
      var ecrire = function () {
        var rj = jour.getBoundingClientRect(), rt = lampe.getBoundingClientRect();
        lampe.style.setProperty('--lx', ((L.x - rj.left) / rj.width * 100).toFixed(2) + '%');
        lampe.style.setProperty('--ly', ((L.y - rj.top) / rj.height * 100).toFixed(2) + '%');
        lampe.style.setProperty('--gx', ((L.x - rt.left) / rt.width * 100).toFixed(2) + '%');
        lampe.style.setProperty('--gy', ((L.y - rt.top) / rt.height * 100).toFixed(2) + '%');
      };
      // sans la main, la lumière décrit une lente ellipse sur le lobe
      var orbite = function (temps) {
        var r = scene.getBoundingClientRect();
        var a = temps / 2600;
        L.cx = r.left + r.width * (0.5 + 0.3 * Math.cos(a));
        L.cy = r.top + r.height * (0.48 + 0.26 * Math.sin(a * 1.6));
      };
      var tournerLampe = function (temps) {
        L.raf = null;
        if (!lampe.classList.contains('is-actif') || !ecranVisible || document.hidden) return;
        if (!L.main && temps > L.repos) orbite(temps);
        if (!L.pret) { L.x = L.cx; L.y = L.cy; L.pret = true; }
        L.x += (L.cx - L.x) * (L.main ? 0.16 : 0.05);
        L.y += (L.cy - L.y) * (L.main ? 0.16 : 0.05);
        ecrire();
        L.raf = requestAnimationFrame(tournerLampe);
      };
      var lancer = function () { if (!L.raf) L.raf = requestAnimationFrame(tournerLampe); };
      lampe.addEventListener('pointermove', function (e) {
        if (e.pointerType !== 'mouse' && e.pointerType !== 'pen') return;
        L.main = true; L.cx = e.clientX; L.cy = e.clientY;
        lampe.classList.add('is-eclaire');
        lancer();
      });
      lampe.addEventListener('pointerleave', function () {
        L.main = false; L.repos = performance.now() + 1200;
      });
      // au doigt : on pose la lumière là où l'on touche, puis elle reprend sa ronde
      scene.addEventListener('pointerdown', function (e) {
        if (e.pointerType === 'mouse') return;
        L.cx = e.clientX; L.cy = e.clientY; L.repos = performance.now() + 2600;
        lancer();
      });
      if ('IntersectionObserver' in window) {
        new IntersectionObserver(function (e) {
          ecranVisible = e[0].isIntersecting;
          if (ecranVisible) lancer();
        }).observe(lampe);
      }
      document.addEventListener('visibilitychange', function () { if (!document.hidden) lancer(); });
      abonnes.push(function (i) { if (tableaux[i] === lampe) { L.pret = false; lancer(); } });
    }

    /* III. Le coffret à dénouer : la main entrouvre le papier, le clic dénoue le ruban */
    var cadeauT = ouverture.querySelector('[data-cadeau]');
    var cadeau = cadeauT && cadeauT.querySelector('[data-cadeau-scene]');
    if (cadeauT && cadeau) {
      var noeud = cadeau.querySelector('[data-cadeau-noeud]');
      var visuelsCoffret = cadeau.querySelectorAll('.cadeau__img');
      var onglets = cadeauT.querySelectorAll('[data-coffret]');
      var cPrix = cadeauT.querySelector('[data-coffret-prix]');
      var cNom = cadeauT.querySelector('[data-coffret-nom]');
      var ouvrirCadeau = function () {
        cadeau.classList.add('is-ouvert');
        cadeau.style.setProperty('--ouvre', 0);
        if (noeud) noeud.setAttribute('aria-expanded', 'true');
      };
      var fermerCadeau = function () {
        cadeau.classList.remove('is-ouvert');
        if (noeud) noeud.setAttribute('aria-expanded', 'false');
      };
      if (calme) ouvrirCadeau();
      cadeau.addEventListener('click', ouvrirCadeau);
      // plus la main approche du nœud, plus le papier s'entrouvre
      if (pointeurFin && !calme) {
        cadeau.addEventListener('pointermove', function (e) {
          if (cadeau.classList.contains('is-ouvert')) return;
          var r = cadeau.getBoundingClientRect();
          var dx = (e.clientX - (r.left + r.width / 2)) / (r.width / 2);
          var dy = (e.clientY - (r.top + r.height / 2)) / (r.height / 2);
          cadeau.style.setProperty('--ouvre', borne(1 - Math.sqrt(dx * dx + dy * dy), 0, 1).toFixed(3));
        });
        cadeau.addEventListener('pointerleave', function () { cadeau.style.setProperty('--ouvre', 0); });
      }
      onglets.forEach(function (o, k) {
        o.addEventListener('click', function () {
          onglets.forEach(function (x) { x.setAttribute('aria-pressed', x === o ? 'true' : 'false'); });
          visuelsCoffret.forEach(function (v, n) { v.classList.toggle('is-actif', n === k); });
          if (cPrix) cPrix.textContent = o.getAttribute('data-prix');
          if (cNom) cNom.textContent = o.getAttribute('data-nom');
          ouvrirCadeau();
        });
      });
      // à chaque retour sur le tableau, le paquet est de nouveau noué
      abonnes.push(function (i) { if (tableaux[i] === cadeauT && !calme) fermerCadeau(); });
    }
  }

  /* ---------- Le foie gras : une vitrine que l'on parcourt, pièce par pièce ---------- */
  var allerGamme = null, allerCarte = null;
  var vitrine = document.querySelector('[data-vitrine]');
  if (vitrine) {
    var fenetre = vitrine.querySelector('[data-vitrine-fenetre]');
    var comptoir = vitrine.querySelector('[data-vitrine-comptoir]');
    var placards = Array.prototype.slice.call(vitrine.querySelectorAll('[data-gamme-onglet]'));
    var vPieces = vitrine.querySelectorAll('[data-vitrine-piece]');
    var vFiches = Array.prototype.slice.call(document.querySelectorAll('[data-gamme-fiche]'));
    var etiquette = vitrine.querySelector('[data-etiquette]');
    var etPrix = vitrine.querySelector('[data-etiquette-prix]');
    var etFormat = vitrine.querySelector('[data-etiquette-format]');
    var reflet = vitrine.querySelector('[data-vitrine-reflet]');
    var vPrec = vitrine.querySelector('[data-vitrine-prec]');
    var vSuiv = vitrine.querySelector('[data-vitrine-suiv]');
    var vActif = -1, vCible = null, minuteurVCible = null, minuteurEt = null, finGlisse = 0, vueVitrine = false;

    var centreDe = function (i) { var p = placards[i]; return comptoir.offsetLeft + p.offsetLeft + p.offsetWidth / 2; };
    var plusProche = function () {
      var c = fenetre.scrollLeft + fenetre.clientWidth / 2, best = 0, d = Infinity;
      placards.forEach(function (p, k) { var e = Math.abs(centreDe(k) - c); if (e < d) { d = e; best = k; } });
      return { i: best, d: d };
    };
    var poserEtiquette = function (i) {
      var f = vFiches[i];
      var demi = parseFloat(f.getAttribute('data-l')) / 200 * comptoir.offsetWidth;
      var haut = parseFloat(f.getAttribute('data-t')) / 100 * fenetre.clientHeight;
      etiquette.style.setProperty('--tx', Math.round(demi + 16) + 'px');
      etiquette.style.setProperty('--ty', Math.round(Math.max(28, haut + 6)) + 'px');
      etPrix.textContent = f.getAttribute('data-prix');
      etFormat.textContent = f.getAttribute('data-format');
    };
    // l'étiquette se cache pendant le mouvement, puis se balance à côté de la pièce choisie
    var reveilEtiquette = function () {
      clearTimeout(minuteurEt);
      minuteurEt = setTimeout(function () {
        poserEtiquette(vActif);
        etiquette.classList.remove('is-cache', 'is-balance');
        void etiquette.offsetWidth;
        if (!calme && vueVitrine) etiquette.classList.add('is-balance');
      }, 170);
    };
    var montrerFacon = function (i) {
      if (i === vActif) return;
      vActif = i;
      placards.forEach(function (p, k) {
        var on = k === i;
        p.classList.toggle('is-actif', on);
        p.setAttribute('aria-selected', on ? 'true' : 'false');
        p.tabIndex = on ? 0 : -1;
      });
      vFiches.forEach(function (f, k) { f.classList.toggle('is-actif', k === i); });
      if (vPrec) vPrec.disabled = i === 0;
      if (vSuiv) vSuiv.disabled = i === placards.length - 1;
    };
    var centrer = function (i, doux) {
      i = borne(i, 0, placards.length - 1);
      vCible = i;
      clearTimeout(minuteurVCible);
      minuteurVCible = setTimeout(function () { vCible = null; }, 1400);
      montrerFacon(i);
      fenetre.scrollTo({ left: centreDe(i) - fenetre.clientWidth / 2, behavior: doux === false || calme ? 'auto' : 'smooth' });
      reveilEtiquette();
    };
    allerGamme = function (i) { centrer(i); };

    var vImage = false;
    fenetre.addEventListener('scroll', function () {
      etiquette.classList.add('is-cache');
      if (!vImage) {
        vImage = true;
        requestAnimationFrame(function () {
          vImage = false;
          var p = plusProche();
          if (vCible !== null) { if (p.i === vCible && p.d < 3) vCible = null; }
          else montrerFacon(p.i);
          if (reflet) reflet.style.setProperty('--decal', (-fenetre.scrollLeft * 0.05).toFixed(1) + 'px');
        });
      }
      reveilEtiquette();
    }, { passive: true });

    placards.forEach(function (p, k) {
      p.addEventListener('click', function () { if (Date.now() - finGlisse > 250) centrer(k); });
      p.addEventListener('keydown', function (e) {
        var n = null;
        if (e.key === 'ArrowRight') n = k + 1; else if (e.key === 'ArrowLeft') n = k - 1;
        else if (e.key === 'Home') n = 0; else if (e.key === 'End') n = placards.length - 1;
        if (n === null) return;
        e.preventDefault();
        n = borne(n, 0, placards.length - 1);
        placards[n].focus({ preventScroll: true });
        centrer(n);
      });
    });
    vPieces.forEach(function (pc) {
      pc.addEventListener('click', function () { if (Date.now() - finGlisse > 250) centrer(parseInt(pc.getAttribute('data-vitrine-piece'), 10)); });
    });
    if (vPrec) vPrec.addEventListener('click', function () { centrer(vActif - 1); });
    if (vSuiv) vSuiv.addEventListener('click', function () { centrer(vActif + 1); });

    // à la souris, on fait glisser le comptoir comme on longe une vitrine
    var glisse = null;
    fenetre.addEventListener('pointerdown', function (e) {
      if (e.pointerType !== 'mouse' || e.button !== 0) return;
      glisse = { x: e.clientX, s: fenetre.scrollLeft, bouge: false };
    });
    window.addEventListener('pointermove', function (e) {
      if (!glisse) return;
      var dx = e.clientX - glisse.x;
      if (!glisse.bouge && Math.abs(dx) > 6) { glisse.bouge = true; vCible = null; fenetre.classList.add('is-glisse'); }
      if (glisse.bouge) fenetre.scrollLeft = glisse.s - dx;
    });
    window.addEventListener('pointerup', function () {
      if (!glisse) return;
      var bouge = glisse.bouge;
      glisse = null;
      if (!bouge) return;
      finGlisse = Date.now();
      var p = plusProche();
      fenetre.classList.remove('is-glisse');
      centrer(p.i);
    });

    // depuis une fiche, aller à la carte recette correspondante
    document.querySelectorAll('[data-vers-carte]').forEach(function (a) {
      a.addEventListener('click', function () {
        var i = parseInt(a.getAttribute('data-vers-carte'), 10);
        setTimeout(function () { if (allerCarte) allerCarte(i); }, 450);
      });
    });

    var recaler = function () { if (vActif >= 0) { fenetre.scrollLeft = centreDe(vActif) - fenetre.clientWidth / 2; poserEtiquette(vActif); } };
    var minuteurTaille = null;
    window.addEventListener('resize', function () { clearTimeout(minuteurTaille); minuteurTaille = setTimeout(recaler, 120); });

    montrerFacon(2);
    recaler();
    etiquette.classList.add('is-cache');
    // l'étiquette ne se balance qu'une fois la vitrine sous les yeux
    if ('IntersectionObserver' in window) {
      var obsV = new IntersectionObserver(function (entrees) {
        if (!entrees[0].isIntersecting) return;
        vueVitrine = true;
        reveilEtiquette();
        obsV.disconnect();
      }, { threshold: 0.45 });
      obsV.observe(fenetre);
    } else { vueVitrine = true; reveilEtiquette(); }
  }

  /* ---------- Rail des incontournables ---------- */
  var cadre = document.querySelector('[data-rail-cadre]');
  var rail = document.querySelector('[data-rail]');
  if (cadre && rail) {
    var prec = document.querySelector('[data-rail-prec]');
    var suiv = document.querySelector('[data-rail-suiv]');
    var barre = document.querySelector('[data-rail-barre]');
    var compte = document.querySelector('[data-rail-compte]');
    var total = document.querySelector('[data-rail-total]');
    var fiches = rail.querySelectorAll('.fiche');
    var comportement = calme ? 'auto' : 'smooth';
    var deux = function (n) { return (n < 10 ? '0' : '') + n; };
    if (total) total.textContent = deux(fiches.length);

    var pas = function () {
      var ecart = parseFloat(getComputedStyle(rail).columnGap) || 0;
      return fiches.length ? fiches[0].getBoundingClientRect().width + ecart : rail.clientWidth;
    };
    var max = function () { return rail.scrollWidth - rail.clientWidth; };

    var majRail = function () {
      var m = max(), x = rail.scrollLeft;
      var debut = x <= 2, fin = x >= m - 2;
      if (prec) prec.disabled = debut;
      if (suiv) suiv.disabled = fin;
      cadre.classList.toggle('is-debut', debut);
      cadre.classList.toggle('is-fin', fin);
      // barre de progression : sa largeur montre la part visible, sa place la position
      if (barre) {
        var part = rail.scrollWidth ? rail.clientWidth / rail.scrollWidth : 1;
        var piste = barre.parentElement.clientWidth;
        var l = Math.max(24, piste * part);
        barre.style.width = l + 'px';
        barre.style.transform = 'translateX(' + ((piste - l) * (m > 0 ? x / m : 0)).toFixed(1) + 'px)';
      }
      if (compte) {
        var p = pas();
        var premier = Math.min(fiches.length, Math.round(x / p) + 1);
        var visibles = Math.max(1, Math.floor((rail.clientWidth + 4) / p));
        var dernier = fin ? fiches.length : Math.min(fiches.length, premier + visibles - 1);
        compte.textContent = deux(premier) + ' — ' + deux(dernier);
      }
    };

    var aller = function (dir, ampleur) {
      rail.scrollBy({ left: dir * (ampleur || pas()), behavior: comportement });
    };
    if (prec) prec.addEventListener('click', function () { aller(-1); });
    if (suiv) suiv.addEventListener('click', function () { aller(1); });
    rail.addEventListener('scroll', majRail, { passive: true });
    window.addEventListener('resize', majRail);
    majRail();

    // Bords actifs : la souris posée au bord fait glisser le rail,
    // d'autant plus vite qu'elle s'approche du bord ; un clic saute une page.
    if (pointeurFin) {
      var vitesse = 0, sens = 0, boucleRail = null, repos = 0, glisseFin = null;
      var tourner = function () {
        if (sens && performance.now() > repos) {
          rail.classList.add('is-glisse');
          rail.scrollLeft += sens * vitesse;
        }
        boucleRail = sens ? requestAnimationFrame(tourner) : null;
      };
      var relacher = function () {
        clearTimeout(glisseFin);
        glisseFin = setTimeout(function () { rail.classList.remove('is-glisse'); }, 220);
      };
      cadre.querySelectorAll('[data-rail-bord]').forEach(function (bord) {
        var d = parseInt(bord.getAttribute('data-rail-bord'), 10);
        bord.addEventListener('pointermove', function (e) {
          var r = bord.getBoundingClientRect();
          // profondeur dans la zone : 0 côté intérieur, 1 contre le bord
          var profondeur = d > 0 ? (e.clientX - r.left) / r.width : (r.right - e.clientX) / r.width;
          profondeur = borne(profondeur, 0, 1);
          vitesse = 2 + Math.pow(profondeur, 2) * 14;
          // le disque suit la souris en hauteur, sans quitter l'image des fiches
          var haut = fiches.length ? fiches[0].querySelector('.fiche__visuel').getBoundingClientRect().height : r.height;
          bord.style.setProperty('--y', borne(e.clientY - r.top, 40, Math.max(40, haut - 40)) + 'px');
          if (!calme && !sens) { sens = d; if (!boucleRail) boucleRail = requestAnimationFrame(tourner); }
        });
        bord.addEventListener('pointerleave', function () { sens = 0; bord.classList.remove('is-presse'); relacher(); });
        bord.addEventListener('pointerdown', function () { bord.classList.add('is-presse'); });
        bord.addEventListener('pointerup', function () { bord.classList.remove('is-presse'); });
        bord.addEventListener('click', function () {
          repos = performance.now() + 650;          // le glissement s'efface le temps du saut
          rail.classList.add('is-glisse');
          rail.scrollBy({ left: d * rail.clientWidth * 0.75, behavior: comportement });
          relacher();
        });
      });

      // Glisser à la souris, avec un seuil pour ne pas gêner le clic
      var tire = null;
      rail.addEventListener('pointerdown', function (e) {
        if (e.pointerType !== 'mouse' || e.button !== 0) return;
        tire = { x: e.clientX, depart: rail.scrollLeft, bouge: false, id: e.pointerId };
      });
      rail.addEventListener('pointermove', function (e) {
        if (!tire) return;
        var dx = e.clientX - tire.x;
        if (!tire.bouge && Math.abs(dx) > 6) {
          tire.bouge = true;
          rail.setPointerCapture(tire.id);
          rail.classList.add('is-tire', 'is-glisse');
          cadre.classList.add('is-tire');
        }
        if (tire.bouge) rail.scrollLeft = tire.depart - dx;
      });
      var finTire = function () {
        if (!tire) return;
        if (tire.bouge) {
          rail.classList.remove('is-tire');
          cadre.classList.remove('is-tire');
          relacher();
          // le clic qui suit un glisser n'ouvre pas la fiche
          var bloque = function (ev) { ev.preventDefault(); ev.stopPropagation(); };
          rail.addEventListener('click', bloque, true);
          setTimeout(function () { rail.removeEventListener('click', bloque, true); }, 0);
        }
        tire = null;
      };
      rail.addEventListener('pointerup', finTire);
      rail.addEventListener('pointercancel', finTire);
    }
  }

  /* ---------- Fiches : le format choisi change la photo, le conditionnement et le prix ---------- */
  document.querySelectorAll('[data-fiche]').forEach(function (fiche) {
    var boutons = fiche.querySelectorAll('.taille');
    if (!boutons.length) return;
    var img = fiche.querySelector('[data-fiche-image]');
    var format = fiche.querySelector('[data-fiche-format]');
    var prix = fiche.querySelector('[data-fiche-prix]');
    var titre = fiche.querySelector('.fiche__nom').textContent + ' ' + fiche.querySelector('.fiche__precision').textContent;
    var choisi = fiche.querySelector('.taille[aria-pressed="true"]') || boutons[0];
    var affiche = choisi.getAttribute('data-image');
    var jeu = function (nom) {
      var b = 'assets/img/produits/' + nom;
      return { src: b + '-540.webp', srcset: b + '-540.webp 540w, ' + b + '-900.webp 900w' };
    };
    var precharge = function (nom) {
      var i = new Image(), j = jeu(nom);
      i.sizes = img.sizes; i.srcset = j.srcset; i.src = j.src;
      return i;
    };
    var poser = function (b) {
      format.textContent = b.getAttribute('data-format');
      prix.textContent = b.getAttribute('data-prix');
      var nom = b.getAttribute('data-image');
      if (nom === affiche) return;
      affiche = nom;
      var i = precharge(nom);
      img.classList.add('is-change');
      var montrer = function () {
        if (affiche !== nom) return;              // un autre format a été survolé entre-temps
        img.srcset = i.srcset; img.src = i.src;
        img.alt = titre + ', ' + b.getAttribute('data-format');
        requestAnimationFrame(function () { img.classList.remove('is-change'); });
      };
      if (i.decode) i.decode().then(montrer, montrer); else i.onload = montrer;
    };
    boutons.forEach(function (b) {
      b.addEventListener('click', function () {
        choisi = b;
        boutons.forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
        poser(b);
      });
      // à la souris, survoler un format le montre aussitôt ; le choix reste celui du clic
      if (pointeurFin) b.addEventListener('mouseenter', function () { poser(b); });
    });
    if (pointeurFin) {
      fiche.querySelector('.fiche__tailles').addEventListener('mouseleave', function () { poser(choisi); });
      var chauffer = function () {
        boutons.forEach(function (b) { precharge(b.getAttribute('data-image')); });
        fiche.removeEventListener('pointerenter', chauffer);
      };
      fiche.addEventListener('pointerenter', chauffer);
    }
  });

  /* ---------- La Maison : du croquis à la pierre ---------- */
  var revelation = document.querySelector('[data-revelation-scene]');
  if (revelation) {
    var survol = false, rCourant = 0.5, rCible = 0.5, animR = null;
    var poserR = function () {
      rCourant += (rCible - rCourant) * (calme ? 1 : 0.12);
      revelation.style.setProperty('--r', rCourant.toFixed(4));
      animR = Math.abs(rCible - rCourant) > 0.001 ? requestAnimationFrame(poserR) : null;
    };
    var viser = function (v) { rCible = borne(v, 0, 1); if (!animR) animR = requestAnimationFrame(poserR); };
    // au défilement : le trait d'or balaie l'image, le croquis cède la place à la ferme
    var parDefilement = function () {
      if (survol) return;
      var r = revelation.getBoundingClientRect();
      var vh = window.innerHeight;
      var p = (vh - r.top) / (vh + r.height);       // 0 : l'image entre ; 1 : elle sort
      viser(1 - borne((p - 0.28) / 0.42, 0, 1) * 0.92);
    };
    if (calme) viser(0.5); else {
      window.addEventListener('scroll', parDefilement, { passive: true });
      parDefilement();
    }
    revelation.addEventListener('pointermove', function (e) {
      if (e.pointerType !== 'mouse' && e.pointerType !== 'pen') return;
      survol = true;
      var r = revelation.getBoundingClientRect();
      viser((e.clientX - r.left) / r.width);
    });
    revelation.addEventListener('pointerleave', function () {
      survol = false;
      if (calme) viser(0.5); else parDefilement();
    });
  }

  /* ---------- La Maison en une phrase : chaque mot cache une image ---------- */
  var pepite = document.querySelector('[data-pepite]');
  if (pepite) {
    var apercu = pepite.querySelector('[data-pepite-apercu]');
    var tirages = apercu ? apercu.querySelectorAll('img') : [];
    var mots = pepite.querySelectorAll('[data-pepite-mot]');
    var angles = [-4, 3, -2.5, 3.5];
    var P = { x: 0, y: 0, cx: 0, cy: 0, raf: null };
    var dessiner = function () {
      P.raf = null;
      P.x += (P.cx - P.x) * (calme ? 1 : 0.2);
      P.y += (P.cy - P.y) * (calme ? 1 : 0.2);
      apercu.style.transform = 'translate3d(' + P.x.toFixed(1) + 'px,' + P.y.toFixed(1) + 'px,0)';
      if (Math.abs(P.cx - P.x) > 0.3 || Math.abs(P.cy - P.y) > 0.3) P.raf = requestAnimationFrame(dessiner);
    };
    // l'aperçu flotte au-dessus du curseur : la phrase reste lisible,
    // et il ne sort jamais du bandeau par les côtés
    var viserPoint = function (x, y, saut) {
      var r = pepite.getBoundingClientRect();
      var w = apercu.offsetWidth, h = apercu.offsetHeight;
      P.cx = borne(x - r.left - w / 2, 12, r.width - w - 12);
      P.cy = y - r.top - h - 30;
      if (saut) { P.x = P.cx; P.y = P.cy; }
      if (!P.raf) P.raf = requestAnimationFrame(dessiner);
    };
    var montrerMot = function (i) {
      tirages.forEach(function (im, k) { im.classList.toggle('is-actif', k === i); });
      mots.forEach(function (m, k) { m.classList.toggle('is-vu', k === i); });
      apercu.style.setProperty('--rot', angles[i] + 'deg');
      apercu.classList.add('is-visible');
    };
    var cacherMot = function () {
      apercu.classList.remove('is-visible');
      mots.forEach(function (m) { m.classList.remove('is-vu'); });
    };
    if (apercu) {
      mots.forEach(function (m) {
        var i = parseInt(m.getAttribute('data-pepite-mot'), 10);
        m.addEventListener('pointerenter', function (e) {
          if (e.pointerType !== 'mouse') return;
          var deja = apercu.classList.contains('is-visible');
          montrerMot(i); viserPoint(e.clientX, e.clientY, !deja);
        });
        m.addEventListener('pointermove', function (e) { if (e.pointerType === 'mouse') viserPoint(e.clientX, e.clientY); });
        m.addEventListener('pointerleave', cacherMot);
        m.addEventListener('focus', function () {
          var r = m.getBoundingClientRect();
          montrerMot(i); viserPoint(r.right, r.top + r.height / 2, true);
        });
        m.addEventListener('blur', cacherMot);
      });
    }
  }

  /* ---------- À table : on tire une carte du paquet, on la retourne pour lire la recette ---------- */
  var atable = document.querySelector('[data-atable]');
  if (atable) {
    var paquet = atable.querySelector('[data-paquet]');
    var cartesP = Array.prototype.slice.call(atable.querySelectorAll('[data-carte]'));
    var lignes = Array.prototype.slice.call(atable.querySelectorAll('[data-sommaire]'));
    var hasard = atable.querySelector('[data-hasard]');
    var annonce = atable.querySelector('[data-paquet-annonce]');
    var ordre = cartesP.slice();   // ordre[0] : la carte du dessus
    var occupe = false, finSwipe = 0;
    var decors = Array.prototype.slice.call(atable.querySelectorAll('[data-decor-i]'));

    var faces = function (c) {
      var dessus = c === ordre[0], tournee = c.classList.contains('is-tournee');
      c.querySelector('[data-recto]').inert = !dessus || tournee;
      c.querySelector('[data-verso]').inert = !dessus || !tournee;
      c.querySelector('.carte__tourner').setAttribute('aria-expanded', tournee ? 'true' : 'false');
    };
    var ranger = function () {
      ordre.forEach(function (c, r) {
        c.style.setProperty('--rang', r);
        c.style.zIndex = String(ordre.length - r);
        c.classList.toggle('is-dessus', r === 0);
        if (r !== 0) c.classList.remove('is-tournee');
        faces(c);
      });
      var i = cartesP.indexOf(ordre[0]);
      // à gauche, le produit de la Maison qui sert cette recette
      decors.forEach(function (d, k) {
        d.classList.toggle('is-actif', k === i);
      });
      lignes.forEach(function (l, k) {
        l.classList.toggle('is-actif', k === i);
        if (k === i) l.setAttribute('aria-current', 'true'); else l.removeAttribute('aria-current');
      });
    };
    var tirerCarte = function (i, fin) {
      var c = cartesP[i];
      if (!c || occupe) return;
      var dessus = ordre[0];
      if (dessus === c) {
        if (c.classList.contains('is-tournee')) { c.classList.remove('is-tournee'); faces(c); }
        if (fin) fin();
        return;
      }
      dessus.classList.remove('is-tournee');
      faces(dessus);
      // la main tourne : la carte choisie passe devant, les suivantes se rangent derrière elle, dans l'ordre
      ordre = cartesP.slice(i).concat(cartesP.slice(0, i));
      ranger();
      if (annonce) annonce.textContent = 'Carte ' + (i + 1) + ' sur ' + cartesP.length + ' : ' + c.querySelector('.carte__nom').textContent;
      if (fin) setTimeout(fin, calme ? 0 : 700);
    };
    allerCarte = function (i) { tirerCarte(i); };

    var tournerCarte = function (c) {
      if (c !== ordre[0] || occupe) return;
      var t = !c.classList.contains('is-tournee');
      c.classList.toggle('is-tournee', t);
      faces(c);
      var vers = t ? c.querySelector('[data-verso]') : c.querySelector('.carte__tourner');
      setTimeout(function () { vers.focus({ preventScroll: true }); }, calme ? 0 : 300);
    };
    cartesP.forEach(function (c) {
      c.querySelectorAll('[data-tourner]').forEach(function (b) {
        b.addEventListener('click', function (e) { e.stopPropagation(); tournerCarte(c); });
      });
      c.querySelector('[data-recto]').addEventListener('click', function () {
        if (Date.now() - finSwipe > 350) tournerCarte(c);
      });
    });
    lignes.forEach(function (l, k) { l.addEventListener('click', function () { tirerCarte(k); }); });

    // à la souris : on passe sur les bords qui dépassent de l'éventail, la carte vient devant
    var visee = null, minuteurVisee = null, dernierTirage = 0;
    paquet.addEventListener('pointermove', function (e) {
      if (e.pointerType !== 'mouse') return;
      var c = e.target.closest('[data-carte]');
      if (!c || c === ordre[0]) { visee = null; clearTimeout(minuteurVisee); return; }
      if (c === visee) return;
      visee = c;
      clearTimeout(minuteurVisee);
      minuteurVisee = setTimeout(function () {
        if (visee !== c || Date.now() - dernierTirage < 380) { visee = null; return; }
        dernierTirage = Date.now();
        visee = null;
        tirerCarte(cartesP.indexOf(c));
      }, 140);
    });
    paquet.addEventListener('pointerleave', function () { visee = null; clearTimeout(minuteurVisee); });
    // au doigt (ou au clic) : toucher une carte de derrière la fait venir devant
    cartesP.forEach(function (c, k) {
      c.addEventListener('click', function (e) { if (c !== ordre[0]) { e.stopPropagation(); e.preventDefault(); tirerCarte(k); } }, true);
    });

    if (hasard) {
      hasard.addEventListener('click', function () {
        if (occupe) return;
        var autres = cartesP.filter(function (c) { return c !== ordre[0]; });
        var k = cartesP.indexOf(autres[Math.floor(Math.random() * autres.length)]);
        if (calme) { tirerCarte(k); return; }
        hasard.disabled = true;
        paquet.classList.add('is-bat');
        setTimeout(function () {
          paquet.classList.remove('is-bat');
          setTimeout(function () { tirerCarte(k, function () { hasard.disabled = false; }); }, 260);
        }, 420);
      });
    }

    // au doigt : la carte suit le geste ; un glissé franc tire la suivante
    var dep = null;
    paquet.addEventListener('pointerdown', function (e) {
      if (e.pointerType === 'mouse' || occupe) return;
      dep = { x: e.clientX, y: e.clientY, dx: 0 };
    });
    paquet.addEventListener('pointermove', function (e) {
      if (!dep) return;
      dep.dx = e.clientX - dep.x;
      if (Math.abs(dep.dx) > Math.abs(e.clientY - dep.y)) {
        ordre[0].style.translate = dep.dx * 0.6 + 'px 0';
        ordre[0].style.rotate = dep.dx * 0.03 + 'deg';
      }
    });
    var lacher = function (e) {
      if (!dep) return;
      var dx = e.clientX - dep.x, dy = e.clientY - dep.y;
      dep = null;
      ordre[0].style.translate = '';
      ordre[0].style.rotate = '';
      if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.4) {
        finSwipe = Date.now();
        var i = cartesP.indexOf(ordre[0]);
        tirerCarte((i + (dx < 0 ? 1 : cartesP.length - 1)) % cartesP.length);
      }
    };
    paquet.addEventListener('pointerup', lacher);
    paquet.addEventListener('pointercancel', function () {
      if (!dep) return;
      dep = null; ordre[0].style.translate = ''; ordre[0].style.rotate = '';
    });

    // depuis une carte, aller à la pièce de la vitrine qui sert la recette
    atable.querySelectorAll('[data-vers-gamme]').forEach(function (a) {
      a.addEventListener('click', function () {
        var i = parseInt(a.getAttribute('data-vers-gamme'), 10);
        setTimeout(function () { if (allerGamme) allerGamme(i); }, 450);
      });
    });

    ranger();
  }

  /* ---------- Apparition douce au défilement ---------- */
  var aReveler = document.querySelectorAll(
    '.univers, .gamme__ouverture, .vitrine, .gamme__fiches, .incontournables__tete, .fiche, .maison__texte, .maison__chapeau, .revelation, .preuve, .regle, .regles__tete, .m-ouverture > *, .pepite__phrase, .atable__tete, .atable__sommaire, .paquet, .pied__lettre'
  );
  if ('IntersectionObserver' in window && !calme) {
    aReveler.forEach(function (el) { el.setAttribute('data-apparition', ''); });
    var obs = new IntersectionObserver(function (entrees) {
      entrees.forEach(function (en) {
        if (!en.isIntersecting) return;
        var el = en.target;
        var freres = el.parentElement ? Array.prototype.indexOf.call(el.parentElement.children, el) : 0;
        if (el.classList.contains('fiche') || el.classList.contains('preuve')) el.style.transitionDelay = Math.min(freres, 4) * 90 + 'ms';
        el.classList.add('is-visible');
        obs.unobserve(el);
        // une fois apparue, la fiche retrouve des transitions sans délai
        if (el.style.transitionDelay) setTimeout(function () { el.style.transitionDelay = ''; }, 1600);
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
    aReveler.forEach(function (el) { obs.observe(el); });
  }

  /* ---------- Lettre de la Maison (formulaire à brancher) ---------- */
  var lettre = document.querySelector('[data-lettre]');
  if (lettre) {
    var retour = lettre.querySelector('[data-lettre-retour]');
    lettre.addEventListener('submit', function (e) {
      e.preventDefault();
      var champ = lettre.querySelector('input[type="email"]');
      if (!champ.checkValidity()) {
        retour.textContent = 'Merci d’indiquer une adresse e-mail valide.';
        champ.focus();
        return;
      }
      retour.textContent = 'Merci, votre adresse a bien été notée.';
      lettre.reset();
    });
  }

  /* ---------- Année du pied de page ---------- */
  var annee = document.querySelector('[data-annee]');
  if (annee) annee.textContent = new Date().getFullYear();
})();
