import { NextResponse } from "next/server";
import { getAllFormations } from "@/data/formations";

export const revalidate = 3600;

/** Liste courte des formations, pour la demande rapide ouverte depuis n'importe quelle page. */
export async function GET() {
  const formations = await getAllFormations();
  return NextResponse.json(formations.map(({ slug, title }) => ({ slug, title })));
}
