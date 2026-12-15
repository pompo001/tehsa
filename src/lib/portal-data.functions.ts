import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

export const getPortalData = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const [profileResult, rolesResult] = await Promise.all([
      context.supabase.from("profiles").select("*").eq("id", context.userId).single(),
      context.supabase.from("user_roles").select("role").eq("user_id", context.userId),
    ]);
    if (profileResult.error || rolesResult.error) throw new Error("Could not load your membership");

    if (profileResult.data.status !== "approved") {
      return { profile: profileResult.data, roles: rolesResult.data.map((row) => row.role), posts: [], likes: [], comments: [] };
    }

    const [postsResult, likesResult, commentsResult] = await Promise.all([
      context.supabase.from("posts").select("*").eq("published", true).order("created_at", { ascending: false }),
      context.supabase.from("likes").select("*"),
      context.supabase.from("comments").select("*").order("created_at", { ascending: true }),
    ]);
    if (postsResult.error || likesResult.error || commentsResult.error) throw new Error("Could not load the member feed");
    return {
      profile: profileResult.data,
      roles: rolesResult.data.map((row) => row.role),
      posts: postsResult.data,
      likes: likesResult.data,
      comments: commentsResult.data,
    };
  });

export const getAdminDashboard = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data: allowed, error: accessError } = await context.supabase.rpc("is_admin", { _user_id: context.userId });
    if (accessError || !allowed) throw new Error("Admin access required");

    const [profiles, roles, posts, banners, instagramPosts, currentRoles] = await Promise.all([
      context.supabase.from("profiles").select("*").order("created_at", { ascending: false }),
      context.supabase.from("user_roles").select("user_id,role"),
      context.supabase.from("posts").select("*").order("created_at", { ascending: false }),
      context.supabase.from("banners").select("*").order("sort_order"),
      context.supabase.from("instagram_posts").select("*").order("sort_order"),
      context.supabase.from("user_roles").select("role").eq("user_id", context.userId),
    ]);
    const failure = [profiles, roles, posts, banners, instagramPosts, currentRoles].find((result) => result.error);
    if (failure?.error) throw new Error("Could not load the admin dashboard");

    return {
      profiles: profiles.data,
      roles: roles.data,
      posts: posts.data,
      banners: banners.data,
      instagramPosts: instagramPosts.data,
      currentRoles: (currentRoles.data ?? []).map((row) => row.role),
    };
  });
