/* Datenhaltung: lokal zuerst (sofort, auch offline), Abgleich mit Supabase im Hintergrund. */
const Store = (() => {
  const TABLES = ["orte", "weine", "flaschen"];
  const LS_DATA = "wk-daten-v1", LS_QUEUE = "wk-warteschlange-v1", LS_MODE = "wk-modus-v1";
  const cfg = window.WEINKELLER_CONFIG || {};
  const cloudConfigured = !!(cfg.SUPABASE_URL && cfg.SUPABASE_ANON_KEY && window.supabase);
  let sb = null, user = null, member = null, members = [], roles = {}, flushing = false, pullTimer = null, channel = null;
  let data = { orte: {}, weine: {}, flaschen: {} };
  let queue = [];
  let status = { online: navigator.onLine, pending: 0, error: null, lastSync: null };
  const listeners = new Set();

  const lsGet = (k, d) => { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } };
  const lsSet = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };

  data = Object.assign({ orte: {}, weine: {}, flaschen: {} }, lsGet(LS_DATA, {}));
  queue = lsGet(LS_QUEUE, []);
  let mode = lsGet(LS_MODE, null); // "cloud" | "lokal" | null (noch nicht gewählt)

  function persist() { lsSet(LS_DATA, data); lsSet(LS_QUEUE, queue); }
  function emit() { const b = typeof Bilder === "undefined" ? null : Bilder; status.pending = queue.length + (b?.wartend || 0); status.bild = b?.fehler || null; persist(); listeners.forEach(f => { try { f(); } catch (e) { console.error(e); } }); }

  function enqueue(t, id, row) {
    queue = queue.filter(q => !(q.t === t && q.id === id));
    queue.push({ t, id, data: row });
    emit(); flush();
  }

  async function flush() {
    if (!sb || !user || flushing || !navigator.onLine || !queue.length) return;
    flushing = true;
    try {
      while (queue.length) {
        const batch = queue.slice(0, 200);
        for (const t of TABLES) {
          const ups = batch.filter(q => q.t === t && q.data).map(q => ({ user_id: user.id, id: q.id, data: q.data, updated_at: new Date().toISOString() }));
          const dels = batch.filter(q => q.t === t && !q.data).map(q => q.id);
          if (ups.length) { const { error } = await sb.from(t).upsert(ups, { onConflict: "id" }); if (error) throw error; }
          if (dels.length) { const { error } = await sb.from(t).delete().in("id", dels); if (error) throw error; }
        }
        // nur entfernen, was seitdem nicht erneut geändert wurde
        queue = queue.filter(q => !batch.includes(q));
        status.error = null; status.lastSync = Date.now();
        emit();
      }
    } catch (e) {
      console.error(e); status.error = "Abgleich fehlgeschlagen, wird erneut versucht" + (e?.message ? " (" + e.message + ")" : "") + "."; emit();
      setTimeout(flush, 15000);
    } finally { flushing = false; }
  }

  async function checkMember() {
    if (!sb || !user) { member = null; return; }
    const { data: ok, error } = await sb.rpc("ist_mitglied");
    member = error ? true : !!ok; // ohne Mitgliederliste (alte Datenbank) wie bisher weiterarbeiten
    if (member) {
      let r = await sb.from("mitglieder").select("email,rolle").order("email");
      if (r.error) r = await sb.from("mitglieder").select("email").order("email"); // ältere Datenbank ohne Rollen
      members = r.error ? [] : r.data.map(x => x.email);
      roles = r.error ? {} : Object.fromEntries(r.data.map(x => [x.email, x.rolle || "verwalter"]));
    }
  }
  async function pull() {
    if (!sb || !user) return;
    await checkMember();
    if (member === false) { data = { orte: {}, weine: {}, flaschen: {} }; queue = []; emit(); return; }
    try {
      const fresh = {};
      for (const t of TABLES) {
        const m = {}; let from = 0;
        for (;;) {
          const { data: rows, error } = await sb.from(t).select("id,data").range(from, from + 999);
          if (error) throw error;
          for (const r of rows) m[r.id] = r.data;
          if (rows.length < 1000) break; from += 1000;
        }
        fresh[t] = m;
      }
      // Noch nicht hochgeladene lokale Änderungen behalten
      for (const q of queue) { if (q.data) fresh[q.t][q.id] = q.data; else delete fresh[q.t][q.id]; }
      data = fresh; status.error = null; status.lastSync = Date.now(); emit(); Bilder.abgleich();
    } catch (e) { console.error(e); status.error = "Konnte nicht mit der Datenbank abgleichen" + (e?.message ? " (" + e.message + (e.code ? ", " + e.code : "") + ")" : "") + "."; emit(); }
  }
  const schedulePull = () => { clearTimeout(pullTimer); pullTimer = setTimeout(pull, 600); };

  function subscribeRealtime() {
    if (!sb || channel) return;
    channel = sb.channel("weinkeller");
    for (const t of TABLES) channel.on("postgres_changes", { event: "*", schema: "public", table: t }, () => { if (!flushing && !queue.length) schedulePull(); });
    channel.subscribe();
  }

  async function startCloud() {
    sb = window.supabase.createClient(cfg.SUPABASE_URL, cfg.SUPABASE_ANON_KEY, { auth: { persistSession: true, autoRefreshToken: true } });
    const { data: s } = await sb.auth.getSession();
    user = s?.session?.user || null;
    sb.auth.onAuthStateChange((_e, session) => {
      const was = user?.id; user = session?.user || null;
      if (user && user.id !== was) { pull().then(flush); subscribeRealtime(); }
      emit();
    });
    if (user) { await pull(); flush(); subscribeRealtime(); }
  }

  window.addEventListener("online", () => { status.online = true; emit(); flush(); schedulePull(); });
  window.addEventListener("offline", () => { status.online = false; emit(); });
  document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") { flush(); schedulePull(); } });

  const newId = p => p + "-" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  const splitPath = path => { const [t, id] = path.split("/"); if (!TABLES.includes(t)) throw new Error("Unbekannte Tabelle " + t); return [t, id]; };

  // Gleiche Schreib-Schnittstelle wie im Prototyp: db.doc("weine/x").set/update, db.collection("flaschen").add
  const db = {
    doc(path) {
      const [t, id] = splitPath(path);
      return {
        async set(v) { data[t][id] = { ...v }; enqueue(t, id, data[t][id]); },
        async update(patch) { data[t][id] = { ...(data[t][id] || {}), ...patch }; enqueue(t, id, data[t][id]); },
        async delete() { delete data[t][id]; enqueue(t, id, null); },
      };
    },
    collection(t) {
      return { async add(v) { const id = newId(t === "flaschen" ? "f" : t[0]); data[t][id] = { ...v }; enqueue(t, id, data[t][id]); return { id }; } };
    },
  };

  return {
    db,
    get data() { return data; },
    get status() { return status; },
    get user() { return user; },
    get member() { return member; },
    get members() { return members; },
    get roles() { return roles; },
    /* Rolle des angemeldeten Kontos: "verwalter" oder "mitglied" (ohne Konto: verwalter) */
    get rolle() { return user ? (roles[(user.email || "").toLowerCase()] || "verwalter") : "verwalter"; },
    async setRole(email, rolle) { const { error } = await sb.from("mitglieder").update({ rolle }).eq("email", email); if (error) throw error; await checkMember(); emit(); },
    async addMember(email) { const { error } = await sb.from("mitglieder").insert({ email: email.trim().toLowerCase() }); if (error) throw error; await checkMember(); emit(); },
    async removeMember(email) { const { error } = await sb.from("mitglieder").delete().eq("email", email); if (error) throw error; await checkMember(); emit(); },
    async recheck() { await pull(); flush(); },
    get mode() { return mode; },
    cloudConfigured,
    get supabase() { return sb; },
    subscribe(f) { listeners.add(f); return () => listeners.delete(f); },
    async init() {
      if (!cloudConfigured) { mode = "lokal"; }
      if (mode !== "lokal" && cloudConfigured) await startCloud();
      emit();
    },
    useLocal() { mode = "lokal"; lsSet(LS_MODE, mode); emit(); },
    async signIn(email, password) {
      const { error } = await sb.auth.signInWithPassword({ email, password });
      if (error) throw error; mode = "cloud"; lsSet(LS_MODE, mode);
    },
    async signUp(email, password) {
      const { data: d, error } = await sb.auth.signUp({ email, password });
      if (error) throw error; mode = "cloud"; lsSet(LS_MODE, mode);
      return !d.session; // true = E-Mail bestätigen
    },
    async signOut() { await sb?.auth.signOut(); Bilder.leeren(); user = null; member = null; members = []; roles = {}; data = { orte: {}, weine: {}, flaschen: {} }; queue = []; mode = null; lsSet(LS_MODE, null); emit(); },
    /* Gesamten Bestand ersetzen/ergänzen (Sicherung einspielen) */
    importAll(dump) {
      for (const t of TABLES) for (const [id, v] of Object.entries(dump[t] || {})) {
        data[t][id] = v; queue = queue.filter(q => !(q.t === t && q.id === id)); queue.push({ t, id, data: v });
      }
      emit(); flush();
    },
    exportAll() { return { version: 1, exportiert: new Date().toISOString(), orte: data.orte, weine: data.weine, flaschen: data.flaschen }; },
    touch() { emit(); },
    syncNow() { flush(); pull(); },
  };
})();

