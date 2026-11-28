import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { titlePageItems } from "@/data/catalog";
import { TitleRoute, lookupProject, titleMetadata } from "@/components/seo/titleRoute";

// One crawlable page per project. Visually it is the browse experience with
// the title's detail view open on top; in the raw HTML it is a complete,
// self-contained page about the project, told in all three narrations.
export const dynamicParams = false;

export function generateStaticParams() {
  return titlePageItems.map((item) => ({ id: item.id }));
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const item = lookupProject(id);
  return item ? titleMetadata(item, "en") : {};
}

export default async function TitlePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const item = lookupProject(id);
  if (!item) notFound();
  return <TitleRoute item={item} locale="en" />;
}
