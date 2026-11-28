import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { FR_TITLE_IDS } from "@/data/fr-titles";
import { TitleRoute, lookupProject, titleMetadata } from "@/components/seo/titleRoute";

// French title pages for the Moroccan client work (hreflang pairs with /title/[id]).
export const dynamicParams = false;

export function generateStaticParams() {
  return FR_TITLE_IDS.filter((id) => lookupProject(id)).map((id) => ({ id }));
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const item = FR_TITLE_IDS.includes(id) ? lookupProject(id) : undefined;
  return item ? titleMetadata(item, "fr") : {};
}

export default async function FrTitlePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const item = FR_TITLE_IDS.includes(id) ? lookupProject(id) : undefined;
  if (!item) notFound();
  return (
    <div lang="fr">
      <TitleRoute item={item} locale="fr" />
    </div>
  );
}
