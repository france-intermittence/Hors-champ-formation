// Autorise la lecture de Search Console et écrit les accès dans .env.local, sans les afficher.
// Usage : node scripts/gsc-connect.mjs /chemin/vers/client_secret_….json
// (identifiant OAuth de type « Application de bureau », téléchargé depuis Google Cloud)
import { createHash, randomBytes } from "node:crypto";
import { appendFileSync, existsSync, readFileSync } from "node:fs";
import { createServer } from "node:http";

const file = process.argv[2];
if (!file) throw new Error("Indiquez le chemin du fichier JSON téléchargé depuis Google Cloud.");
const client = JSON.parse(readFileSync(file, "utf8")).installed;
if (!client?.client_id || !client?.client_secret) {
  throw new Error("Ce fichier n'est pas un identifiant OAuth de type « Application de bureau ».");
}

const env = new URL("../.env.local", import.meta.url);
if (existsSync(env) && /^GSC_/m.test(readFileSync(env, "utf8"))) {
  throw new Error("Des variables GSC_ existent déjà dans .env.local : supprimez-les d'abord.");
}

const state = randomBytes(16).toString("hex");
const verifier = randomBytes(32).toString("base64url");

const server = createServer(async (req, res) => {
  const url = new URL(req.url, "http://127.0.0.1");
  if (url.searchParams.get("state") !== state) {
    res.writeHead(404).end();
    return;
  }
  const finish = (message, code) => {
    res.writeHead(200, { "Content-Type": "text/plain; charset=utf-8" }).end(message);
    console.log(message);
    process.exitCode = code;
    server.close();
    server.closeAllConnections();
  };

  const code = url.searchParams.get("code");
  if (!code) return finish("Autorisation refusée.", 1);

  const response = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    body: new URLSearchParams({
      grant_type: "authorization_code",
      code,
      code_verifier: verifier,
      client_id: client.client_id,
      client_secret: client.client_secret,
      redirect_uri: redirectUri,
    }),
  });
  const tokens = await response.json();
  if (!tokens.refresh_token) return finish("Google n'a pas renvoyé d'autorisation durable.", 1);

  appendFileSync(
    env,
    `\nGSC_CLIENT_ID=${client.client_id}\nGSC_CLIENT_SECRET=${client.client_secret}\nGSC_REFRESH_TOKEN=${tokens.refresh_token}\n`
  );
  finish("Connexion enregistrée dans .env.local. Vous pouvez fermer cet onglet.", 0);
});

let redirectUri;
server.listen(0, "127.0.0.1", () => {
  redirectUri = `http://127.0.0.1:${server.address().port}`;
  const auth = new URL("https://accounts.google.com/o/oauth2/v2/auth");
  auth.search = new URLSearchParams({
    client_id: client.client_id,
    redirect_uri: redirectUri,
    response_type: "code",
    scope: "https://www.googleapis.com/auth/webmasters.readonly",
    access_type: "offline",
    prompt: "consent",
    state,
    code_challenge: createHash("sha256").update(verifier).digest("base64url"),
    code_challenge_method: "S256",
  });
  console.log("Ouvrez cette adresse avec le compte Google qui voit la propriété Search Console :\n");
  console.log(auth.toString());
});
