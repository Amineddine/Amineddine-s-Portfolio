"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import Link from "next/link";
import { useCallback, useEffect, useRef } from "react";
import { usePersona } from "@/context/PersonaContext";
import { usePostFor } from "@/context/PostsContext";
import { catalogById, getItem, isNewRelease, relatedTo } from "@/data/catalog";
import { FR_TITLE_IDS } from "@/data/fr-titles";
import { itemCopy, t, type Locale } from "@/data/i18n";
import type { CatalogItem, LinkKind, Persona } from "@/lib/types";
import PlaceholderArt, { Picture } from "./PlaceholderArt";
import PreviewVideo from "./PreviewVideo";
import HireWindow from "./HireWindow";
import ListButtons from "./ListButtons";
import {
  PlayIcon,
  CloseIcon,
  GithubIcon,
  ExternalIcon,
  ExpandIcon,
} from "./icons";
import { EASE_OUT } from "@/lib/motion";
import { openingTransform } from "@/lib/origin";

const linkMeta: Record<LinkKind, { label: string }> = {
  github: { label: "GitHub" },
  demo: { label: "Live demo" },
  email: { label: "Email" },
  linkedin: { label: "LinkedIn" },
  cv: { label: "Download CV" },
};

const TITLE_PATH = /^(?:\/fr)?\/title\/([^/]+)\/?$/;

/** French pages keep French title URLs where a French title page exists. */
function titlePath(id: string): string {
  const fr = window.location.pathname === "/fr" || window.location.pathname.startsWith("/fr/");
  return fr && FR_TITLE_IDS.includes(id) ? `/fr/title/${id}` : `/title/${id}`;
}

function closedPath(persona: string | null): string {
  return window.location.pathname.startsWith("/fr/") ? "/fr" : `/browse/${persona ?? "developer"}`;
}

