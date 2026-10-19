"use client";

import { createContext, useContext, type ReactNode } from "react";
import type { PostSummary } from "@/lib/blog";

// Published posts, read from /content/blog at build time by the root layout
// and handed to client components (the browse row, the detail modal's
// "Read the article" link). Empty until the first post is published.
const PostsContext = createContext<PostSummary[]>([]);

export function PostsProvider({ posts, children }: { posts: PostSummary[]; children: ReactNode }) {
  return <PostsContext.Provider value={posts}>{children}</PostsContext.Provider>;
}

export function usePosts(): PostSummary[] {
  return useContext(PostsContext);
}

/** The newest post about a given catalog title, if one exists. */
export function usePostFor(itemId: string): PostSummary | undefined {
  return usePosts().find((post) => post.project === itemId);
}
