"use client";

import { Fragment, useEffect, useState } from "react";
import { usePersona } from "@/context/PersonaContext";
import { usePosts } from "@/context/PostsContext";
import { catalogById, rowsFor } from "@/data/catalog";
import { personaText, t } from "@/data/i18n";
import { useMyList } from "@/lib/myList";
import { whatsappUrl } from "@/lib/contact";
import { SITE_URL } from "@/lib/seo";
import type { CatalogItem, Persona } from "@/lib/types";
import NetflixNav from "./NetflixNav";
import Billboard from "./Billboard";
import ContentRow from "./ContentRow";
import PostCard from "./PostCard";
import ContactFooter from "./ContactFooter";
import DetailModal from "./DetailModal";
import BrowseSkeleton from "./BrowseSkeleton";
import Cinema from "./Cinema";
import StillWatching from "./StillWatching";

export default function Browse({
  persona,
  initialItemId,
}: {
  /** route persona (canonical on /browse/*); absent on /title/* pages */
  persona?: Persona;
  /** open this title's detail view on arrival (used by /title/[id]) */
  initialItemId?: string;
}) {
  const { persona: active, setPersona, locale, openItem } = usePersona();
  const posts = usePosts();
  const [ready, setReady] = useState(false);
  const { ids: listIds } = useMyList();

  // the route param is canonical — sync it into shared state
  useEffect(() => {
    if (persona && active !== persona) setPersona(persona);
  }, [persona, active, setPersona]);

  // brief shimmer so the entry feels like a "loading title" before content
  useEffect(() => {
    const t = setTimeout(() => setReady(true), 450);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    if (ready && initialItemId) openItem(initialItemId);
  }, [ready, initialItemId, openItem]);

  if (!ready) return <BrowseSkeleton />;

  const lens: Persona = persona ?? active ?? "developer";
  const rowTitles = personaText(lens, locale).rowTitles;
  const strings = t(locale);
  const listed = listIds.map((id) => catalogById[id]).filter(Boolean) as CatalogItem[];
  const listLink = whatsappUrl(
    strings.listMessage(
      listed
        .map((item) => `• ${item.title}${item.type === "project" ? `: ${SITE_URL}/title/${item.id}` : ""}`)
        .join("\n"),
    ),
  );
  // the visitor's own row sits right under the first one
  const myRow = listed.length > 0 && (
    <ContentRow
      id="row-my-list"
      title={strings.myList}
      items={listed}
      action={
        <a
          href={listLink}
          target="_blank"
          rel="noopener noreferrer"
          className="ml-4 inline-block rounded bg-[#25d366] px-3 py-1 text-sm font-semibold text-black [text-shadow:none] transition hover:bg-[#4be083]"
        >
          {strings.sendList}
        </a>
      }
    />
  );

  const order = rowsFor(lens);

  return (
    <div className="min-h-screen bg-[var(--nf-bg)]">
      <NetflixNav />
      <main>
        <Billboard />
        <div className="relative z-10 -mt-[3vh] bg-[var(--nf-bg)] pt-[3vh] space-y-1 pb-10 md:-mt-[5vh] md:pt-[5vh]">
          {order.map((row, rowIndex) => {
            // the blog row only exists once something is published
            if (row.key === "blog") {
              if (posts.length === 0) return null;
              return (
                <ContentRow key={row.key} id={`row-${row.key}`} title={rowTitles[row.key]}>
                  {posts.map((post) => (
                    <PostCard key={post.slug} post={post} />
                  ))}
                </ContentRow>
              );
            }
            const items = row.itemIds
              .map((id) => catalogById[id])
              .filter(Boolean) as CatalogItem[];
            return (
              <Fragment key={row.key}>
                <ContentRow
                  id={`row-${row.key}`}
                  title={rowTitles[row.key]}
                  items={items}
                  numbered={row.numbered}
                />
                {rowIndex === 0 && myRow}
                {rowIndex === 0 && <Cinema nextId={`row-${order[1].key}`} />}
              </Fragment>
            );
          })}
        </div>
        <ContactFooter />
      </main>
      <DetailModal />
      <StillWatching />
    </div>
  );
}
