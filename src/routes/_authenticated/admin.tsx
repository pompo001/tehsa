import { LeaderEditor } from '@/components/leader-editor';
import type { Leader } from '@/lib/leadership';
import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { reviewMember, deleteAdminItem, changeAdminRole } from "@/lib/portal-actions.functions";
import { pageNumber } from "@/lib/access";
import type { Post, Banner, InstagramPost } from "@/lib/tehsa";
import { PostEditor, BannerEditor, InstagramEditor, Field, useRefreshContent } from "@/components/admin-editors";
import { PaginationControls } from "@/components/pagination-controls";
import { AlertDialog, AlertDialogContent, AlertDialogHeader, AlertDialogTitle, AlertDialogDescription, AlertDialogFooter, AlertDialogCancel } from "@/components/ui/alert-dialog";
import { createFileRoute, Link, useRouter, type ErrorComponentProps } from "@tanstack/react-router";
import { queryOptions, useSuspenseQuery, useMutation } from "@tanstack/react-query";
import { getAdminDashboard } from "@/lib/portal-data.functions";
import { useAuth } from "@/components/auth-provider";
import { PageIntro, NoticeBanner } from "@/components/content";
import { Button } from "@/components/ui/button";

const adminQuery = (tab: AdminTab, page: number, search: string) => queryOptions({ queryKey: ["admin-dashboard", tab, page, search], queryFn: () => getAdminDashboard({data:{tab,page,search}}) });
type AdminTab = "members" | "posts" | "banners" | "instagram" | "comments" | "roles" | "leaders";
const tabs: {id:AdminTab;label:string}[] = [{id:"members",label:"Members"},{id:"posts",label:"Posts"},{id:"banners",label:"Banners"},{id:"instagram",label:"Instagram"},{id:"comments",label:"Comments"},{id:"leaders",label:"Leadership"},{id:"roles",label:"Admin roles"}];
export const Route = createFileRoute("/_authenticated/admin")({
  validateSearch: (s: Record<string, unknown>): {tab?: AdminTab; page?: number; search?: string} => ({tab: tabs.find(t=>t.id===s["tab"])?.id??"members",page:pageNumber(s["page"]),search:typeof s["search"]==="string"?s["search"].slice(0,100):""}),
  loaderDeps: ({search})=>({tab:search.tab??"members",page:search.page??1,search:search.search??""}),
  loader: ({ context, deps }) => context.queryClient.ensureQueryData(adminQuery(deps.tab,deps.page,deps.search)),
  head: () => ({ meta: [
    { title: "Admin dashboard | TEHSA MUHAS" }, { name: "description", content: "Private TEHSA administration overview." },
    { property: "og:title", content: "TEHSA administration" }, { property: "og:description", content: "Private admin dashboard." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }, { name: "robots", content: "noindex" },
  ] }),
  component: AdminPage,
  pendingComponent: () => <p className="page-shell py-12" role="status">Loading dashboard…</p>,
  errorComponent: AdminError,
  notFoundComponent: () => <p className="page-shell py-12">Dashboard not found.</p>,
});

function AdminError({ error, reset }: ErrorComponentProps) {
  const router = useRouter();
  return <section className="page-shell py-12"><h1 className="font-display text-3xl">Dashboard unavailable</h1><p className="mt-3">{error instanceof Error && error.message.includes("Admin access") ? "Only approved admins can open this page." : "Could not load the dashboard. Please try again."}</p><Button className="mt-4" onClick={async () => { await router.invalidate(); reset(); }}>Try again</Button></section>;
}

