import { describe, expect, it } from 'vitest';
import { leaderSchema } from '@/lib/leadership';
const leader={fullName:'Test Leader',position:'Chairperson',photoPath:'00000000-0000-4000-8000-000000000001.jpg',active:true,sortOrder:0};
describe('Leadership details',()=>{
 it('requires a leader name',()=>{expect(leaderSchema.safeParse({...leader,fullName:''}).success).toBe(false);});
 it('requires an uploaded picture',()=>{expect(leaderSchema.safeParse({...leader,photoPath:''}).success).toBe(false);});
 it('accepts an updated name and photo',()=>{expect(leaderSchema.parse({...leader,fullName:'Updated Leader',photoPath:'00000000-0000-4000-8000-000000000002.webp'}).fullName).toBe('Updated Leader');});
});
