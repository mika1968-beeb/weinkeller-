/* Flaschenbilder: ein Bild je Wein. Liegt auf dem Gerät (IndexedDB, auch offline) und im geschützten Supabase-Speicher.
   Am Wein steht nur der Dateiname (Feld "bild"). Ein neues Bild bekommt immer einen neuen Namen. */
const Bilder = (() => {
  const EIMER = "flaschenbilder", LS_WARTEN = "wk-bilder-warten-v1", HOEHE = 900;
  const urls = new Map(), laufend = new Map(), fehlt = new Map();
  let warten = [], fehler = null, aktiv = false, timer = null, dbp = null;
  try { warten = JSON.parse(localStorage.getItem(LS_WARTEN)) || []; } catch (e) {}
  const merken = () => { try { localStorage.setItem(LS_WARTEN, JSON.stringify(warten)); } catch (e) {} Store.touch(); };

  /* Ablage auf dem Gerät. Ohne IndexedDB (z. B. Vorschau im Rahmen) bleiben die Bilder bis zum Neuladen im Speicher. */
  function ablage() {
    return dbp ||= new Promise((ok, nein) => {
      const r = indexedDB.open("wk-bilder", 1);
      r.onupgradeneeded = () => r.result.createObjectStore("bilder");
      r.onsuccess = () => ok(r.result); r.onerror = () => nein(r.error); r.onblocked = () => nein(new Error("blockiert"));
    });
  }
  async function lokal(modus, fn) {
    const d = await ablage();
    return new Promise((ok, nein) => {
      const t = d.transaction("bilder", modus), r = fn(t.objectStore("bilder"));
      t.oncomplete = () => ok(r.result); t.onerror = t.onabort = () => nein(t.error);
    });
  }
  const ablegen = async (name, blob) => { const puffer = await blob.arrayBuffer(); await lokal("readwrite", s => s.put({ typ: blob.type, puffer }, name)); };
  const holen = async name => { const x = await lokal("readonly", s => s.get(name)); return x ? new Blob([x.puffer], { type: x.typ }) : null; };
  const vergessen = name => lokal("readwrite", s => s.delete(name)).catch(() => {});
  const speicher = () => Store.supabase && Store.user && navigator.onLine ? Store.supabase.storage.from(EIMER) : null;

  function zeige(name, blob) { const u = URL.createObjectURL(blob); urls.set(name, u); return u; }

  /* Adresse zum Anzeigen, oder null, wenn das Bild (noch) nicht da ist */
  function laden(name) {
    if (urls.has(name)) return Promise.resolve(urls.get(name));
    if (laufend.has(name)) return laufend.get(name);
    if (Date.now() - (fehlt.get(name) || 0) < 20000) return Promise.resolve(null);
    const p = (async () => {
      let blob = await holen(name).catch(() => null);
      if (!blob) {
        const sp = speicher(); if (!sp) return null;
        const { data, error } = await sp.download(name);
        if (error || !data) { fehlt.set(name, Date.now()); return null; }
        blob = data; ablegen(name, blob).catch(() => {});
      }
      return zeige(name, blob);
    })().catch(() => null).finally(() => laufend.delete(name));
    laufend.set(name, p); return p;
  }

  async function abgleich() {
    const sp = speicher();
    if (!sp || aktiv || !warten.length) return;
    aktiv = true; clearTimeout(timer);
    try {
      while (warten.length) {
        const a = warten[0];
        if (a.op === "weg") { const { error } = await sp.remove([a.name]); if (error) throw error; }
        else {
          const blob = await holen(a.name);
          if (blob) {
            const { error } = await sp.upload(a.name, blob, { contentType: blob.type, cacheControl: "31536000" });
            if (error && !/exist|duplicate/i.test(error.message || "")) throw error;
          }
        }
        warten = warten.filter(x => x !== a); fehler = null; merken();
      }
    } catch (e) {
      console.error(e);
      fehler = "Flaschenbilder konnten noch nicht hochgeladen werden" + (e?.message ? " (" + e.message + ")" : "") + ".";
      timer = setTimeout(abgleich, 30000); Store.touch();
    } finally { aktiv = false; }
  }

  /* Verkleinern; freigestellte Bilder behalten den durchsichtigen Hintergrund und verlieren nur den leeren Rand */
  async function aufbereiten(datei) {
    const quelle = URL.createObjectURL(datei);
    try {
      const img = new Image();
      await new Promise((ok, nein) => { img.onload = ok; img.onerror = () => nein(new Error("bild")); img.src = quelle; });
      const zeichnen = (sx, sy, sw, sh) => {
        const s = Math.min(1, HOEHE / Math.max(sw, sh)), c = document.createElement("canvas");
        c.width = Math.max(1, Math.round(sw * s)); c.height = Math.max(1, Math.round(sh * s));
        c.getContext("2d").drawImage(img, sx, sy, sw, sh, 0, 0, c.width, c.height); return c;
      };
      const W = img.naturalWidth, H = img.naturalHeight;
      let c = zeichnen(0, 0, W, H);
      const px = c.getContext("2d").getImageData(0, 0, c.width, c.height).data;
      let x0 = c.width, y0 = c.height, x1 = -1, y1 = -1, leer = 0;
      for (let y = 0, i = 3; y < c.height; y++) for (let x = 0; x < c.width; x++, i += 4) {
        if (px[i] < 16) { leer++; continue; }
        if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
      }
      if (x1 < 0) throw new Error("bild");
      const frei = leer > c.width * c.height * 0.02;
      if (frei) { const k = W / c.width, l = H / c.height; c = zeichnen(x0 * k, y0 * l, (x1 - x0 + 1) * k, (y1 - y0 + 1) * l); }
      const blob = await new Promise(ok => c.toBlob(ok, frei ? "image/png" : "image/jpeg", 0.85));
      if (!blob) throw new Error("bild");
      return { blob, frei };
    } finally { URL.revokeObjectURL(quelle); }
  }

  /* Legt das Bild ab und gibt den Namen zurück. ".png" heißt freigestellt, ".jpg" normales Foto. */
  async function neu(wid, datei) {
    const { blob, frei } = await aufbereiten(datei);
    const name = String(wid).replace(/[^a-zA-Z0-9_-]/g, "") + "-" + Date.now().toString(36) + (frei ? ".png" : ".jpg");
    try { await ablegen(name, blob); }
    catch (e) { if (Store.user) throw new Error("ablage"); } // ohne Ablage ginge das Bild vor dem Hochladen verloren
    zeige(name, blob);
    if (Store.user) { warten.push({ op: "hoch", name }); merken(); }
    return name;
  }
  function weg(name) {
    const u = urls.get(name); if (u) { URL.revokeObjectURL(u); urls.delete(name); }
    vergessen(name);
    if (!Store.user) return;
    warten = warten.filter(x => x.name !== name); warten.push({ op: "weg", name }); merken(); abgleich();
  }
  function leeren() {
    urls.forEach(u => URL.revokeObjectURL(u)); urls.clear(); fehlt.clear(); warten = []; fehler = null; clearTimeout(timer);
    try { localStorage.removeItem(LS_WARTEN); } catch (e) {}
    lokal("readwrite", s => s.clear()).catch(() => {});
  }
  return { laden, sofort: n => urls.get(n) || null, freigestellt: n => /\.png$/.test(n || ""), neu, weg, leeren, abgleich,
    get wartend() { return warten.length; }, get fehler() { return fehler; } };
})();