/* Claude über die eigene Supabase-Funktion (der API-Schlüssel liegt nur dort) */
const Claude = {
  enabled() { return !!(window.WEINKELLER_CONFIG || {}).CLAUDE; },
  available() { return this.enabled() && !!(Store.supabase && Store.user && navigator.onLine); },
  async call(body) {
    const { data, error } = await Store.supabase.functions.invoke("claude", { body });
    if (error) {
      let code = "fehler";
      try { const j = await error.context?.json?.(); code = j?.code || code; } catch (e) {}
      const err = new Error(code); err.code = code; throw err;
    }
    if (data?.error) { const err = new Error(data.error); err.code = data.code || "fehler"; throw err; }
    return data;
  },
  async fotos(files) {
    const images = [];
    for (const f of files) images.push(await shrinkImage(f));
    const d = await this.call({ task: "fotos", images, jahr: new Date().getFullYear() });
    return d.weine || [];
  },
  async schaetzen(wein) { return this.call({ task: "schaetzen", wein, jahr: new Date().getFullYear() }); },
};

/* Fotos vor dem Hochladen verkleinern: schneller und günstiger */
function shrinkImage(file, max = 1600) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const s = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight));
      const c = document.createElement("canvas");
      c.width = Math.round(img.naturalWidth * s); c.height = Math.round(img.naturalHeight * s);
      c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(url);
      resolve({ media_type: "image/jpeg", data: c.toDataURL("image/jpeg", 0.85).split(",")[1] });
    };
    img.onerror = () => { URL.revokeObjectURL(url); const e = new Error("bild"); e.code = "image_rejected"; reject(e); };
    img.src = url;
  });
}

/* Datei speichern bzw. teilen (iPhone: Teilen-Menü, sonst Download) */
async function saveFile(filename, content, mime) {
  const blob = new Blob([content], { type: mime });
  try {
    const file = new File([blob], filename, { type: mime });
    if (navigator.canShare && navigator.canShare({ files: [file] }) && /iPhone|iPad|Android/i.test(navigator.userAgent)) {
      await navigator.share({ files: [file], title: filename }); return;
    }
  } catch (e) { if (e?.name === "AbortError") return; }
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob); a.download = filename; document.body.append(a); a.click();
  setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
}
