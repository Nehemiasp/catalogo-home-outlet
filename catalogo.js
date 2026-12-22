{
  const P = window.CATALOGO;
  const $ = (s, en = document) => en.querySelector(s), $$ = (s, en = document) => [...en.querySelectorAll(s)];
  const esc = (t) => String(t).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const q = (c) => "Q" + (c / 100).toLocaleString("en-US", { minimumFractionDigits: 2 });
  const precio = (c) => { const [a, b] = q(c).split("."); return `<span class="precio">${a}<sup>.${b}</sup></span>`; };
  const plano = (t) => t.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  const ancla = (t) => plano(t).replace(/[^a-z0-9]+/g, "-");
  const cuantos = (n) => `${n} ${n === 1 ? "producto" : "productos"}`;
  const porSku = Object.fromEntries(P.map((p) => [p.sku, p]));
  const wa = (t) => `https://wa.me/?text=${encodeURIComponent(t)}`;
  const suave = matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth";
  const pc = matchMedia("(min-width: 900px)");

  const trazo = (d) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  const I = {
    menu: trazo('<path d="M4 6h16M4 12h16M4 18h16"/>'), lupa: trazo('<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>'),
    carrito: trazo('<circle cx="9" cy="20" r="1.5"/><circle cx="18" cy="20" r="1.5"/><path d="M2 3h3l2.6 12.4h11.2L21 7H6"/>'),
    x: trazo('<path d="M6 6l12 12M18 6 6 18"/>'), mas: trazo('<path d="M12 5v14M5 12h14"/>'), menos: trazo('<path d="M5 12h14"/>'),
    izq: trazo('<path d="m15 6-6 6 6 6"/>'), der: trazo('<path d="m9 6 6 6-6 6"/>'),
    abajo: trazo('<path d="m6 9 6 6 6-6"/>'), listo: trazo('<path d="m5 12 5 5 9-10"/>'),
    chat: trazo('<path d="M21 11.5a8.5 8.5 0 0 1-12.6 7.4L3 21l2.1-5.4A8.5 8.5 0 1 1 21 11.5Z"/>'),
  };

  /* Fotos: miniatura en las tarjetas y la nítida cuando se va a ver en grande. */
  const MINI = Object.fromEntries(P.flatMap((p) => p.fotos).map((f) => [f, `mini/${f}`]));
  const nitida = (img) => { const f = img.dataset.f; if (!f) return; img.removeAttribute("data-f"); const g = new Image(); g.onload = () => (img.src = g.src); g.src = `fotos/${f}`; };
  // En computadora las tarjetas son más grandes que la miniatura: se cambian por la nítida al acercarse a la pantalla.
  const cerca = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { cerca.unobserve(e.target); nitida(e.target); } }), { rootMargin: "300px" });
  const mejorar = (en) => pc.matches && $$(".carta img[data-f]", en).forEach((i) => cerca.observe(i));
  const imagen = (p, f = p.fotos[0], alt = "") => `<img src="${MINI[f]}" data-f="${f}" alt="${esc(alt)}" loading="lazy" decoding="async">`;
  const foto = (p) => `<span class="foto ${p.fotos[0] ? (p.limpia ? "limpia" : "") : "sin"}">${p.fotos[0] ? imagen(p) : ""}</span>`;

  /* Categorías: de la que tiene más productos a la que menos; «Otros» al final. */
  const PORTADA = { "Linternas de alta potencia": "005", Automotriz: "037", "Cortadoras de cabello y barba": "058", "Bocinas y radios": "047", "Audífonos": "049", "Power bank": "046", Herramientas: "025", "Micrófonos": "036", Hogar: "022", "Lámparas solares": "011", Masajeadores: "015", "Cámaras de vigilancia": "038", "Televisión": "035", Juguetes: "030", "Sopladora turbo": "048", "Aros de luz": "102", Otros: "108" };
  const cats = [...new Set(P.map((p) => p.cat))].map((c) => ({ c, id: ancla(c), items: P.filter((p) => p.cat === c), cara: porSku["HO-" + PORTADA[c]] }))
    .sort((a, b) => (a.c === "Otros") - (b.c === "Otros") || b.items.length - a.items.length);
  const redonda = (k) => `<span class="redonda ${k.cara.limpia ? "limpia" : ""}"><img src="${MINI[k.cara.fotos[0]]}" alt=""></span>`;
  const RANGOS = [["Hasta Q150", 0, 15000], ["Q150 a Q300", 15001, 30000], ["Q300 a Q600", 30001, 60000], ["Más de Q600", 60001, Infinity]];
  const enRango = (r) => (p) => r < 0 || (p.precio >= RANGOS[r][1] && p.precio <= RANGOS[r][2]);
  const busca = (t) => { const w = plano(t).split(/\s+/).filter(Boolean); return P.filter((p) => { const en = plano(`${p.nombre} ${p.sku} ${p.cat}`); return w.every((x) => en.includes(x)); }); };

  /* Mi lista */
  const CLAVE = "catalogo-mi-lista"; let mia = {};
  try { mia = Object.fromEntries(Object.entries(JSON.parse(localStorage.getItem(CLAVE)) || {}).filter(([s, n]) => porSku[s] && n > 0)); } catch {}
  const piezas = () => Object.values(mia).reduce((a, b) => a + b, 0);
  const total = () => Object.entries(mia).reduce((a, [s, n]) => a + porSku[s].precio * n, 0);
  const botonMas = (p) => `<button class="${mia[p.sku] ? "si" : ""}" data-suma="${p.sku}" aria-label="Agregar ${esc(p.nombre)} a mi lista${mia[p.sku] ? `, lleva ${mia[p.sku]}` : ""}">${mia[p.sku] || I.mas}</button>`;
  const carta = (p) => `<article class="carta"><button class="abrir" data-sku="${p.sku}">${foto(p)}<h3 class="dos">${esc(p.nombre)}</h3>${precio(p.precio)}${p.agotado ? '<span class="agotado">Agotado</span>' : ""}</button>${p.agotado ? "" : `<div class="mas" data-mas="${p.sku}">${botonMas(p)}</div>`}</article>`;

  /* Encabezado, menú y pie */
  $("#cab").innerHTML = `<div class="ancho fila1">
      <button class="icono solo-tel" data-menu aria-label="Categorías">${I.menu}</button>
      <a class="marca" href="#inicio" aria-label="Home Outlet, inicio"><img src="logo.svg" alt=""><b>Catálogo</b></a>
      <button class="boton solo-pc" data-menu>${I.menu}Categorías</button>
      <div class="caja solo-pc"><label class="buscar">${I.lupa}<input type="search" placeholder="¿Qué anda buscando?" aria-label="Buscar producto" autocomplete="off" enterkeyhint="search"></label></div>
      <button class="icono solo-tel" data-lupa aria-label="Buscar" aria-expanded="false">${I.lupa}</button>
      <button class="icono solo-tel" data-lista aria-label="Mi lista">${I.carrito}<span class="globo" hidden></span></button>
      <button class="boton solo-pc" data-lista>${I.carrito}<span data-monto>Mi lista</span><span class="globo" hidden></span></button>
    </div>
    <div class="caja solo-tel" id="caja-tel"><label class="buscar">${I.lupa}<input type="search" placeholder="¿Qué anda buscando?" aria-label="Buscar producto" autocomplete="off" enterkeyhint="search"></label></div>
    <nav class="barra" aria-label="Categorías principales"><ul class="ancho">${cats.slice(0, 9).map((k) => `<li><a href="#${k.id}">${esc(k.c)}</a></li>`).join("")}</ul></nav>`;
  $("#menu").innerHTML = `<button class="x" data-cerrar aria-label="Cerrar">${I.x}</button><h2 class="t2">Categorías</h2><div class="rueda"><ul><li><a href="#todo"><span class="redonda todo"><img src="logo.svg" alt=""></span>Ver todo<span class="meta">${P.length}</span></a></li>${cats.map((k) => `<li><a href="#${k.id}">${redonda(k)}${esc(k.c)}<span class="meta">${k.items.length}</span></a></li>`).join("")}</ul></div>`;
  $("#pie").innerHTML = `<div class="ancho"><img src="logo.svg" alt="Home Outlet Internacional"><div><h2>Tiendas</h2><p>Puerto Barrios</p><p>Mixco</p></div><div class="enlaces"><h2>Categorías</h2><ul>${cats.slice(0, 8).map((k) => `<li><a href="#${k.id}">${esc(k.c)}</a></li>`).join("")}</ul></div><div><h2>¿No encontró lo que buscaba?</h2><p>Escríbanos y le ayudamos.</p><a class="boton uno" target="_blank" rel="noopener" href="${wa("Hola, vi el catálogo y quiero hacer una consulta.")}">${I.chat}Escribir por WhatsApp</a></div></div>`;

  /* Inicio */
  const desde = (c) => q(Math.min(...cats.find((k) => k.c === c).items.map((p) => p.precio))).replace(".00", "");
  const banner = (c, titulo, sku, clase) => `<a class="banner ${clase}" href="#${ancla(c)}"><span><b>${titulo}</b><em>Desde ${desde(c)}</em>${clase === "lat" ? "" : "<i>Ver productos</i>"}</span><img src="${window.PORTADAS[sku]}" alt=""></a>`;
  const seccion = (titulo, id, items) => `<section class="seccion"><header class="ancho"><h2 class="t2">${esc(titulo)}</h2><div class="controles"><a class="pill" href="#${id}">Ver todo${I.der}</a><button data-corre="-1" aria-label="Anteriores" disabled>${I.izq}</button><button data-corre="1" aria-label="Siguientes">${I.der}</button></div></header><div class="marco"><div class="desliza tira">${items.map(carta).join("")}</div></div></section>`;
  const inicio = () => {
    const grandes = cats.filter((k) => k.items.length >= 5 && k.c !== "Otros"), chicas = cats.filter((k) => !grandes.includes(k) && k.c !== "Otros");
    const filas = grandes.map((k) => seccion(k.c, k.id, k.items.slice(0, 12)));
    return `<h1 hidden>Catálogo Home Outlet</h1>
      <div class="portada ${pc.matches ? "ancho" : ""}"><div class="carrusel"><div class="desliza banners" tabindex="0" aria-label="Destacados">
        ${banner("Linternas de alta potencia", "Linternas de largo alcance", "HO-005", "")}${banner("Automotriz", "Todo para su carro", "HO-037", "claro")}${banner("Bocinas y radios", "Bocinas y radios", "HO-047", "")}
      </div><div class="puntos">${[1, 2, 3].map((n) => `<button data-punto="${n - 1}" aria-label="Destacado ${n}" aria-current="${n === 1}"></button>`).join("")}</div></div>
      <div class="lados">${banner("Micrófonos", "Micrófonos para celular", "HO-036", "lat")}${banner("Juguetes", "Juguetes a control remoto", "HO-044", "lat")}</div></div>
      <nav class="circulos ancho" aria-label="Todas las categorías">${cats.map((k) => `<a href="#${k.id}">${redonda(k)}<span>${esc(k.c)}</span></a>`).join("")}<a href="#todo"><span class="redonda todo"><img src="logo.svg" alt=""></span><span>Ver todo</span></a></nav>
      ${filas.slice(0, 3).join("")}
      <section class="franja"><div class="ancho"><h2 class="t2">Busque por precio</h2><div class="precios">${RANGOS.map((r, i) => `<a href="#todo" data-rango="${i}"><b>${r[0]}</b><span class="meta">${cuantos(P.filter(enRango(i)).length)}</span></a>`).join("")}</div></div></section>
      ${filas.slice(3).join("")}${seccion("Un poco de todo", "todo", chicas.flatMap((k) => k.items.slice(0, 2)))}
      <section class="franja"><div class="ancho"><h2 class="t2">Cómo se pide</h2><ol class="pasos"><li><b>1</b><div><strong>Arme su lista</strong>Toque + en lo que le guste.</div></li><li><b>2</b><div><strong>Envíela por WhatsApp</strong>Va con códigos, cantidades y total.</div></li><li><b>3</b><div><strong>Un asesor le confirma</strong>Disponibilidad, envío y forma de pago.</div></li></ol></div></section>`;
  };

  /* Categoría, todo y búsqueda */
  const ORDENES = { "": "Orden del catálogo", menor: "Menor precio", mayor: "Mayor precio" };
  let rango = -1, orden = "", texto = "", pedidoRango = null;
  const vista = (titulo, base, id) => {
    let v = base.filter(enRango(rango)); if (orden) v = [...v].sort((a, b) => (orden === "menor" ? a.precio - b.precio : b.precio - a.precio));
    return `<div class="ancho cuerpo-cat"><nav class="migas" aria-label="Está en"><a href="#inicio">Inicio</a>${I.der}<span>${esc(titulo)}</span></nav><h1 class="t1">${esc(titulo)}</h1>
      <div class="dos-col"><aside class="lateral"><h2 class="solo-pc">Precio</h2><div class="herr desliza" role="group" aria-label="Precio">${[["Todos"], ...RANGOS].map((r, i) => `<button class="chip" data-r="${i - 1}" aria-pressed="${rango === i - 1}">${r[0]}</button>`).join("")}</div>
        <nav class="cats" aria-label="Categorías"><h2>Categorías</h2><a href="#todo" ${id === "todo" ? 'aria-current="page"' : ""}>Todo<span>${P.length}</span></a>${cats.map((k) => `<a href="#${k.id}" ${k.id === id ? 'aria-current="page"' : ""}>${esc(k.c)}<span>${k.items.length}</span></a>`).join("")}</nav></aside>
      <div><div class="orden"><span class="meta" role="status">${cuantos(v.length)}</span><div class="elige"><button type="button" id="orden" role="combobox" aria-haspopup="listbox" aria-expanded="false" aria-controls="orden-lista" aria-label="Ordenar: ${ORDENES[orden]}">${orden ? ORDENES[orden] : "Ordenar"}${I.abajo}</button><ul id="orden-lista" role="listbox" aria-label="Ordenar" hidden>${Object.entries(ORDENES).map(([v, t]) => `<li id="orden-${v || "normal"}" role="option" data-orden="${v}" aria-selected="${v === orden}">${t}${I.listo}</li>`).join("")}</ul></div></div>
      ${v.length ? `<div class="rejilla">${v.map(carta).join("")}</div>` : `<div class="vacio"><p>No hay productos con esa búsqueda.</p><a class="boton otro" href="#todo">Ver todo el catálogo</a></div>`}</div></div></div>`;
  };
  const main = $("#main"); let ahora = "", sitios = {};
  const pinta = () => {
    const h = decodeURIComponent(location.hash.slice(1)) || "inicio", k = cats.find((x) => x.id === h);
    main.innerHTML = h === "buscar" && texto ? vista(`Resultados de «${texto}»`, busca(texto), "") : k ? vista(k.c, k.items, k.id) : h === "todo" || h === "buscar" ? vista("Todo el catálogo", P, "todo") : inicio();
    $$(".barra a").forEach((a) => (a.hash === "#" + h ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current")));
    $$("[data-corre]", main).forEach((b) => { if (b.dataset.corre > 0) flechas($(".tira", b.closest(".seccion"))); });
    mejorar(main);
  };
  history.scrollRestoration = "manual";
  const navega = (inicial) => {
    const h = location.hash.slice(1) || "inicio";
    if (h !== ahora) { rango = pedidoRango ?? -1; orden = ""; if (h !== "buscar") { texto = ""; $$("#cab input").forEach((i) => (i.value = "")); } }
    pedidoRango = null; ahora = h; $$("dialog[open]").forEach((d) => d.close()); pinta();
    scrollTo({ top: h === "inicio" && !inicial ? sitios.inicio || 0 : 0, behavior: "instant" });
  };
  addEventListener("hashchange", () => navega());

  /* Filas: flechas en computadora */
  const flechas = (t) => { const [a, b] = $$("[data-corre]", t.closest(".seccion")); a.disabled = t.scrollLeft < 4; b.disabled = t.scrollLeft + t.clientWidth > t.scrollWidth - 4; };
  document.addEventListener("scroll", (e) => {
    const t = e.target; if (!t.classList) return;
    if (t.classList.contains("tira")) flechas(t);
    if (t.classList.contains("banners")) $$("[data-punto]").forEach((b, i) => b.setAttribute("aria-current", i === Math.round(t.scrollLeft / t.clientWidth)));
    if (t.classList.contains("galeria")) $$("[data-ver]").forEach((b, i) => b.setAttribute("aria-current", i === Math.round(t.scrollLeft / t.clientWidth)));
  }, true);

  /* Ficha */
  const abrirFicha = (p) => {
    const d = $("#ficha");
    d.innerHTML = `<button class="x" data-cerrar aria-label="Cerrar">${I.x}</button><div class="rueda"><div class="izq"><div class="desliza galeria" tabindex="0" aria-label="Fotos">${p.fotos.length ? p.fotos.map((f, i) => `<span>${imagen(p, f, `${p.nombre}, foto ${i + 1}`)}</span>`).join("") : foto(p)}</div>
      ${p.fotos.length > 1 ? `<div class="desliza minis">${p.fotos.map((f, i) => `<button data-ver="${i}" aria-label="Foto ${i + 1}" aria-current="${!i}">${imagen(p, f)}</button>`).join("")}</div>` : ""}</div>
      <div class="der"><div class="info"><span class="meta">${esc(p.cat)} · ${p.sku}</span><h2 class="t2" id="ficha-titulo">${esc(p.nombre)}</h2>${precio(p.precio)}${p.agotado ? '<span class="agotado">Agotado</span>' : ""}${p.desc ? `<p class="desc">${esc(p.desc)}</p>` : ""}</div>
      <div class="acciones">${p.agotado ? "" : `<button class="boton uno" data-suma="${p.sku}" data-cierra>${I.carrito}Agregar a mi lista</button>`}<a class="boton otro" target="_blank" rel="noopener" href="${wa(`Hola, me interesa ${p.nombre} (${p.sku}) de ${q(p.precio)}. ¿Está disponible?`)}">${I.chat}Preguntar por WhatsApp</a></div></div></div>`;
    d.showModal(); $$("img[data-f]", d).forEach(nitida);
  };
  const pintaLista = () => {
    const d = $("#lista"), s = Object.keys(mia), y = $(".rueda", d)?.scrollTop || 0;
    d.innerHTML = `<button class="x" data-cerrar aria-label="Cerrar">${I.x}</button><h2 class="t2" id="lista-titulo">Mi lista</h2>` + (s.length ? `<div class="rueda"><ul>${s.map((k) => { const p = porSku[k]; return `<li>${foto(p)}<div><h3 class="dos">${esc(p.nombre)}</h3>${precio(p.precio)}</div><div class="paso"><button data-suma="${k}" data-n="-1" aria-label="Quitar uno de ${esc(p.nombre)}">${I.menos}</button><b>${mia[k]}</b><button data-suma="${k}" data-n="1" aria-label="Agregar otro de ${esc(p.nombre)}">${I.mas}</button></div></li>`; }).join("")}</ul></div>
      <div class="acciones"><div class="total"><span>Total sin envío</span>${precio(total())}</div><a class="boton uno" target="_blank" rel="noopener" href="${wa(`Hola, quiero pedir esto del catálogo:\n\n${s.map((k) => `• ${mia[k]} x ${porSku[k].nombre} (${k}): ${q(porSku[k].precio * mia[k])}`).join("\n")}\n\nTotal sin envío: ${q(total())}`)}">${I.chat}Enviar lista por WhatsApp</a></div>`
      : `<div class="vacio"><p>Todavía no ha agregado nada.</p><button class="boton otro" data-cerrar>Seguir viendo</button></div>`);
    const r = $(".rueda", d); if (r) r.scrollTop = y;
  };
  const cuenta = () => { const n = piezas(); $$(".globo").forEach((g) => { g.hidden = !n; g.textContent = n; }); $("[data-monto]").textContent = n ? q(total()) : "Mi lista"; $$("[data-lista]").forEach((b) => b.setAttribute("aria-label", n ? `Mi lista, ${n} artículos` : "Mi lista")); };
  let reloj; const aviso = () => { const a = $(".aviso"); a.innerHTML = `Agregado a su lista<button data-lista>Ver lista</button>`; a.hidden = false; clearTimeout(reloj); reloj = setTimeout(() => (a.hidden = true), 3500); };
  const suma = (s, n) => { mia[s] = Math.min(99, (mia[s] || 0) + n); if (mia[s] < 1) delete mia[s]; try { localStorage.setItem(CLAVE, JSON.stringify(mia)); } catch {} $$(`[data-mas="${s}"]`).forEach((x) => (x.innerHTML = botonMas(porSku[s]))); cuenta(); };

  document.addEventListener("click", (e) => {
    const b = (a) => e.target.closest(`[${a}]`); let x;
    if ((x = b("data-suma"))) { const { suma: s, n } = x.dataset; suma(s, +(n || 1)); if (n) { pintaLista(); $(`#lista [data-suma="${s}"][data-n="${n}"]`)?.focus(); } else { if (x.hasAttribute("data-cierra")) $("#ficha").close(); else $(`[data-mas="${s}"] button`, x.closest(".tira, .rejilla") || document)?.focus({ preventScroll: true }); aviso(); } }
    else if ((x = b("data-sku"))) abrirFicha(porSku[x.dataset.sku]);
    else if (b("data-menu")) $("#menu").showModal();
    else if (b("data-lista")) { $(".aviso").hidden = true; pintaLista(); $("#lista").showModal(); }
    else if ((x = b("data-lupa"))) { const c = $("#caja-tel"), si = c.classList.toggle("abierta"); x.setAttribute("aria-expanded", si); if (si) $("input", c).focus(); }
    else if ((x = b("data-corre"))) { const t = $(".tira", x.closest(".seccion")); t.scrollBy({ left: x.dataset.corre * (t.clientWidth + 20), behavior: suave }); }
    else if ((x = b("data-punto"))) { const t = $(".banners"); t.scrollTo({ left: x.dataset.punto * t.clientWidth, behavior: suave }); }
    else if ((x = b("data-ver"))) { const t = $(".galeria"); t.scrollTo({ left: x.dataset.ver * t.clientWidth, behavior: suave }); }
    else if ((x = b("data-r"))) { rango = +x.dataset.r; const l = $(".herr").scrollLeft; pinta(); $(".herr").scrollLeft = l; $(`[data-r="${rango}"]`).focus({ preventScroll: true }); }
    else if (b("data-cerrar")) e.target.closest("dialog").close();
    else if (e.target.nodeName === "DIALOG") e.target.close();
    if ((x = b("data-rango"))) pedidoRango = +x.dataset.rango;
    if ((x = e.target.closest('a[href^="#"]'))) { if (ahora === "inicio") sitios.inicio = x.closest(".cab") ? 0 : scrollY; if (x.hash === "#inicio" && x.closest(".cab")) sitios.inicio = 0; if (x.hash.slice(1) === ahora) { $$("dialog[open]").forEach((d) => d.close()); scrollTo({ top: 0, behavior: suave }); } }
  });
  /* Desplegable de orden: igual que el del CRM (components/ui/form.tsx), con teclado. */
  const ops = () => $$("[data-orden]");
  const activar = (i) => { const l = ops(), k = Math.max(0, Math.min(l.length - 1, i)); l.forEach((o, j) => o.classList.toggle("activa", j === k)); $("#orden").setAttribute("aria-activedescendant", l[k].id); };
  const abierto = () => $("#orden")?.getAttribute("aria-expanded") === "true";
  const desplegar = (si) => { const b = $("#orden"); if (!b) return; b.setAttribute("aria-expanded", si); $("#orden-lista").hidden = !si; if (si) activar(ops().findIndex((o) => o.dataset.orden === orden)); else b.removeAttribute("aria-activedescendant"); };
  const elegir = (o) => { orden = o.dataset.orden; pinta(); $("#orden").focus({ preventScroll: true }); };
  document.addEventListener("click", (e) => { const o = e.target.closest("[data-orden]"); if (o) elegir(o); else if (e.target.closest("#orden")) desplegar(!abierto()); else if (abierto()) desplegar(false); });
  main.addEventListener("mousemove", (e) => { const o = e.target.closest("[data-orden]"); if (o) activar(ops().indexOf(o)); });
  main.addEventListener("mousedown", (e) => { if (e.target.closest("#orden-lista")) e.preventDefault(); });
  main.addEventListener("focusout", (e) => { if (e.target.id === "orden" && e.relatedTarget) desplegar(false); });
  main.addEventListener("keydown", (e) => {
    if (e.target.id !== "orden") return;
    const i = ops().findIndex((o) => o.classList.contains("activa")), k = e.key;
    if (!["ArrowDown", "ArrowUp", "Home", "End", "Enter", " ", "Escape"].includes(k)) return;
    e.preventDefault();
    if (k === "Escape") desplegar(false);
    else if (!abierto()) desplegar(true);
    else if (k === "Enter" || k === " ") elegir(ops()[i]);
    else activar(k === "ArrowDown" ? i + 1 : k === "ArrowUp" ? i - 1 : k === "Home" ? 0 : 99);
  });
  $("#cab").addEventListener("input", (e) => { texto = e.target.value.trim(); if (texto && ahora !== "buscar") location.hash = "buscar"; else if (ahora === "buscar") { pinta(); scrollTo(0, 0); } });
  $("#cab").addEventListener("keydown", (e) => { if (e.key === "Enter" && e.target.matches("input")) e.target.blur(); });
  pc.addEventListener("change", pinta);

  /* Muestra: los botones de WhatsApp enseñan el mensaje que se mandaría, sin enviarlo. */
  document.addEventListener("click", (e) => {
    const a = e.target.closest('a[href^="https://wa.me"]'); if (!a) return;
    e.preventDefault(); e.stopPropagation();
    const d = $("#mensaje");
    d.innerHTML = `<h2 class="t2" id="mensaje-titulo">Así le llegaría a su asesor</h2><div class="rueda"><p class="globo-chat">${esc(new URL(a.href).searchParams.get("text"))}</p></div><div class="acciones"><p class="meta">Esto es una muestra: no se envió nada.</p><button class="boton uno" data-cerrar>Entendido</button></div>`;
    d.showModal();
  }, true);

  cuenta(); navega(true);
}
