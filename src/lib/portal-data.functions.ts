import { createServerFn } from '@tanstack/react-start';
import { z } from 'zod';
import { requireSupabaseAuth } from '@/integrations/supabase/auth-middleware';
import { requireAdmin, requireApproved } from './portal-access.server';
const pageSchema=z.number().int().min(1).max(100000).default(1);
export const getPortalData=createServerFn({method:'GET'}).middleware([requireSupabaseAuth]).inputValidator(z.object({page:pageSchema})).handler(async({data,context})=>{
 const [profile,roles]=await Promise.all([context.supabase.from('profiles').select('*').eq('id',context.userId).single(),context.supabase.from('user_roles').select('role').eq('user_id',context.userId)]);
 if(profile.error||roles.error) throw new Error('Could not load your membership');
 if(profile.data.status!=='approved') return {profile:profile.data,roles:roles.data.map(r=>r.role),posts:[],likes:[],reactions:[],total:0};
 const posts=await context.supabase.from('posts').select('*',{count:'exact'}).eq('published',true).order('created_at',{ascending:false}).order('id').range((data.page-1)*12,data.page*12-1);
 if(posts.error) throw new Error('Could not load posts'); const ids=posts.data.map(p=>p.id);
 const [likes,reactions]=await Promise.all([context.supabase.from('likes').select('*').eq('user_id',context.userId).in('post_id',ids),context.supabase.rpc('post_reaction_counts',{_post_ids:ids})]);
 if(likes.error||reactions.error) throw new Error('Could not load reactions');
 return {profile:profile.data,roles:roles.data.map(r=>r.role),posts:posts.data,likes:likes.data,reactions:reactions.data,total:posts.count??0};
});
export const getComments=createServerFn({method:'GET'}).middleware([requireSupabaseAuth]).inputValidator(z.object({postId:z.string().uuid(),page:pageSchema})).handler(async({data,context})=>{
 await requireApproved(context.supabase,context.userId); const {data:rows,error,count}=await context.supabase.from('comments').select('*',{count:'exact'}).eq('post_id',data.postId).order('created_at',{ascending:false}).order('id').range((data.page-1)*20,data.page*20-1); if(error) throw new Error('Could not load comments'); return {rows,total:count??0};
});
export const getAdminDashboard=createServerFn({method:'GET'}).middleware([requireSupabaseAuth]).inputValidator(z.object({tab:z.enum(['members','posts','banners','instagram','comments','roles','leaders']).default('members'),page:pageSchema,search:z.string().trim().max(100).default('')})).handler(async({data,context})=>{
 await requireAdmin(context.supabase,context.userId);
 const from=(data.page-1)*20,to=data.page*20-1;
 const [currentRoles,membersCount,postsCount,pendingCount]=await Promise.all([context.supabase.from('user_roles').select('role').eq('user_id',context.userId),context.supabase.from('profiles').select('id',{count:'exact',head:true}),context.supabase.from('posts').select('id',{count:'exact',head:true}),context.supabase.from('profiles').select('id',{count:'exact',head:true}).eq('status','pending')]);
 if(currentRoles.error||membersCount.error||postsCount.error||pendingCount.error) throw new Error('Could not load dashboard totals');
 let memberQuery=context.supabase.from('profiles').select('*',{count:'exact'}).order('created_at',{ascending:false}).order('id').range(from,to);
 if(data.search) memberQuery=memberQuery.ilike('full_name',`%${data.search.replace(/[%_]/g,'')}%`);
 const profiles=data.tab==='members'?await memberQuery:null;
 const posts=data.tab==='posts'?await context.supabase.from('posts').select('*',{count:'exact'}).order('created_at',{ascending:false}).order('id').range(from,to):null;
 const banners=data.tab==='banners'?await context.supabase.from('banners').select('*',{count:'exact'}).order('sort_order').order('id').range(from,to):null;
 const instagram=data.tab==='instagram'?await context.supabase.from('instagram_posts').select('*',{count:'exact'}).order('sort_order').order('id').range(from,to):null;
 const comments=data.tab==='comments'?await context.supabase.from('comments').select('*,posts(title)',{count:'exact'}).order('created_at',{ascending:false}).order('id').range(from,to):null;
 const leaders=data.tab==='leaders'?await context.supabase.from('leaders').select('*',{count:'exact'}).order('sort_order').order('id').range(from,to):null;
 const roles=profiles?.data?.length?await context.supabase.from('user_roles').select('user_id,role').in('user_id',profiles.data.map(p=>p.id)):null;
 if([profiles,posts,banners,instagram,comments,roles,leaders].some(r=>r?.error)) throw new Error('Could not load dashboard');
 return {leaders:leaders?.data??[],profiles:profiles?.data??[],roles:roles?.data??[],posts:posts?.data??[],banners:banners?.data??[],instagramPosts:instagram?.data??[],comments:comments?.data??[],currentRoles:currentRoles.data.map(r=>r.role),total:profiles?.count??posts?.count??banners?.count??instagram?.count??comments?.count??leaders?.count??0,membersCount:membersCount.count??0,postsCount:postsCount.count??0,pendingCount:pendingCount.count??0};
});
