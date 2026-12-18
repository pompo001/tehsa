import { useState, type FormEvent } from 'react';
import { useServerFn } from '@tanstack/react-start';
import { useMutation } from '@tanstack/react-query';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';
import { saveLeader } from '@/lib/portal-actions.functions';
import { leaderSchema, type Leader } from '@/lib/leadership';
import { Field, useRefreshContent } from './admin-editors';
import { Button } from './ui/button';
export function LeaderEditor({leader,onClose}:{leader?:Leader;onClose:()=>void}){
 const [preparing,setPreparing]=useState(false);const refresh=useRefreshContent();const save=useServerFn(saveLeader);
 const mutation=useMutation({mutationFn:save,onSuccess:async()=>{toast.success('Leader saved');await refresh();onClose();},onError:()=>toast.error('Could not save the leader. Please try again.')});
 async function submit(e:FormEvent<HTMLFormElement>){
  e.preventDefault();const form=new FormData(e.currentTarget);setPreparing(true);let uploaded:string|null=null;
  try{
   const file=form.get('photo');let photoPath=leader?.photo_path??'';
   // Validate the text before uploading so invalid forms do not leave photos behind.
   const values={fullName:String(form.get('fullName')??''),position:String(form.get('position')??''),active:form.get('active')==='on',sortOrder:form.get('sortOrder')};
   leaderSchema.omit({photoPath:true}).parse(values);
   if(file instanceof File&&file.size){
    const extension=({'image/jpeg':'jpg','image/png':'png','image/webp':'webp'} as Record<string,string>)[file.type];
    if(!extension||file.size>8000000) throw new Error('Choose a JPG, PNG or WebP photo under 8 MB.');
    photoPath=`${crypto.randomUUID()}.${extension}`;
    const {error}=await supabase.storage.from('leadership').upload(photoPath,file,{contentType:file.type,upsert:false});
    if(error) throw new Error('Could not upload the photo. Please try again.');uploaded=photoPath;
   }
   const parsed=leaderSchema.parse({...values,photoPath});
   await mutation.mutateAsync({data:{...(leader?{id:leader.id}:{}),value:parsed}});
  }catch(error){if(uploaded) await supabase.storage.from('leadership').remove([uploaded]);toast.error(error instanceof Error?error.message:'Could not save the leader.');}finally{setPreparing(false);}
 }
 return <form className="surface-card mb-6 grid max-w-xl gap-4 p-6" aria-label="Leader editor" onSubmit={submit}><h2 className="font-display text-2xl">{leader?'Edit leader':'Add leader'}</h2><Field label="Leader name" name="fullName" value={leader?.full_name??''} required/><Field label="Leadership position" name="position" value={leader?.position??''} required/><label className="grid gap-2 text-sm font-semibold">Leader photo<input className="text-field" name="photo" type="file" accept="image/jpeg,image/png,image/webp" required={!leader}/><span className="text-xs font-normal text-muted-foreground">JPG, PNG or WebP under 8 MB. {leader?'Leave blank to keep the current photo.':'Choose a photo to display publicly.'}</span></label><Field label="Display order" name="sortOrder" type="number" value={String(leader?.sort_order??0)}/><p className="text-xs text-muted-foreground">Lower numbers appear first.</p><label className="flex items-center gap-2 text-sm"><input type="checkbox" name="active" defaultChecked={leader?.active??true}/> Show on the public Leadership page</label><div className="flex gap-3"><Button disabled={preparing||mutation.isPending}>{preparing||mutation.isPending?'Saving…':'Save leader'}</Button><Button type="button" variant="outline" disabled={preparing||mutation.isPending} onClick={onClose}>Cancel</Button></div></form>;
}
