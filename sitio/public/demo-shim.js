/* TERRAGLOBAL — modo demostración: simula el servidor dentro del navegador. */
(function () {
  var SEED = window.__TG_SEED__ || { properties: [] };
  var KEY = 'tg-demo-v1';
  function load() {
    try {
      var s = JSON.parse(localStorage.getItem(KEY) || 'null');
      if (s) return s;
    } catch (e) {}
    return { user: null, properties: [], requests: [], commercial: [], content: null, contentAt: null, changed: {} };
  }
  function save(s) {
    try { localStorage.setItem(KEY, JSON.stringify(s)); return true; } catch (e) { return false; }
  }
  function fileToUrl(f) {
    return new Promise(function (res) {
      var r = new FileReader();
      r.onload = function () { res(r.result); };
      r.onerror = function () { res(''); };
      r.readAsDataURL(f);
    });
  }
  function reply(data, status) {
    return Promise.resolve(new Response(JSON.stringify(data), { status: status || 200, headers: { 'Content-Type': 'application/json' } }));
  }
  function uuid() {
    return (crypto.randomUUID && crypto.randomUUID()) || String(Date.now()) + Math.random().toString(16).slice(2);
  }
  function allProps(s) {
    var base = SEED.properties.map(function (p) {
      var c = s.changed[p.id];
      return Object.assign({}, p, { status: 'publicada', ownerId: 'demo-owner', createdAt: p.publishedAt }, c || {});
    }).filter(function (p) { return !p._deleted; });
    return s.properties.concat(base);
  }
  function setProp(s, p) {
    var i = s.properties.findIndex(function (x) { return x.id === p.id; });
    if (i >= 0) s.properties[i] = p;
    else s.changed[p.id] = p;
  }
  function fileToData(f) {
    return new Promise(function (res) {
      var r = new FileReader();
      r.onload = function () {
        var img = new Image();
        img.onload = function () {
          var c = document.createElement('canvas');
          var k = Math.min(1, 1200 / Math.max(img.width, img.height));
          c.width = img.width * k; c.height = img.height * k;
          c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
          res(c.toDataURL('image/jpeg', 0.8));
        };
        img.onerror = function () { res(r.result); };
        img.src = r.result;
      };
      r.readAsDataURL(f);
    });
  }
  var real = window.fetch.bind(window);
  window.fetch = function (input, init) {
    var url = typeof Request !== 'undefined' && input instanceof Request ? input.url : String(input);
    var u = new URL(url, location.href);
    if (u.origin !== location.origin || u.pathname.indexOf('/api/') !== 0) return real(input, init);
    init = init || {};
    var method = (init.method || (input && input.method) || 'GET').toUpperCase();
    var body = {};
    if (init.body && typeof init.body === 'string') { try { body = JSON.parse(init.body); } catch (e) {} }
    var s = load();
    var p = u.pathname, q = u.searchParams, user = s.user;
    var isAdmin = user && user.role === 'admin';

    // --- autenticación ---
    if (p === '/api/session') return reply({ user: user, google: false, emailVerification: false });
    if (p === '/api/auth/sign-in/email' || p === '/api/auth/sign-up/email') {
      var email = String(body.email || '').toLowerCase();
      s.user = { userId: 'demo-' + email, email: email, displayName: body.name || email.split('@')[0], role: /admin/.test(email) ? 'admin' : 'user', emailVerified: true };
      save(s);
      return reply({ token: 'demo', user: { id: s.user.userId, email: email, name: s.user.displayName } });
    }
    if (p === '/api/auth/sign-out') { s.user = null; save(s); return reply({ success: true }); }
    if (p.indexOf('/api/auth/') === 0) return reply({ status: true, success: true });
    if (p === '/api/search') return reply({ configured: false, results: [], message: 'Demostración: consultá los portales originales.' });

    // --- contenido ---
    if (p === '/api/content') {
      if (method === 'PUT') {
        if (!isAdmin) return reply({ error: 'Se requieren permisos de administrador.' }, 403);
        s.content = body.content; s.contentAt = new Date().toISOString(); save(s);
        return reply({ content: s.content, updatedAt: s.contentAt, message: 'Cambios guardados.' });
      }
      return reply({ content: s.content || SEED.content, updatedAt: s.contentAt });
    }

    // --- propiedades ---
    if (p === '/api/properties' && method === 'GET') {
      var list = allProps(s).filter(function (x) { return x.status === 'publicada'; });
      var f = { province: q.get('provincia'), operation: q.get('operacion'), kind: q.get('tipo'), currency: q.get('moneda') };
      var max = Number(q.get('max') || 0), text = (q.get('q') || '').toLowerCase(), sec = q.get('seccion');
      list = list.filter(function (x) {
        if (sec === 'propiedades' && x.operation === 'subasta') return false;
        if (sec === 'subastas' && x.operation !== 'subasta') return false;
        if (sec === 'industrias' && x.kind !== 'industria') return false;
        return (!f.province || x.province === f.province) && (!f.operation || x.operation === f.operation) &&
          (!f.kind || x.kind === f.kind) && (!f.currency || x.currency === f.currency) &&
          (!max || (x.price && x.price <= max)) &&
          (!text || (x.title + ' ' + x.locality + ' ' + x.description).toLowerCase().indexOf(text) >= 0);
      });
      list.sort(function (a, b) { return (b.featured ? 1 : 0) - (a.featured ? 1 : 0); });
      return reply({ items: list.slice(0, Number(q.get('limit') || 24)) });
    }
    if (p === '/api/properties' && method === 'POST') {
      if (!user) return reply({ error: 'Iniciá sesión para publicar.' }, 401);
      var id = uuid(), now = new Date().toISOString();
      var item = Object.assign({}, body, {
        id: id, slug: 'demo-' + id.slice(0, 6), images: [], status: 'borrador', ownerId: user.userId, createdAt: now,
        price: body.priceOnRequest ? null : Number(body.price) || null, featured: false, publishedAt: null, expiresAt: null,
        rejectReason: null, owner: { email: user.email, name: user.displayName },
      });
      s.properties.unshift(item); save(s);
      return reply({ item: item, message: 'Borrador guardado. Sumá fotos y envialo a revisión.' }, 201);
    }
    var m = p.match(/^\/api\/properties\/([^/]+)(\/images)?$/);
    if (m) {
      if (!user) return reply({ error: 'Iniciá sesión.' }, 401);
      var prop = allProps(s).find(function (x) { return x.id === m[1]; });
      if (!prop || (!isAdmin && prop.ownerId !== user.userId)) return reply({ error: 'Publicación no encontrada.' }, 404);
      if (m[2]) {
        if (method === 'POST') {
          var files = init.body && init.body.getAll ? init.body.getAll('files') : [];
          return Promise.all(files.map(fileToData)).then(function (urls) {
            prop.images = prop.images.concat(urls.map(function (u2) { return { id: uuid(), url: u2 }; }));
            setProp(s, prop); save(s);
            return new Response(JSON.stringify({ item: prop, message: 'Fotos agregadas.' }), { headers: { 'Content-Type': 'application/json' } });
          });
        }
        if (method === 'PUT') {
          prop.images = body.order.map(function (i) { return prop.images.find(function (x) { return x.id === i; }); }).filter(Boolean);
        }
        if (method === 'DELETE') {
          var imageId = q.get('imageId');
          prop.images = prop.images.filter(function (x) { return x.id !== imageId; });
        }
        setProp(s, prop); save(s);
        return reply({ item: prop });
      }
      if (method === 'DELETE') {
        s.properties = s.properties.filter(function (x) { return x.id !== prop.id; });
        if (s.changed[prop.id] || SEED.properties.some(function (x) { return x.id === prop.id; })) s.changed[prop.id] = { _deleted: true };
        save(s);
        return reply({ ok: true, message: 'Publicación eliminada.' });
      }
      if (method === 'PATCH') {
        var a = body.action || 'guardar', now2 = new Date();
        if (a === 'guardar') {
          var d = body.data || {};
          Object.assign(prop, d, { price: d.priceOnRequest ? null : Number(d.price) || null });
          if (!isAdmin && (prop.status === 'publicada' || prop.status === 'rechazada')) prop.status = 'pendiente';
        } else if (a === 'enviar') {
          if (!prop.images.length) return reply({ error: 'Agregá al menos una foto antes de enviar a revisión.' }, 400);
          prop.status = 'pendiente';
        } else if (isAdmin && (a === 'aprobar' || a === 'reactivar')) {
          prop.status = 'publicada'; prop.publishedAt = now2.toISOString();
          prop.expiresAt = new Date(now2.getTime() + 30 * 864e5).toISOString(); prop.rejectReason = null;
        } else if (isAdmin && a === 'rechazar') {
          prop.status = 'rechazada'; prop.rejectReason = body.reason || 'No cumple las condiciones.';
        } else if (a === 'pausar') prop.status = 'pausada';
        else if (isAdmin && a === 'destacar') prop.featured = !prop.featured;
        else return reply({ error: 'Acción no permitida.' }, 403);
        setProp(s, prop); save(s);
        return reply({ item: prop, message: 'Cambios guardados.' });
      }
      return reply({ item: prop });
    }
    if (p === '/api/mine/properties') {
      if (!user) return reply({ error: 'Iniciá sesión.' }, 401);
      return reply({ items: allProps(s).filter(function (x) { return x.ownerId === user.userId; }) });
    }
    if (p === '/api/admin/properties') {
      if (!isAdmin) return reply({ error: 'Se requieren permisos de administrador.' }, 403);
      var st = q.get('status');
      return reply({ items: allProps(s).filter(function (x) { return !st || x.status === st; }).map(function (x) {
        return Object.assign({ owner: x.owner || { email: 'anunciante@ejemplo.com', name: 'Anunciante de ejemplo' } }, x);
      }) });
    }

    // --- pedidos y solicitudes ---
    if (p === '/api/requests') {
      if (!user) return reply({ error: 'Ingresá o creá una cuenta para enviar tu consulta. Tus datos quedan en el formulario.' }, 401);
      if (method === 'POST') {
        if (!body.topic || !body.province || !body.name || !body.email || String(body.details || '').trim().length < 10)
          return reply({ error: 'Completá el tipo de consulta, la provincia, tus datos y la consulta.' }, 400);
        var lines = ['Tipo de consulta: ' + body.topic, 'Provincia: ' + body.province];
        if (body.locality) lines.push('Localidad: ' + body.locality);
        if (body.propertyType) lines.push('Tipo de propiedad: ' + body.propertyType);
        if (body.maxBudget) lines.push('Presupuesto: ' + body.currency + ' ' + (body.minBudget || 0) + ' a ' + body.maxBudget);
        if (body.phone) lines.push('Teléfono: ' + body.phone);
        lines.push('Consulta: ' + String(body.details).trim());
        var r = { id: uuid(), userId: user.userId, name: body.name, email: body.email,
          location: body.locality ? body.locality + ', ' + body.province : body.province,
          details: lines.join('\n'), status: 'nuevo', notes: '', createdAt: new Date().toISOString() };
        s.requests.unshift(r); save(s);
        return reply({ message: 'Pedido guardado (demostración). Referencia: ' + r.id.slice(0, 8) + '.' });
      }
      return reply({ requests: s.requests.filter(function (x) { return x.userId === user.userId; }) });
    }
    if (p === '/api/admin/requests') {
      if (!isAdmin) return reply({ error: 'Se requieren permisos de administrador.' }, 403);
      if (method === 'PATCH') {
        s.requests.forEach(function (x) { if (x.id === body.id) { x.status = body.status; x.notes = body.notes; } });
        save(s); return reply({ ok: true, message: 'Pedido actualizado.' });
      }
      return reply({ items: s.requests });
    }
    if (p === '/api/commercial') {
      if (!user) return reply({ error: 'Iniciá sesión.' }, 401);
      if (method === 'POST') {
        var c = { id: uuid(), userId: user.userId, payload: body, status: 'Pendiente de cotización', quote: null, createdAt: new Date().toISOString() };
        s.commercial.unshift(c); save(s);
        return reply({ id: c.id, message: 'Solicitud enviada (demostración).' }, 201);
      }
      return reply({ items: isAdmin ? s.commercial : s.commercial.filter(function (x) { return x.userId === user.userId; }), admin: isAdmin });
    }
    // --- consultas desde fichas (martilleros, desarrolladoras, empresas): sin cuenta ---
    if (p === '/api/leads' && method === 'POST') {
      if (!body.name || !body.email || String(body.message || '').trim().length < 5)
        return reply({ error: 'Completá tu nombre, tu email y la consulta.' }, 400);
      var lead = ['Tipo de consulta: ' + (body.topic || 'Consulta'), 'Sobre: ' + (body.subject || '-')];
      if (body.phone) lead.push('Teléfono: ' + body.phone);
      lead.push('Consulta: ' + String(body.message).trim());
      var lr = { id: uuid(), userId: user ? user.userId : null, name: body.name, email: body.email,
        location: body.province || '-', details: lead.join('\n'), status: 'nuevo', notes: '', createdAt: new Date().toISOString() };
      s.requests.unshift(lr); save(s);
      return reply({ message: 'Consulta enviada (demostración). Referencia: ' + lr.id.slice(0, 8) + '.' }, 201);
    }

    // --- "Publicar mi subasta": queda pendiente hasta que la apruebe un administrador ---
    if (p === '/api/auctions' && method === 'POST') {
      var fd = init.body && init.body.get ? init.body : null;
      var a0 = {};
      try { a0 = JSON.parse((fd && fd.get('data')) || '{}'); } catch (e) {}
      var need = ['organizer', 'organizerLicense', 'contactPhone', 'contactEmail', 'executionType', 'auctionCategory', 'auctionDate', 'title', 'description', 'locality', 'province'];
      if (need.some(function (k) { return !String(a0[k] || '').trim(); }) || !(a0.auctionUrl || a0.auctionPlace))
        return reply({ error: 'Completá los datos obligatorios del organizador, de la subasta y del bien.' }, 400);
      var photos = fd ? fd.getAll('photos') : [], docs = fd ? fd.getAll('documents') : [];
      if (docs.some(function (f) { return f.size > 1.5 * 1024 * 1024; }))
        return reply({ error: 'En la demostración cada documento puede pesar hasta 1,5 MB.' }, 413);
      var kindOf = { 'inmuebles-urbanos': 'inmueble', campos: 'campo', maquinaria: 'maquinaria', industriales: 'planta-industrial' };
      return Promise.all([Promise.all(photos.slice(0, 6).map(fileToData)), Promise.all(docs.slice(0, 4).map(fileToUrl))]).then(function (res) {
        var aid = uuid(), anow = new Date().toISOString();
        var auction = Object.assign({}, a0, {
          id: aid, slug: 'subasta-' + aid.slice(0, 6), operation: 'subasta', kind: kindOf[a0.auctionCategory] || 'inmueble',
          price: a0.baseMode === 'sin-base' ? null : Number(a0.price) || null, priceOnRequest: a0.baseMode !== 'sin-base' && !Number(a0.price),
          images: res[0].map(function (u2) { return { id: uuid(), url: u2 }; }),
          documents: res[1].map(function (u2, i) { return { id: uuid(), name: docs[i].name, url: u2, kind: 'documento' }; }).filter(function (d) { return d.url; }),
          status: 'pendiente', ownerId: 'organizador:' + String(a0.contactEmail).toLowerCase(), createdAt: anow, featured: false,
          publishedAt: null, expiresAt: null, rejectReason: null, address: a0.auctionPlace || null, lat: null, lng: null,
          surfaceTotal: null, surfaceCovered: null, rooms: null, bathrooms: null,
          owner: { email: a0.contactEmail, name: a0.organizer },
        });
        s.properties.unshift(auction);
        if (!save(s)) {
          s.properties.shift();
          return new Response(JSON.stringify({ error: 'El navegador no tiene lugar para guardar estos archivos en la demostración. Probá con menos fotos o archivos más livianos.' }), { status: 413, headers: { 'Content-Type': 'application/json' } });
        }
        return new Response(JSON.stringify({ item: auction, message: 'Recibimos tu subasta (demostración). Queda pendiente hasta que la apruebe el equipo de TERRAGLOBAL. Referencia: ' + aid.slice(0, 8) + '.' }), { status: 201, headers: { 'Content-Type': 'application/json' } });
      });
    }

    if (p === '/api/admin/commercial') {
      if (!isAdmin) return reply({ error: 'Se requieren permisos de administrador.' }, 403);
      s.commercial.forEach(function (x) { if (x.id === body.id) { x.status = body.status; x.quote = body.quote; } });
      save(s); return reply({ ok: true, message: 'Solicitud actualizada.' });
    }
    return reply({ error: 'No disponible en la demostración.' }, 404);
  };

  // Aviso de demostración
  window.addEventListener('load', function () { setTimeout(function () {
    var b = document.createElement('div');
    b.className = 'tg-demo-banner';
    b.innerHTML = '<span><b>Demostración</b> · Las publicaciones son de ejemplo y lo que cargues se guarda solo en este navegador. Para probar el panel, ingresá con un email que contenga <b>admin</b>.</span><button type="button" aria-label="Cerrar">×</button>';
    b.querySelector('button').onclick = function () { b.remove(); };
    document.body.prepend(b);
  }, 1800); });
})();
