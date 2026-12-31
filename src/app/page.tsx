import { Portfolio } from "@/components/portfolio";
import { portfolioLens } from "@/lib/content";

export default async function Home({ searchParams }: { searchParams: Promise<{ lens?: string | string[] }> }) {
  const { lens } = await searchParams;
  return <Portfolio initialLens={portfolioLens(lens)} />;
}
