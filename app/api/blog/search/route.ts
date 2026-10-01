import { NextResponse, type NextRequest } from "next/server";
import { searchPosts } from "@/data/posts";

export async function GET(request: NextRequest) {
  const q = request.nextUrl.searchParams.get("q") ?? "";
  if (q.length > 100) {
    return NextResponse.json({ error: "Requête trop longue." }, { status: 400 });
  }
  const results = await searchPosts(q);
  return NextResponse.json({ results }, { headers: { "Cache-Control": "public, s-maxage=60" } });
}