function AdminPage() {
 const search=Route.useSearch();const tab=search.tab??"members",page=search.page??1;const navigate=Route.useNavigate();const {data}=useSuspenseQuery(adminQuery(tab,page,search.search??""));const {signOut}=useAuth();const refresh=useRefreshContent();
 const [editor,setEditor]=useState<{kind:"posts";item?:Post}|{kind:"banners";item?:Banner}|{kind:"instagram";item?:InstagramPost}|{kind:"leaders";item?:Leader}|null>(null);
 const [confirm,setConfirm]=useState<{table:"posts"|"banners"|"instagram_posts"|"comments"|"leaders";id:string}|null>(null);
 const review=useServerFn(reviewMember),remove=useServerFn(deleteAdminItem),change=useServerFn(changeAdminRole);
 const success=async()=>{toast.success("Changes saved");await refresh();};const fail=(e:Error)=>toast.error(e.message);
 const reviewMutation=useMutation({mutationFn:review,onSuccess:success,onError:fail});
 const deleteMutation=useMutation({mutationFn:remove,onSuccess:async()=>{setConfirm(null);await success();},onError:fail});
 const roleMutation=useMutation({mutationFn:change,onSuccess:success,onError:fail});
 const superAdmin=data.currentRoles.includes("super_admin");
 return <><PageIntro eyebrow="Private administration" title="TEHSA dashboard" description="Manage members, the noticeboard and association updates."/><section className="page-shell py-8">
 <div className="flex flex-wrap gap-3"><Button asChild variant="outline"><Link to="/portal">Member portal</Link></Button><Button variant="outline" onClick={()=>void signOut()}>Sign out</Button></div>
 <div className="my-8 grid gap-4 sm:grid-cols-3">{[{label:"Members",count:data.membersCount},{label:"Pending applications",count:data.pendingCount},{label:"Posts",count:data.postsCount}].map(item=><div className="surface-card p-5" key={item.label}><p className="text-sm text-muted-foreground">{item.label}</p><strong className="mt-2 block text-3xl">{item.count}</strong></div>)}</div>
 <nav aria-label="Dashboard sections" className="mb-6 flex flex-wrap gap-2">{tabs.filter(t=>t.id!=="roles"||superAdmin).map(t=><Button key={t.id} variant={tab===t.id?"default":"outline"} onClick={()=>{setEditor(null);void navigate({search:{tab:t.id,page:1,search:""}});}}>{t.label}</Button>)}</nav>
 {editor?.kind==="posts"&&<PostEditor {...(editor.item?{post:editor.item}:{})} onClose={()=>setEditor(null)}/>}{editor?.kind==="banners"&&<BannerEditor {...(editor.item?{banner:editor.item}:{})} onClose={()=>setEditor(null)}/>}{editor?.kind==="instagram"&&<InstagramEditor {...(editor.item?{post:editor.item}:{})} onClose={()=>setEditor(null)}/>}
 {editor?.kind==="leaders"&&<LeaderEditor key={editor.item?.id??"new"} {...(editor.item?{leader:editor.item}:{})} onClose={()=>setEditor(null)}/>}
 {tab==="members"&&<><h2 className="font-display text-3xl">Private member list</h2><form className="my-5 flex gap-2" onSubmit={e=>{e.preventDefault();const f=new FormData(e.currentTarget);void navigate({search:{tab,page:1,search:String(f.get("search")??"")}});}}><input className="text-field min-w-0" name="search" aria-label="Search member names" defaultValue={search.search} placeholder="Search by full name"/><Button>Search</Button></form><div className="grid gap-4">{data.profiles.map(p=><article className="surface-card p-5" key={p.id}><h3 className="font-bold">{p.full_name}</h3><p className="mt-2 break-words text-sm">{p.email}</p><p className="mt-2 text-sm text-muted-foreground">{p.registration_number} · {p.phone} · {p.year_of_study}</p><p className="mt-2 text-sm font-semibold">{p.status} · {data.roles.filter(r=>r.user_id===p.id).map(r=>r.role.replace('_',' ')).join(', ')}</p>{p.status==="pending"&&<div className="mt-4 flex gap-3"><Button disabled={reviewMutation.isPending} onClick={()=>reviewMutation.mutate({data:{id:p.id,status:"approved"}})}>Approve {p.full_name}</Button><Button variant="outline" disabled={reviewMutation.isPending} onClick={()=>reviewMutation.mutate({data:{id:p.id,status:"rejected"}})}>Reject {p.full_name}</Button></div>}</article>)}</div></>}
 {tab==="posts"&&<><div className="mb-5 flex items-center justify-between"><h2 className="font-display text-3xl">Posts</h2><Button onClick={()=>setEditor({kind:"posts"})}>Create post</Button></div><div className="grid gap-4">{data.posts.map(p=><article key={p.id} className="surface-card p-5"><h3 className="font-bold">{p.title}</h3><p className="mt-2 text-sm text-muted-foreground">{p.type} · {p.published?"Published":"Draft"}</p><div className="mt-4 flex gap-3"><Button variant="outline" onClick={()=>setEditor({kind:"posts",item:p})}>Edit {p.title}</Button><Button variant="outline" onClick={()=>setConfirm({table:"posts",id:p.id})}>Delete {p.title}</Button></div></article>)}</div></>}
 {tab==="banners"&&<><div className="mb-5 flex items-center justify-between"><h2 className="font-display text-3xl">Banners</h2><Button onClick={()=>setEditor({kind:"banners"})}>Create banner</Button></div><div className="grid gap-4">{data.banners.map(b=><article key={b.id} className="surface-card p-5"><NoticeBanner banner={b}/><p className="mt-3 text-sm">{b.active?"Visible":"Hidden"}</p><div className="mt-4 flex gap-3"><Button variant="outline" onClick={()=>setEditor({kind:"banners",item:b})}>Edit {b.title}</Button><Button variant="outline" onClick={()=>setConfirm({table:"banners",id:b.id})}>Delete {b.title}</Button></div></article>)}</div></>}
 {tab==="instagram"&&<><div className="mb-5 flex items-center justify-between"><h2 className="font-display text-3xl">Instagram posts</h2><Button onClick={()=>setEditor({kind:"instagram"})}>Add Instagram post</Button></div><div className="grid gap-4">{data.instagramPosts.map(p=><article key={p.id} className="surface-card p-5"><p className="break-all text-sm">{p.url}</p><p className="mt-2">{p.caption} · {p.active?"Visible":"Hidden"}</p><div className="mt-4 flex gap-3"><Button variant="outline" onClick={()=>setEditor({kind:"instagram",item:p})}>Edit Instagram post</Button><Button variant="outline" onClick={()=>setConfirm({table:"instagram_posts",id:p.id})}>Delete Instagram post</Button></div></article>)}</div></>}
 {tab==="leaders"&&<><div className="mb-5 flex flex-wrap items-center justify-between gap-3"><h2 className="font-display text-3xl">Leadership</h2><Button onClick={()=>setEditor({kind:"leaders"})}>Add leader</Button></div><div className="grid gap-4">{data.leaders.map(l=><article key={l.id} className="surface-card p-5"><h3 className="font-bold">{l.full_name}</h3><p className="mt-2 text-sm text-muted-foreground">{l.position} · {l.active?"Visible":"Hidden"} · Order {l.sort_order}</p><div className="mt-4 flex flex-wrap gap-3"><Button variant="outline" onClick={()=>setEditor({kind:"leaders",item:l})}>Edit {l.full_name}</Button><Button variant="outline" onClick={()=>setConfirm({table:"leaders",id:l.id})}>Delete {l.full_name}</Button></div></article>)}</div></>}
 {tab==="comments"&&<><h2 className="mb-5 font-display text-3xl">Comment moderation</h2><div className="grid gap-4">{data.comments.map(c=><article key={c.id} className="surface-card p-5"><p className="text-sm font-bold">{c.posts?.title??"Post"}</p><p className="mt-3 whitespace-pre-wrap break-words">{c.body}</p><Button className="mt-4" variant="outline" onClick={()=>setConfirm({table:"comments",id:c.id})}>Delete comment</Button></article>)}</div></>}
 {tab==="roles"&&(superAdmin?<form className="surface-card grid max-w-xl gap-4 p-6" onSubmit={e=>{e.preventDefault();const f=new FormData(e.currentTarget);roleMutation.mutate({data:{email:String(f.get("email")),makeAdmin:f.get("action")==="grant"}});}}><h2 className="font-display text-3xl">Admin rights</h2><p className="text-sm text-muted-foreground">Only you, as super admin, can grant or remove admin rights for an approved member. Your own super-admin rights cannot be changed here.</p><Field label="Member email" name="email" type="email" required/><label className="grid gap-2 text-sm">Action<select className="text-field" name="action"><option value="grant">Make admin</option><option value="remove">Remove admin rights</option></select></label><Button disabled={roleMutation.isPending}>{roleMutation.isPending?"Saving…":"Update admin rights"}</Button></form>:<p>Super admin access required.</p>)}
 {tab!=="roles"&&<>{data.total===0&&<p className="surface-card mt-5 p-6 text-muted-foreground">No items to show.</p>}<PaginationControls page={page} total={data.total} size={20} onPage={p=>void navigate({search:{...search,page:p}})}/></>}
 <AlertDialog open={!!confirm} onOpenChange={open=>!open&&setConfirm(null)}><AlertDialogContent><AlertDialogHeader><AlertDialogTitle>Delete this item?</AlertDialogTitle><AlertDialogDescription>This cannot be undone. Deleting a post also removes its likes and comments.</AlertDialogDescription></AlertDialogHeader><AlertDialogFooter><AlertDialogCancel disabled={deleteMutation.isPending}>Cancel</AlertDialogCancel><Button variant="destructive" disabled={deleteMutation.isPending} onClick={()=>confirm&&deleteMutation.mutate({data:confirm})}>{deleteMutation.isPending?"Deleting…":"Confirm delete"}</Button></AlertDialogFooter></AlertDialogContent></AlertDialog>
 </section></>;
}
