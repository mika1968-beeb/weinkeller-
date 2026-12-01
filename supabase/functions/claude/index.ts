// Supabase Edge Function "claude": liest Etiketten/Rechnungen und schätzt Weindetails.
// Der Anthropic-API-Schlüssel liegt nur hier als Secret ANTHROPIC_API_KEY.
import Anthropic from "npm:@anthropic-ai/sdk@1.14.0";
import { createClient } from "npm:@supabase/supabase-js@2.119.0";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors, "Content-Type": "application/json" } });
const fail = (code: string, status = 400) => json({ error: code, code }, status);

const MODEL = "claude-opus-5-5";
const ART = ["weiss", "rot", "rose", "schaum"];
const num = { anyOf: [{ type: "number" }, { type: "null" }] };
const str = { type: "string" };

const WEIN_SCHEMA = {
  type: "object",
  additionalProperties: false,
  required: ["weine"],
  properties: {
    weine: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        required: ["name", "jahrgang", "art", "rebsorte", "land", "region", "preis", "anzahl", "trinkVon", "trinkBis", "temperatur", "speisen"],
        properties: {
          name: str, jahrgang: num, art: { type: "string", enum: ART }, rebsorte: str, land: str, region: str,
          preis: num, anzahl: { type: "integer" }, trinkVon: num, trinkBis: num, temperatur: str, speisen: str,
        },
      },
    },
  },
};
const SCHAETZ_SCHEMA = {
  type: "object",
  additionalProperties: false,
  required: ["rebsorte", "trinkVon", "trinkBis", "temperatur", "speisen"],
  properties: { rebsorte: str, trinkVon: { type: "integer" }, trinkBis: { type: "integer" }, temperatur: str, speisen: str },
};

const fotoPrompt = (jahr: number) =>
  `Die Bilder zeigen Weinetiketten oder eine Weinrechnung bzw. einen Lieferschein. Erkenne jeden Wein darauf. Heute ist das Jahr ${jahr}.
Gib pro Wein: name als "Erzeuger – Wein", jahrgang, art (weiss, rot, rose oder schaum), rebsorte, land und region auf Deutsch, preis pro Flasche in Euro, anzahl (bei einem einzelnen Etikett 1), trinkVon und trinkBis als Jahre, temperatur wie "16–18 °C", speisen in höchstens 5 Wörtern.
Name, Jahrgang, Preis und Anzahl nur so, wie sie auf dem Bild stehen; was nicht zu sehen ist, ist null bzw. ein leerer Text. Trinkreife, Temperatur und Speisen schätzt du. Versandkosten, Pfand oder Rabattzeilen sind keine Weine. Ist kein Wein zu sehen, gib eine leere Liste.`;

const schaetzPrompt = (jahr: number, wein: unknown) =>
  `Schätze für diesen Wein typische Werte. Heute ist ${jahr}. Wein: ${JSON.stringify(wein)}
Gib rebsorte (falls unbekannt, die wahrscheinlichste), trinkVon und trinkBis als Jahre, temperatur wie "16–18 °C" und speisen in höchstens 5 Wörtern, alles auf Deutsch. Ohne Jahrgang nimm einen aktuellen Jahrgang an.`;

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return fail("methode", 405);

  // Nur angemeldete Nutzer dieses Projekts
  const auth = req.headers.get("Authorization") ?? "";
  const sb = createClient(Deno.env.get("SUPABASE_URL")!, (Deno.env.get("SUPABASE_ANON_KEY") ?? Deno.env.get("SUPABASE_SERVICE_ROLE_KEY"))!, { global: { headers: { Authorization: auth } } });
  const { data: { user } } = await sb.auth.getUser(auth.replace(/^Bearer\s+/i, ""));
  if (!user) return fail("nicht_angemeldet", 401);

  const key = Deno.env.get("ANTHROPIC_API_KEY");
  if (!key) return fail("kein_schluessel", 500);

  let body: any;
  try { body = await req.json(); } catch { return fail("anfrage"); }
  const jahr = Number(body?.jahr) || new Date().getFullYear();

  let content: any[];
  let schema: Record<string, unknown>;
  if (body?.task === "fotos") {
    const images = Array.isArray(body.images) ? body.images.slice(0, 4) : [];
    if (!images.length) return fail("image_rejected");
    content = [
      ...images.map((im: any) => ({
        type: "image" as const,
        source: { type: "base64" as const, media_type: (["image/jpeg", "image/png", "image/webp", "image/gif"].includes(im?.media_type) ? im.media_type : "image/jpeg"), data: String(im?.data ?? "") },
      })),
      { type: "text", text: fotoPrompt(jahr) },
    ];
    schema = WEIN_SCHEMA;
  } else if (body?.task === "schaetzen") {
    content = [{ type: "text", text: schaetzPrompt(jahr, body.wein ?? {}) }];
    schema = SCHAETZ_SCHEMA;
  } else return fail("anfrage");

  const client = new Anthropic({ apiKey: key });
  try {
    const msg = await client.beta.messages.create({
      model: MODEL,
      max_tokens: 16000,
      betas: ["server-side-fallback-2026-07-01"],
      fallbacks: "default",
      output_config: { effort: "low", format: { type: "json_schema", schema } },
      messages: [{ role: "user", content }],
    } as any);
    if (msg.stop_reason === "refusal") return fail("abgelehnt", 422);
    if (msg.stop_reason === "max_tokens") return fail("invalid_json", 422);
    const text = msg.content.filter((b: any) => b.type === "text").map((b: any) => b.text).join("");
    let out: any;
    try { out = JSON.parse(text); } catch { return fail("invalid_json", 422); }
    return json(out);
  } catch (e) {
    console.error(e);
    if (e instanceof Anthropic.AuthenticationError) return fail("kein_schluessel", 500);
    if (e instanceof Anthropic.RateLimitError) return fail("ueberlastet", 429);
    if (e instanceof Anthropic.BadRequestError) {
      const m = String((e as any).message ?? "");
      if (/credit|balance|billing/i.test(m)) return fail("guthaben", 402);
      if (/image/i.test(m)) return fail("image_rejected", 400);
      return fail("fehler", 400);
    }
    if (e instanceof Anthropic.APIError && (e as any).status >= 500) return fail("ueberlastet", 503);
    return fail("fehler", 500);
  }
});