export default function DetailModal() {
  const { activeItemId, openItem, closeItem: clearItem, persona, locale } = usePersona();
  const item = activeItemId ? getItem(activeItemId) : undefined;
  const reduce = useReducedMotion();
  const scrollRef = useRef<HTMLDivElement>(null);

  // a title opened from inside another one starts at its top
  useEffect(() => {
    scrollRef.current?.scrollTo({ top: 0 });
  }, [activeItemId]);

  // Projects have real, crawlable title pages. While one is open the address
  // bar shows /title/[id] (shareable), without a route transition; closing
  // returns to the browse URL.
  useEffect(() => {
    if (!item) return;
    const onTitle = TITLE_PATH.test(window.location.pathname);
    if (item.type === "project") {
      const target = titlePath(item.id);
      if (window.location.pathname === target) return;
      if (onTitle) window.history.replaceState(window.history.state, "", target);
      else window.history.pushState({ ...window.history.state, azTitle: true }, "", target);
    } else if (onTitle) {
      window.history.replaceState(window.history.state, "", closedPath(persona));
    }
  }, [item, persona]);

  const closeItem = useCallback(() => {
    if (TITLE_PATH.test(window.location.pathname)) {
      if (window.history.state?.azTitle) window.history.back();
      else window.history.replaceState(window.history.state, "", closedPath(persona));
    }
    clearItem();
  }, [clearItem, persona]);

  // back/forward between a title and the browse page
  useEffect(() => {
    const onPop = () => {
      const m = TITLE_PATH.exec(window.location.pathname);
      if (m && catalogById[m[1]]) openItem(m[1]);
      else clearItem();
    };
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, [openItem, clearItem]);

  // lock page scroll + Esc to close while open
  useEffect(() => {
    if (!item) return;
    window.__lenis?.stop();
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeItem();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.__lenis?.start();
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [item, closeItem]);

  const Body = item?.type === "about" ? HireWindow : ModalBody;

  return (
    <AnimatePresence>
      {item && (
        <motion.div
          ref={scrollRef}
          className="fixed inset-0 z-[90] overflow-y-auto bg-black/80 md:py-10"
          data-lenis-prevent
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
          onClick={closeItem}
        >
          {/* the title's own colour, spilling out from behind it */}
          <motion.div
            key={`glow-${item.id}`}
            aria-hidden
            className="pointer-events-none fixed inset-0"
            style={{ background: `radial-gradient(60% 55% at 50% 12%, ${item.accent[0]}59, transparent 72%)` }}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1, transition: { duration: 0.9 } }}
          />
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="title-modal-heading"
            className="relative mx-auto w-full max-w-[900px] overflow-hidden bg-[#181818] shadow-2xl md:rounded-lg"
            style={{ transformOrigin: "50% 0%" }}
            initial={reduce ? { opacity: 0 } : openingTransform()}
            animate={{ x: 0, y: 0, opacity: 1, scale: 1 }}
            exit={{ y: 30, opacity: 0, scale: 0.98, transition: { duration: 0.25 } }}
            transition={{ duration: 0.5, ease: EASE_OUT, opacity: { duration: 0.2 } }}
            onClick={(e) => e.stopPropagation()}
          >
            <Body
              key={item.id}
              item={item}
              persona={persona ?? "developer"}
              locale={locale}
              onClose={closeItem}
              onOpenOther={openItem}
            />
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function ModalBody({
  item,
  persona,
  locale,
  onClose,
  onOpenOther,
}: {
  item: CatalogItem;
  persona: Persona;
  locale: Locale;
  onClose: () => void;
  onOpenOther: (id: string) => void;
}) {
  const copy = itemCopy(item, persona, locale);
  const strings = t(locale);
  const related = relatedTo(item);
  const reduce = useReducedMotion();
  const fresh = isNewRelease(item);
  const companion = item.companionId ? catalogById[item.companionId] : undefined;
  const article = usePostFor(item.id);
  const links = Object.entries(item.links) as [LinkKind, string][];

  const linkLabel = (kind: LinkKind): string => {
    if (locale === "fr") {
      const fr: Record<LinkKind, string> = {
        github: "GitHub",
        demo: "Démo en ligne",
        email: "E-mail",
        linkedin: "LinkedIn",
        cv: "Télécharger le CV",
      };
      return fr[kind];
    }
    return linkMeta[kind].label;
  };

  return (
    <>
      {/* banner */}
      <div
        className="relative aspect-[16/8] w-full bg-cover bg-center"
        // the card's own image, already cached, holds the frame while it grows
        style={item.image ? { backgroundImage: `url("${item.image.replace(/\.webp$/, "-640.avif")}")` } : undefined}
      >
        <PlaceholderArt item={item} variant="banner" priority />
        {item.video && !reduce && (
          <video
            className="absolute inset-0 h-full w-full object-cover"
            autoPlay
            muted
            loop
            playsInline
            preload="metadata"
            aria-hidden
          >
            <source src={item.video} type="video/mp4" />
          </video>
        )}
        {/* captured site: its scroll-through trailer plays while the title is open */}
        {!item.video && item.preview && <PreviewVideo preview={item.preview} active />}
        <div className="absolute inset-0 bg-gradient-to-t from-[#181818] via-[#181818]/70 via-35% to-transparent to-75%" />
        <button
          type="button"
          onClick={onClose}
          className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-full bg-[#181818]/80 text-white transition hover:bg-[#181818]"
          aria-label="Close"
        >
          <CloseIcon width={18} height={18} />
        </button>

        <div className="absolute inset-x-0 bottom-0 p-5 md:p-10">
          <h2
            id="title-modal-heading"
            className="font-display text-3xl text-white drop-shadow-lg sm:text-5xl md:text-6xl"
          >
            {item.title}
          </h2>
          <div className="mt-4 flex flex-wrap items-center gap-3">
            {copy.cta.href.startsWith("#") ? (
              <button
                type="button"
                onClick={onClose}
                className="flex items-center gap-2 rounded bg-white px-6 py-2 font-semibold text-black transition hover:bg-white/80"
              >
                <PlayIcon width={18} height={18} />
                {copy.cta.label}
              </button>
            ) : (
              <a
                href={copy.cta.href}
                target={copy.cta.href.startsWith("http") ? "_blank" : undefined}
                rel="noopener noreferrer"
                className="flex items-center gap-2 rounded bg-white px-6 py-2 font-semibold text-black transition hover:bg-white/80"
              >
                <PlayIcon width={18} height={18} />
                {copy.cta.label}
              </a>
            )}
            <ListButtons item={item} size="md" />
          </div>
        </div>
      </div>

      {/* meta body */}
      <div className="grid gap-6 p-5 md:grid-cols-[1.7fr_1fr] md:gap-8 md:p-10">
        <div>
          <div className="mb-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
            {fresh && (
              <span className="rounded-sm bg-nf-red px-1.5 text-xs font-bold uppercase tracking-[0.12em] text-white">
                {strings.newRelease}
              </span>
            )}
            <span className="font-semibold text-[#46d369]">{strings.match(item.match)}</span>
            <span className="text-white/80">{item.year}</span>
            {item.maturity && (
              <span className="rounded border border-white/30 px-1.5 text-xs text-white/60">
                {item.maturity}
              </span>
            )}
            {item.inProgress && (
              <span className="rounded bg-nf-red px-1.5 text-xs font-medium text-white">
                {strings.currentlyBuilding}
              </span>
            )}
          </div>
          <p className="text-[15px] leading-relaxed text-[#d2d2d2] md:text-base">
            {copy.blurb}
          </p>

          {item.maturity === "Private build" && (
            <p className="mt-4 rounded border border-nf-red/50 bg-nf-red/[0.08] px-3 py-2 text-sm text-white/90">
              {strings.privateNote}
            </p>
          )}

          {companion && (
            <button
              type="button"
              onClick={() => onOpenOther(companion.id)}
              className="mt-4 inline-flex items-center gap-2 rounded-full border border-white/25 px-3 py-1 text-xs text-white/85 transition hover:border-white"
            >
              <span className="rounded-sm bg-nf-red px-1.5 font-semibold uppercase tracking-[0.14em] text-white">
                {strings.sameClient}
              </span>
              {companion.title} →
            </button>
          )}

          {article && (
            <Link
              href={`/blog/${article.slug}`}
              className="mt-4 inline-flex max-w-full items-center gap-2 rounded-full border border-white/25 px-3 py-1 text-xs text-white/85 transition hover:border-white"
            >
              <span className="shrink-0 rounded-sm bg-nf-red px-1.5 font-semibold uppercase tracking-[0.14em] text-white">
                {strings.readArticle}
              </span>
              <span className="truncate">{article.title}</span> →
            </Link>
          )}

          {item.scan && (
            <a
              href={item.scan}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-5 inline-flex items-center gap-2 rounded border border-white/20 px-3.5 py-1.5 text-sm text-white/85 transition hover:border-white hover:bg-white/5"
            >
              <ExternalIcon width={14} height={14} />
              {strings.viewCertificate}
            </a>
          )}

          {links.length > 0 && (
            <div className="mt-5 flex flex-wrap gap-2.5">
              {links.map(([kind, href]) => (
                <a
                  key={kind}
                  href={href}
                  target={href.startsWith("http") ? "_blank" : undefined}
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 rounded border border-white/20 px-3.5 py-1.5 text-sm text-white/85 transition hover:border-white hover:bg-white/5"
                >
                  {kind === "github" ? (
                    <GithubIcon width={15} height={15} />
                  ) : (
                    <ExternalIcon width={14} height={14} />
                  )}
                  {linkLabel(kind)}
                </a>
              ))}
            </div>
          )}
        </div>

        <div className="space-y-3 text-sm">
          <MetaLine label={strings.meta.genres} value={item.tags.join(", ")} />
          {item.issuer && <MetaLine label={strings.meta.issuedBy} value={item.issuer} />}
          {item.stack && <MetaLine label={strings.meta.stack} value={item.stack.join(", ")} />}
          {item.role && <MetaLine label={strings.meta.role} value={item.role} />}
          <MetaLine
            label={strings.meta.category}
            value={item.category.charAt(0).toUpperCase() + item.category.slice(1)}
          />
        </div>
      </div>

      {/* trailer (a demo clip, framed like the deliverable tiles) */}
      {item.trailer && (
        <section className="px-5 pb-8 md:px-10" aria-labelledby="trailers-heading">
          <h3 id="trailers-heading" className="mb-4 text-xl font-semibold text-white">
            {strings.trailers}
          </h3>
          <figure className="overflow-hidden rounded-md bg-[#2a2a2a]">
            <TrailerVideo
              src={item.trailer.src}
              poster={item.trailer.poster}
              label={`${item.title} — ${item.trailer.title}`}
              expandLabel={strings.fullscreen}
              autoPlay={!reduce}
            />
            <figcaption className="p-3">
              <span className="text-sm font-semibold text-white">{item.trailer.title}</span>
              <p className="mt-1 text-xs leading-snug text-white/70">
                {item.trailer.caption[persona]}
              </p>
            </figcaption>
          </figure>
        </section>
      )}

      {/* the live site on a phone (captured with the trailer) */}
      {item.preview?.mobile && (
        <section className="px-5 pb-8 md:px-10" aria-labelledby="phone-heading">
          <h3 id="phone-heading" className="mb-4 text-xl font-semibold text-white">
            {strings.onPhone}
          </h3>
          <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center">
            <div className="h-[26rem] w-[13.5rem] shrink-0 overflow-hidden rounded-[1.6rem] border-[6px] border-[#2a2a2a] bg-black shadow-[0_12px_40px_rgba(0,0,0,0.6)]">
              <div className="h-full overflow-y-auto overscroll-contain [scrollbar-width:none]" data-lenis-prevent>
                <picture>
                  <source type="image/avif" srcSet={item.preview.mobile.replace(/\.webp$/, ".avif")} />
                  <img
                    src={item.preview.mobile}
                    width={item.preview.mobileWidth}
                    height={item.preview.mobileHeight}
                    alt={`${item.title} website on a phone — full mobile page`}
                    loading="lazy"
                    decoding="async"
                    className="block h-auto w-full"
                  />
                </picture>
              </div>
            </div>
            <p className="max-w-xs text-sm leading-relaxed text-white/70">
              {strings.onPhoneNote(item.preview.capturedAt)}
            </p>
          </div>
        </section>
      )}

      {/* deliverables (one title, several shipped pieces) */}
      {item.deliverables && item.deliverables.length > 0 && (
        <section className="px-5 pb-8 md:px-10" aria-labelledby="deliverables-heading">
          <h3 id="deliverables-heading" className="mb-4 text-xl font-semibold text-white">
            {strings.extras}
          </h3>
          <ul className="grid gap-3 sm:grid-cols-2">
            {item.deliverables.map((d) => (
              <li key={d.href}>
                <a
                  href={d.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group block overflow-hidden rounded-md bg-[#2a2a2a] transition hover:ring-2 hover:ring-white/30"
                >
                  <div className="aspect-video w-full overflow-hidden">
                    <Picture
                      src={d.image}
                      alt={`${item.title} — ${d.label}`}
                      variant="tile"
                      className="h-full w-full object-cover object-top transition duration-500 group-hover:scale-[1.03]"
                    />
                  </div>
                  <div className="p-3">
                    <span className="flex items-center gap-1.5 text-sm font-semibold text-white">
                      {d.label} <ExternalIcon width={12} height={12} />
                    </span>
                    <p className="mt-1 text-xs leading-snug text-white/70">{d.note}</p>
                  </div>
                </a>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* episodes */}
      {item.episodes && item.episodes.length > 0 && (
        <section className="px-5 pb-8 md:px-10" aria-labelledby="episodes-heading">
          <div className="mb-4 flex items-baseline justify-between border-b border-white/10 pb-3">
            <h3 id="episodes-heading" className="text-xl font-semibold text-white">
              {strings.episodes}
            </h3>
            <span className="text-sm text-white/70">{item.title}</span>
          </div>
          <ol className="divide-y divide-white/10">
            {item.episodes.map((ep, i) => (
              <li key={ep.title} className="flex gap-4 py-4 md:gap-6">
                <span
                  aria-hidden
                  className="w-8 shrink-0 pt-0.5 text-center font-display text-3xl leading-none text-white/55"
                >
                  {i + 1}
                </span>
                <div className="min-w-0">
                  <p className="text-[0.95rem] font-semibold text-white">
                    <span className="sr-only">{strings.episode(i + 1)}: </span>
                    {ep.title}
                  </p>
                  <p className="mt-1 text-sm leading-relaxed text-white/75">
                    {ep.synopsis[persona]}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </section>
      )}

      {/* more like this */}
      {related.length > 0 && (
        <div className="px-5 pb-8 md:px-10">
          <h3 className="mb-4 text-xl font-semibold text-white">{strings.moreLikeThis}</h3>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {related.map((rel) => (
              <RelatedLink key={rel.id} item={rel} onOpen={onOpenOther}>
                <div className="aspect-video w-full">
                  <PlaceholderArt item={rel} variant="thumb" />
                </div>
                <div className="p-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate text-sm font-semibold text-white">
                      {rel.title}
                    </span>
                    <span className="shrink-0 text-xs font-semibold text-[#46d369]">
                      {rel.match}%
                    </span>
                  </div>
                  <p className="mt-1 line-clamp-2 text-xs leading-snug text-white/55">
                    {itemCopy(rel, persona, locale).blurb}
                  </p>
                </div>
              </RelatedLink>
            ))}
          </div>
        </div>
      )}
    </>
  );
}

/**
 * A "More Like This" tile. Projects are real links to their /title page (so the
 * related-work graph is crawlable) that open in place on a normal click.
 */
function RelatedLink({
  item,
  onOpen,
  children,
}: {
  item: CatalogItem;
  onOpen: (id: string) => void;
  children: React.ReactNode;
}) {
  const className =
    "group overflow-hidden rounded-md bg-[#2a2a2a] text-left transition hover:ring-2 hover:ring-white/30";
  if (item.type !== "project") {
    return (
      <button type="button" onClick={() => onOpen(item.id)} className={className}>
        {children}
      </button>
    );
  }
  return (
    <a
      href={`/title/${item.id}`}
      onClick={(e) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
        e.preventDefault();
        onOpen(item.id);
      }}
      className={`block ${className}`}
    >
      {children}
    </a>
  );
}

function MetaLine({ label, value }: { label: string; value: string }) {
  return (
    <p className="leading-relaxed">
      <span className="text-white/55">{label}: </span>
      <span className="text-white/85">{value}</span>
    </p>
  );
}

/**
 * Inline, muted, looping trailer. A tap hands it to the browser's own
 * fullscreen video (native controls on, only while fullscreen) — the terminal
 * text in a demo is too small to read inline on a phone.
 */
function TrailerVideo({
  src,
  poster,
  label,
  expandLabel,
  autoPlay,
}: {
  src: string;
  poster: string;
  label: string;
  expandLabel: string;
  autoPlay: boolean;
}) {
  const videoRef = useRef<HTMLVideoElement>(null);

  // native controls only while fullscreen; back to the quiet inline loop after
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    const onExit = () => {
      if (document.fullscreenElement) return;
      video.controls = false;
      if (!autoPlay) video.pause();
    };
    document.addEventListener("fullscreenchange", onExit);
    video.addEventListener("webkitendfullscreen", onExit);
    return () => {
      document.removeEventListener("fullscreenchange", onExit);
      video.removeEventListener("webkitendfullscreen", onExit);
    };
  }, [autoPlay]);

  const expand = () => {
    const video = videoRef.current as
      | (HTMLVideoElement & { webkitEnterFullscreen?: () => void })
      | null;
    if (!video) return;
    video.controls = true;
    void video.play().catch(() => {});
    // refused (e.g. no user activation) → stay the quiet inline loop
    if (video.requestFullscreen) void video.requestFullscreen().catch(() => (video.controls = false));
    else video.webkitEnterFullscreen?.(); // iOS Safari: video-only fullscreen
  };

  return (
    <button
      type="button"
      onClick={expand}
      aria-label={`${label} — ${expandLabel}`}
      className="group relative block aspect-[9/4] w-full cursor-zoom-in bg-black"
    >
      <video
        ref={videoRef}
        className="h-full w-full object-contain"
        poster={poster}
        autoPlay={autoPlay}
        muted
        loop
        playsInline
        preload="metadata"
        aria-hidden
        tabIndex={-1}
      >
        <source src={src} type="video/mp4" />
      </video>
      <span
        aria-hidden
        className="absolute bottom-3 right-3 flex h-8 w-8 items-center justify-center rounded-full bg-[#181818]/80 text-white/85 transition group-hover:bg-[#181818] group-hover:text-white"
      >
        <ExpandIcon width={15} height={15} />
      </span>
    </button>
  );
}
