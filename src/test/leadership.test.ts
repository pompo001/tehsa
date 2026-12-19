import { describe, expect, it } from 'vitest';
import { leaderSchema } from '@/lib/leadership';
const leader={fullName:'Test Leader',position:'Chairperson',photoPath:'00000000-0000-4000-8000-000000000001.jpg',active:true,sortOrder:0};
describe('Leadership details',()=>{
 it('requires a leader name',()=>{expect(leaderSchema.safeParse({...leader,fullName:''}).success).toBe(false);});
 it('requires an uploaded picture',()=>{expect(leaderSchema.safeParse({...leader,photoPath:''}).success).toBe(false);});
 it('accepts an updated name and photo',()=>{expect(leaderSchema.parse({...leader,fullName:'Updated Leader',photoPath:'00000000-0000-4000-8000-000000000002.webp'}).fullName).toBe('Updated Leader');});
});

// Leadership writes share this server-side admin guard, before any table access.
import { createClient } from '@supabase/supabase-js';
import { vi } from 'vitest';
import type { Database } from '@/integrations/supabase/types';
import { requireAdmin } from '@/lib/portal-access.server';
describe('Leadership admin access',()=>{
 it('rejects members who are not admins',async()=>{
  const client=createClient<Database>('https://example.com','test-public-key',{auth:{persistSession:false}});
  vi.spyOn(client,'rpc').mockResolvedValue({data:false,success:true,error:null,count:null,status:200,statusText:'OK'});
  await expect(requireAdmin(client,'00000000-0000-4000-8000-000000000001')).rejects.toThrow('Admin access required');
 });
 it('allows approved admins',async()=>{
  const client=createClient<Database>('https://example.com','test-public-key',{auth:{persistSession:false}});
  vi.spyOn(client,'rpc').mockResolvedValue({data:true,success:true,error:null,count:null,status:200,statusText:'OK'});
  await expect(requireAdmin(client,'00000000-0000-4000-8000-000000000001')).resolves.toBeUndefined();
 });
});
