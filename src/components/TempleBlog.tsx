"use client";

import React, { useCallback, useEffect, useState } from "react";
import type { User } from "@supabase/supabase-js";
import {
  Camera,
  Flag,
  Heart,
  Loader2,
  MessageSquare,
  Send,
  Trash2,
} from "lucide-react";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";
import {
  deleteTravelerPhotoByUrl,
  uploadTravelerPhoto,
  validateImageFile,
} from "@/lib/storage";
import type { Comment, Post } from "@/types/database";
import { AuthModal } from "./AuthModal";
import { useLanguage } from "./LanguageProvider";

export function TempleBlog({
  templeId,
  templeName,
}: {
  templeId: string;
  templeName: string;
}) {
  const { t } = useLanguage();
  const [user, setUser] = useState<User | null>(null);
  const [authOpen, setAuthOpen] = useState(false);

  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);

  // New post form
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  // Comment input per post
  const [commentText, setCommentText] = useState<Record<string, string>>({});
  const [reportedIds, setReportedIds] = useState<Record<string, boolean>>({});

  const configured = isSupabaseConfigured();

  const loadPosts = useCallback(
    async (currentUser: User | null) => {
      const supabase = createClient();
      if (!supabase) {
        setLoading(false);
        return;
      }

      setLoading(true);
      try {
        const { data: postRows } = await supabase
          .from("posts")
          .select("*")
          .eq("temple_id", templeId)
          .eq("status", "published")
          .order("created_at", { ascending: false });

        const rows = (postRows as Post[]) ?? [];
        if (rows.length === 0) {
          setPosts([]);
          return;
        }

        const postIds = rows.map((p) => p.id);

        const [{ data: commentRows }, { data: likeRows }] = await Promise.all([
          supabase
            .from("comments")
            .select("*")
            .in("post_id", postIds)
            .order("created_at", { ascending: true }),
          supabase.from("likes").select("*").in("post_id", postIds),
        ]);

        const commentsByPost = new Map<string, Comment[]>();
        (commentRows as Comment[] | null)?.forEach((c) => {
          const list = commentsByPost.get(c.post_id) ?? [];
          list.push(c);
          commentsByPost.set(c.post_id, list);
        });

        const likesByPost = new Map<string, { count: number; liked: boolean }>();
        (likeRows as { post_id: string; user_id: string }[] | null)?.forEach(
          (l) => {
            const cur = likesByPost.get(l.post_id) ?? {
              count: 0,
              liked: false,
            };
            cur.count += 1;
            if (currentUser && l.user_id === currentUser.id) {
              cur.liked = true;
            }
            likesByPost.set(l.post_id, cur);
          }
        );

        setPosts(
          rows.map((p) => ({
            ...p,
            comments: commentsByPost.get(p.id) ?? [],
            likes_count: likesByPost.get(p.id)?.count ?? 0,
            liked_by_me: likesByPost.get(p.id)?.liked ?? false,
          }))
        );
      } finally {
        setLoading(false);
      }
    },
    [templeId]
  );

  useEffect(() => {
    const supabase = createClient();
    if (!supabase) {
      setLoading(false);
      return;
    }

    supabase.auth.getUser().then(({ data }) => {
      setUser(data.user);
      loadPosts(data.user);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      const nextUser = session?.user ?? null;
      setUser(nextUser);
      loadPosts(nextUser);
    });

    return () => subscription.unsubscribe();
  }, [loadPosts]);

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files ?? []).slice(0, 4);
    for (const f of files) {
      const err = validateImageFile(f);
      if (err) {
        setFormError(err);
        return;
      }
    }
    setFormError(null);
    setSelectedFiles(files);
  }

  async function handleCreatePost(e: React.FormEvent) {
    e.preventDefault();
    if (!user) {
      setAuthOpen(true);
      return;
    }

    const supabase = createClient();
    if (!supabase) return;

    setFormError(null);
    setSubmitting(true);

    try {
      const postId = crypto.randomUUID();
      const uploadedUrls: string[] = [];

      for (const file of selectedFiles) {
        const url = await uploadTravelerPhoto(file, user.id, postId);
        uploadedUrls.push(url);
      }

      const authorName =
        user.user_metadata?.full_name ||
        user.email?.split("@")[0] ||
        "Traveler";

      const { error } = await supabase.from("posts").insert({
        id: postId,
        temple_id: templeId,
        user_id: user.id,
        author_name: authorName,
        title: title.trim(),
        content: content.trim(),
        photo_urls: uploadedUrls,
      });

      if (error) throw error;

      setTitle("");
      setContent("");
      setSelectedFiles([]);
      await loadPosts(user);
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : typeof err === "object" && err !== null && "message" in err
          ? String((err as { message: unknown }).message)
          : "Failed to publish post.";
      setFormError(msg);
    } finally {
      setSubmitting(false);
    }
  }

  async function handleToggleLike(post: Post) {
    if (!user) {
      setAuthOpen(true);
      return;
    }
    const supabase = createClient();
    if (!supabase) return;

    if (post.liked_by_me) {
      await supabase
        .from("likes")
        .delete()
        .eq("post_id", post.id)
        .eq("user_id", user.id);
    } else {
      await supabase
        .from("likes")
        .insert({ post_id: post.id, user_id: user.id });
    }
    await loadPosts(user);
  }

  async function handleAddComment(postId: string) {
    if (!user) {
      setAuthOpen(true);
      return;
    }
    const text = (commentText[postId] ?? "").trim();
    if (!text) return;

    const supabase = createClient();
    if (!supabase) return;

    const authorName =
      user.user_metadata?.full_name || user.email?.split("@")[0] || "Traveler";

    await supabase.from("comments").insert({
      post_id: postId,
      user_id: user.id,
      author_name: authorName,
      text,
    });

    setCommentText((prev) => ({ ...prev, [postId]: "" }));
    await loadPosts(user);
  }

  async function handleDeletePost(post: Post) {
    if (!user || user.id !== post.user_id) return;
    const supabase = createClient();
    if (!supabase) return;

    for (const url of post.photo_urls) {
      await deleteTravelerPhotoByUrl(url);
    }
    await supabase.from("posts").delete().eq("id", post.id);
    await loadPosts(user);
  }

  async function handleReport(targetType: "post" | "comment", targetId: string) {
    if (!user) {
      setAuthOpen(true);
      return;
    }
    const supabase = createClient();
    if (!supabase) return;

    await supabase.from("reports").insert({
      target_type: targetType,
      target_id: targetId,
      reporter_id: user.id,
      reason: "Reported by user for moderation review",
    });
    setReportedIds((prev) => ({ ...prev, [targetId]: true }));
  }

  return (
    <section className="mt-10 border-t border-stone-200 pt-8">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold text-stone-900">
          {t.travelerStories}
        </h2>
        {!user && (
          <button
            type="button"
            onClick={() => setAuthOpen(true)}
            className="text-sm font-semibold text-amber-700 hover:underline"
          >
            {t.signIn} to post
          </button>
        )}
      </div>

      {/* Write a Post Form */}
      <form
        onSubmit={handleCreatePost}
        className="mt-4 rounded-2xl border border-stone-200 bg-white p-4 shadow-xs"
      >
        <h3 className="text-sm font-semibold text-stone-800">
          {t.writePost} — {templeName}
        </h3>

        {!configured && (
          <p className="mt-2 rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-800">
            Configure Supabase in <code>.env.local</code> to enable live blog
            posts and <code>traveler-photos</code> Supabase Storage uploads.
          </p>
        )}

        <div className="mt-3 space-y-3">
          <input
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Post title (e.g., Sunrise tips at the north pond)"
            className="w-full rounded-xl border border-stone-300 px-3 py-2 text-sm focus:border-amber-600 focus:outline-none"
          />
          <textarea
            required
            rows={3}
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Share your experience, best photo spots, or practical tips..."
            className="w-full rounded-xl border border-stone-300 px-3 py-2 text-sm focus:border-amber-600 focus:outline-none"
          />

          <div className="flex flex-wrap items-center justify-between gap-3">
            <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-stone-300 px-3 py-2 text-xs font-medium text-stone-700 hover:bg-stone-50">
              <Camera className="h-4 w-4 text-amber-700" />
              <span>
                {selectedFiles.length > 0
                  ? `${selectedFiles.length} photo(s) selected`
                  : "Add photos (max 4, 5MB each)"}
              </span>
              <input
                type="file"
                multiple
                accept="image/jpeg,image/png,image/webp"
                onChange={handleFileChange}
                className="hidden"
              />
            </label>

            <button
              type="submit"
              disabled={submitting}
              className="flex items-center gap-2 rounded-xl bg-amber-700 px-4 py-2 text-sm font-semibold text-white hover:bg-amber-800 disabled:opacity-60"
            >
              {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
              Publish Post
            </button>
          </div>

          {formError && <p className="text-xs text-red-600">{formError}</p>}
        </div>
      </form>

      {/* Posts List */}
      <div className="mt-6 space-y-4">
        {loading ? (
          <p className="text-sm text-stone-500">Loading traveler stories...</p>
        ) : posts.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-stone-300 bg-stone-50 p-6 text-center text-sm text-stone-500">
            No traveler posts for {templeName} yet. Be the first to share your
            story and photos!
          </div>
        ) : (
          posts.map((post) => (
            <article
              key={post.id}
              className="rounded-2xl border border-stone-200 bg-white p-4 shadow-xs"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h4 className="font-bold text-stone-900">{post.title}</h4>
                  <p className="text-xs text-stone-500">
                    By {post.author_name || "Traveler"} &middot;{" "}
                    {new Date(post.created_at).toLocaleDateString()}
                  </p>
                </div>

                <div className="flex items-center gap-1">
                  {user?.id === post.user_id && (
                    <button
                      type="button"
                      onClick={() => handleDeletePost(post)}
                      className="rounded-lg p-1.5 text-stone-400 hover:bg-red-50 hover:text-red-600"
                      title="Delete post"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => handleReport("post", post.id)}
                    className={`rounded-lg p-1.5 ${
                      reportedIds[post.id]
                        ? "text-amber-600"
                        : "text-stone-400 hover:bg-stone-100"
                    }`}
                    title="Report post"
                  >
                    <Flag className="h-4 w-4" />
                  </button>
                </div>
              </div>

              <p className="mt-2 whitespace-pre-line text-sm text-stone-700">
                {post.content}
              </p>

              {post.photo_urls && post.photo_urls.length > 0 && (
                <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
                  {post.photo_urls.map((url, idx) => (
                    <img
                      key={idx}
                      src={url}
                      alt={`${post.title} photo ${idx + 1}`}
                      className="aspect-square w-full rounded-xl object-cover"
                    />
                  ))}
                </div>
              )}

              {/* Actions: Likes & Comments count */}
              <div className="mt-4 flex items-center gap-4 border-t border-stone-100 pt-3 text-xs text-stone-600">
                <button
                  type="button"
                  onClick={() => handleToggleLike(post)}
                  className={`flex items-center gap-1.5 font-medium ${
                    post.liked_by_me ? "text-rose-600" : "hover:text-rose-600"
                  }`}
                >
                  <Heart
                    className={`h-4 w-4 ${
                      post.liked_by_me ? "fill-rose-600" : ""
                    }`}
                  />
                  <span>{post.likes_count ?? 0}</span>
                </button>
                <div className="flex items-center gap-1.5">
                  <MessageSquare className="h-4 w-4" />
                  <span>{post.comments?.length ?? 0} comments</span>
                </div>
              </div>

              {/* Comments */}
              {post.comments && post.comments.length > 0 && (
                <div className="mt-3 space-y-2 rounded-xl bg-stone-50 p-3">
                  {post.comments.map((c) => (
                    <div key={c.id} className="text-xs text-stone-700">
                      <span className="font-semibold text-stone-900">
                        {c.author_name || "Traveler"}:
                      </span>{" "}
                      {c.text}
                    </div>
                  ))}
                </div>
              )}

              <div className="mt-3 flex gap-2">
                <input
                  type="text"
                  value={commentText[post.id] ?? ""}
                  onChange={(e) =>
                    setCommentText((prev) => ({
                      ...prev,
                      [post.id]: e.target.value,
                    }))
                  }
                  placeholder="Write a comment..."
                  className="flex-1 rounded-xl border border-stone-300 px-3 py-1.5 text-xs focus:border-amber-600 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => handleAddComment(post.id)}
                  className="flex items-center gap-1 rounded-xl bg-stone-800 px-3 py-1.5 text-xs font-medium text-white hover:bg-stone-900"
                >
                  <Send className="h-3.5 w-3.5" />
                </button>
              </div>
            </article>
          ))
        )}
      </div>

      <AuthModal open={authOpen} onClose={() => setAuthOpen(false)} />
    </section>
  );
}
