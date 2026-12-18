import { createServerFn } from '@tanstack/react-start';
import { z } from 'zod';
import { requireSupabaseAuth } from '@/integrations/supabase/auth-middleware';
import { bannerSchema, postSchema, instagramSchema, commentSchema } from './tehsa';
import { leaderSchema } from './leadership';
import { requireAdmin, requireApproved } from './portal-access.server';

export const reviewMember = createServerFn({method:'POST'}).middleware([requireSupabaseAuth])
 .inputValidator(z.object({id:z.string().uuid(),status:z.enum(['approved','rejected'])}))
 .handler(async({data,context})=>{ await requireAdmin(context.supabase,context.userId); const {error}=await context.supabase.rpc('review_member',{_member_id:data.id,_status:data.status}); if(error) throw new Error(error.message); return true; });
export const changeAdminRole = createServerFn({method:'POST'}).middleware([requireSupabaseAuth])
 .inputValidator(z.object({email:z.string().trim().email(),makeAdmin:z.boolean()}))
 .handler(async({data,context})=>{ await requireAdmin(context.supabase,context.userId); const {error}=await context.supabase.rpc('set_admin_role',{_email:data.email,_make_admin:data.makeAdmin}); if(error) throw new Error(error.message); return true; });
export const savePost = createServerFn({method:'POST'}).middleware([requireSupabaseAuth])
 .inputValidator(z.object({id:z.string().uuid().optional(),value:postSchema}))
 .handler(async({data,context})=>{ await requireAdmin(context.supabase,context.userId); const v=data.value;
 const row={type:v.type,title:v.title,body:v.body,event_date:v.type==='event'&&v.eventDate?new Date(v.eventDate).toISOString():null,venue:v.type==='event'?v.venue??null:null,poster_url:v.posterUrl||null,deadline:v.type==='opportunity'&&v.deadline?new Date(v.deadline).toISOString():null,link:v.type==='opportunity'?v.link??null:null,published:v.published};
 const result=data.id?await context.supabase.from('posts').update(row).eq('id',data.id).select('id').single():await context.supabase.from('posts').insert({...row,author_id:context.userId}).select('id').single(); if(result.error) throw new Error('Could not save the post'); return result.data; });
export const saveBanner = createServerFn({method:'POST'}).middleware([requireSupabaseAuth])
 .inputValidator(z.object({id:z.string().uuid().optional(),value:bannerSchema}))
 .handler(async({data,context})=>{ await requireAdmin(context.supabase,context.userId); const v=data.value; const row={type:v.type,title:v.title,body:v.body,amount:v.amount||null,pay_bill_or_phone:v.payBillOrPhone||null,instructions:v.instructions||null,active:v.active};
 const result=data.id?await context.supabase.from('banners').update(row).eq('id',data.id).select('id').single():await context.supabase.from('banners').insert(row).select('id').single(); if(result.error) throw new Error('Could not save the banner'); return result.data; });
export const saveInstagram = createServerFn({method:'POST'}).middleware([requireSupabaseAuth])
 .inputValidator(z.object({id:z.string().uuid().optional(),value:instagramSchema}))
 .handler(async({data,context})=>{ await requireAdmin(context.supabase,context.userId); const row={url:data.value.url,caption:data.value.caption||null,active:data.value.active}; const result=data.id?await context.supabase.from('instagram_posts').update(row).eq('id',data.id).select('id').single():await context.supabase.from('instagram_posts').insert(row).select('id').single(); if(result.error) throw new Error('Could not save the Instagram post'); return result.data; });
export const deleteAdminItem = createServerFn({method:'POST'}).middleware([requireSupabaseAuth])
 .inputValidator(z.object({table:z.enum(['posts','banners','instagram_posts','comments','leaders']),id:z.string().uuid()}))
 .handler(async({data,context})=>{ await requireAdmin(context.supabase,context.userId); const {error}=await context.supabase.from(data.table).delete().eq('id',data.id).select('id').single(); if(error) throw new Error('Could not delete this item'); return true; });
export const setLike = createServerFn({method:'POST'}).middleware([requireSupabaseAuth])
 .inputValidator(z.object({postId:z.string().uuid(),liked:z.boolean()}))
 .handler(async({data,context})=>{ await requireApproved(context.supabase,context.userId); const {data:post,error:postError}=await context.supabase.from('posts').select('id').eq('id',data.postId).eq('published',true).single(); if(postError||!post) throw new Error('Post unavailable');
 const result=data.liked?await context.supabase.from('likes').upsert({post_id:data.postId,user_id:context.userId},{onConflict:'post_id,user_id'}):await context.supabase.from('likes').delete().eq('post_id',data.postId).eq('user_id',context.userId); if(result.error) throw new Error('Could not update your like'); return true; });
export const addComment = createServerFn({method:'POST'}).middleware([requireSupabaseAuth])
 .inputValidator(z.object({postId:z.string().uuid(),body:commentSchema}))
 .handler(async({data,context})=>{ await requireApproved(context.supabase,context.userId); const {error}=await context.supabase.from('comments').insert({post_id:data.postId,user_id:context.userId,body:data.body}); if(error) throw new Error('Could not add your comment'); return true; });
export const deleteOwnComment = createServerFn({method:'POST'}).middleware([requireSupabaseAuth])
 .inputValidator(z.object({id:z.string().uuid()}))
 .handler(async({data,context})=>{ await requireApproved(context.supabase,context.userId); const {error}=await context.supabase.from('comments').delete().eq('id',data.id).eq('user_id',context.userId).select('id').single(); if(error) throw new Error('Could not delete your comment'); return true; });

export const saveLeader = createServerFn({method:'POST'}).middleware([requireSupabaseAuth])
 .inputValidator(z.object({id:z.string().uuid().optional(),value:leaderSchema}))
 .handler(async({data,context})=>{
  await requireAdmin(context.supabase,context.userId);
  const v=data.value;
  const row={full_name:v.fullName,position:v.position,photo_path:v.photoPath,active:v.active,sort_order:v.sortOrder};
  const result=data.id?await context.supabase.from('leaders').update(row).eq('id',data.id).select('id').single():await context.supabase.from('leaders').insert(row).select('id').single();
  if(result.error) throw new Error('Could not save the leader');
  return result.data;
 });
