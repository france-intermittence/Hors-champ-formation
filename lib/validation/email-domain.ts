import { resolve4, resolveMx } from "node:dns/promises";

const MISSING = ["ENOTFOUND", "ENODATA"];
const code = (error: unknown) => (error as NodeJS.ErrnoException)?.code ?? "";

/**
 * Le domaine de l'adresse peut-il recevoir du courrier ?
 * En cas de panne DNS on accepte : mieux vaut un doute qu'un prospect perdu.
 */
export async function emailDomainExists(email: string): Promise<boolean> {
  const domain = email.split("@")[1];
  try {
    const records = await resolveMx(domain);
    // Un enregistrement MX vide (« null MX ») signifie : aucun courrier accepté.
    return records.some((r) => r.exchange && r.exchange !== ".");
  } catch (error) {
    if (!MISSING.includes(code(error))) return true;
  }
  try {
    return (await resolve4(domain)).length > 0;
  } catch (error) {
    return !MISSING.includes(code(error));
  }
}
