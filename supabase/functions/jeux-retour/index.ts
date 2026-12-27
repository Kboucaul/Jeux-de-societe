// Boîte à idées des Jeux de société : range le message dans la table jeux_retours, puis prévient l'admin par e-mail.
// Ouverte à tous, comptes ou non : la fonction fait donc ses propres vérifications (tailles, origine, envois en rafale).
// Secrets attendus : RESEND_API_KEY (clé Resend) et JEUX_ADMIN_EMAIL (adresse qui reçoit les messages).
// Tant qu'ils manquent, rien n'est perdu : les messages attendent dans la table et partent avec le premier e-mail possible.
const SITE = ["https://kboucaul.github.io"];
const GENRES: Record<string, string> = { idee: "Idée", probleme: "Problème", avis: "Avis", signalement: "Signalement" };
const URL_BASE = Deno.env.get("SUPABASE_URL") ?? "";
const env = (k: string) => (Deno.env.get(k) ?? "").trim();
function cle(): string {
  if (env("SUPABASE_SERVICE_ROLE_KEY")) return env("SUPABASE_SERVICE_ROLE_KEY");
  try { return JSON.parse(env("SUPABASE_SECRET_KEYS")).default ?? ""; } catch { return ""; }
}
// deno-lint-ignore no-explicit-any
async function table(path: string, init: { method?: string; body?: unknown; prefer?: string } = {}): Promise<any> {
  const k = cle();
  const h: Record<string, string> = { apikey: k, "Content-Type": "application/json" };
  if (k.startsWith("eyJ")) h.Authorization = `Bearer ${k}`;
  if (init.prefer) h.Prefer = init.prefer;
  const r = await fetch(`${URL_BASE}/rest/v1/jeux_retours${path}`, { method: init.method ?? "GET", headers: h, body: init.body ? JSON.stringify(init.body) : undefined });
  if (!r.ok) throw new Error(`table ${r.status} ${(await r.text()).slice(0, 200)}`);
  const t = await r.text();
  return t ? JSON.parse(t) : null;
}
const net = (v: unknown, n: number) => String(v ?? "").replace(/[\u0000-\u0008\u000b-\u001f\u007f]/g, "").trim().slice(0, n);
const MAIL = /^[^\s@<>,;"]+@[^\s@<>,;"]+\.[^\s@<>,;"]+$/;
async function empreinte(req: Request): Promise<string> {
  const ip = (req.headers.get("x-forwarded-for") ?? "").split(",")[0].trim() || "inconnue";
  const h = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(`${ip}|${new Date().toISOString().slice(0, 10)}|${cle()}`));
  return [...new Uint8Array(h)].slice(0, 8).map((x) => x.toString(16).padStart(2, "0")).join("");
}
type Retour = { id: number; cree: string; genre: string; texte: string; nom: string | null; contact: string | null; version: string | null; appareil: string | null };
async function previens(): Promise<boolean> {
  const key = env("RESEND_API_KEY"), a = env("JEUX_ADMIN_EMAIL");
  if (!key || !MAIL.test(a)) return false;
  const l: Retour[] = await table("?envoye=is.false&order=id.asc&limit=20&select=id,cree,genre,texte,nom,contact,version,appareil");
  if (!l.length) return true;
  const un = (r: Retour) =>
    `${GENRES[r.genre] ?? r.genre} de ${r.nom || "un joueur"}\nLe ${new Date(r.cree).toLocaleString("fr-FR", { timeZone: "Europe/Paris", dateStyle: "long", timeStyle: "short" })}\n\n${r.texte}\n\nRéponse possible : ${r.contact || "pas d'adresse laissée"}\nVersion ${r.version || "?"}, ${r.appareil || "appareil inconnu"}`;
  const corps: Record<string, unknown> = {
    from: "Jeux de société <onboarding@resend.dev>", to: [a],
    subject: l.length === 1 ? `${GENRES[l[0].genre] ?? "Message"} de ${(l[0].nom || "un joueur").replace(/[\r\n]/g, " ")} : ${l[0].texte.replace(/\s+/g, " ").slice(0, 60)}` : `${l.length} nouveaux messages de joueurs`,
    text: l.map(un).join("\n\n----------\n\n"),
  };
  if (l.length === 1 && l[0].contact && MAIL.test(l[0].contact)) corps.reply_to = l[0].contact;
  const r = await fetch(`${env("RESEND_URL") || "https://api.resend.com"}/emails`, { method: "POST", headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json", "Idempotency-Key": `jeux-retour-${l[0].id}-${l[l.length - 1].id}` }, body: JSON.stringify(corps) });
  if (!r.ok) { console.error("resend", r.status, (await r.text()).slice(0, 300)); return false; }
  await table(`?id=in.(${l.map((x) => x.id).join(",")})`, { method: "PATCH", body: { envoye: true }, prefer: "return=minimal" });
  return true;
}
Deno.serve(async (req: Request) => {
  const o = req.headers.get("origin") ?? "", permis = SITE.includes(o) || (env("JEUX_ORIGINE_TEST") !== "" && o === env("JEUX_ORIGINE_TEST"));
  const h = { "Content-Type": "application/json", "Access-Control-Allow-Origin": permis ? o : SITE[0], "Access-Control-Allow-Headers": "authorization, apikey, content-type, x-client-info", "Access-Control-Allow-Methods": "POST, OPTIONS", Vary: "Origin" };
  const dit = (st: number, b: unknown) => new Response(JSON.stringify(b), { status: st, headers: h });
  if (req.method === "OPTIONS") return new Response("ok", { headers: h });
  if (req.method !== "POST") return dit(405, { erreur: "methode" });
  if (!permis) return dit(403, { erreur: "origine" });
  try {
    const brut = await req.text();
    if (brut.length > 12000) return dit(413, { erreur: "long" });
    let b: Record<string, unknown>;
    try { b = JSON.parse(brut); } catch { return dit(400, { erreur: "format" }); }
    if (net(b?.site, 10)) return dit(200, { ok: true, mail: false }); // champ piège, invisible : seul un robot le remplit
    const genre = net(b?.genre, 20), texte = net(b?.texte, 2000), contact = net(b?.contact, 120);
    if (!GENRES[genre] || texte.length < 3) return dit(400, { erreur: "vide" });
    if (contact && !MAIL.test(contact)) return dit(400, { erreur: "contact" });
    const e = await empreinte(req), heure = new Date(Date.now() - 36e5).toISOString();
    const recents: { empreinte: string }[] = await table(`?cree=gt.${heure}&select=empreinte&limit=100`);
    if (recents.length >= 60 || recents.filter((x) => x.empreinte === e).length >= 6) return dit(429, { erreur: "trop" });
    await table("", { method: "POST", prefer: "return=minimal", body: { genre, texte, contact: contact || null, nom: net(b?.nom, 40) || null, version: net(b?.version, 20) || null, appareil: net(b?.appareil, 300) || null, empreinte: e } });
    let mail = false;
    try { mail = await previens(); } catch (x) { console.error("e-mail", String(x)); }
    return dit(200, { ok: true, mail });
  } catch (x) {
    console.error(String(x));
    return dit(500, { erreur: "serveur" });
  }
});
