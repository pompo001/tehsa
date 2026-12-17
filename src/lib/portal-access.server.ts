import type { SupabaseClient } from '@supabase/supabase-js';
import type { Database } from '@/integrations/supabase/types';
export async function requireAdmin(client: SupabaseClient<Database>, userId: string) {
 const {data,error} = await client.rpc('is_admin',{_user_id:userId});
 if(error || !data) throw new Error('Admin access required');
}
export async function requireApproved(client: SupabaseClient<Database>, userId: string) {
 const {data,error} = await client.rpc('is_approved_member',{_user_id:userId});
 if(error || !data) throw new Error('Approved membership required');
}
