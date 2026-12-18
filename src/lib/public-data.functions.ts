import { createServerFn } from "@tanstack/react-start";
import { createClient } from "@supabase/supabase-js";
import { z } from "zod";
import type { Database } from "@/integrations/supabase/types";

function publicClient() {
  const url = process.env["SUPABASE_URL"];
  const key = process.env["SUPABASE_PUBLISHABLE_KEY"];
  if (!url || !key) throw new Error("Public data is temporarily unavailable");

  return createClient<Database>(url, key, {
    auth: { storage: undefined, persistSession: false, autoRefreshToken: false },
    global: {
      fetch: (input, init) => {
        const headers = new Headers(input instanceof Request ? input.headers : undefined);
        if (init?.headers) new Headers(init.headers).forEach((value, name) => headers.set(name, value));
        if (headers.get("Authorization") === `Bearer ${key}`) headers.delete("Authorization");
        headers.set("apikey", key);
        return fetch(input, { ...init, headers });
      },
    },
  });
}

export const getPublicPosts = createServerFn({ method: "GET" })
  .inputValidator((data) => z.object({ type: z.enum(["news", "event", "opportunity"]).optional() }).parse(data ?? {}))
  .handler(async ({ data }) => {
    let query = publicClient()
      .from("posts")
      .select("id,type,title,body,event_date,venue,poster_url,deadline,link,published,created_at")
      .eq("published", true)
      .order("created_at", { ascending: false });
    if (data.type) query = query.eq("type", data.type);
    const { data: posts, error } = await query;
    if (error) throw new Error("Could not load posts");
    return posts;
  });

export const getPublicHomeData = createServerFn({ method: "GET" }).handler(async () => {
  const client = publicClient();
  const [postsResult, bannersResult, instagramResult, countResult] = await Promise.all([
    client.from("posts").select("id,type,title,body,event_date,venue,poster_url,deadline,link,published,created_at").eq("published", true).order("created_at", { ascending: false }),
    client.from("banners").select("*").eq("active", true).order("sort_order"),
    client.from("instagram_posts").select("*").eq("active", true).order("sort_order"),
    client.rpc("approved_member_count"),
  ]);
  if (postsResult.error || bannersResult.error || instagramResult.error || countResult.error) {
    throw new Error("Could not load the TEHSA home page");
  }
  return {
    posts: postsResult.data,
    banners: bannersResult.data,
    instagramPosts: instagramResult.data,
    memberCount: countResult.data ?? 0,
  };
});

export const getPublicEvents = createServerFn({ method: "GET" }).handler(async () => {
  const { data, error } = await publicClient()
    .from("posts")
    .select("id,type,title,body,event_date,venue,poster_url,deadline,link,published,created_at")
    .eq("type", "event")
    .eq("published", true)
    .order("event_date", { ascending: true });
  if (error) throw new Error("Could not load events");
  return data;
});

export const getPublicOpportunities = createServerFn({ method: "GET" }).handler(async () => {
  const { data, error } = await publicClient()
    .from("posts")
    .select("id,type,title,body,event_date,venue,poster_url,deadline,link,published,created_at")
    .eq("type", "opportunity")
    .eq("published", true)
    .order("deadline", { ascending: true });
  if (error) throw new Error("Could not load opportunities");
  return data;
});

export const getPublicLeaders = createServerFn({ method: "GET" })
 .inputValidator(z.object({page:z.number().int().min(1).max(100000)}))
 .handler(async ({data}) => {
  const client=publicClient();
  const {data:leaders,error,count}=await client.from('leaders').select('id,full_name,position,photo_path',{count:'exact'}).eq('active',true).order('sort_order').order('id').range((data.page-1)*12,data.page*12-1);
  if(error) throw new Error('Could not load leadership');
  const photos=leaders.length?await client.storage.from('leadership').createSignedUrls(leaders.map(l=>l.photo_path),3600):null;
  if(photos?.error) throw new Error('Could not load leadership photos');
  return {leaders:leaders.map(l=>({...l,photoUrl:photos?.data?.find(p=>p.path===l.photo_path)?.signedUrl??null})),total:count??0};
 });
