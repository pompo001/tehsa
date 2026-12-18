import { createFileRoute, useRouter, type ErrorComponentProps } from '@tanstack/react-router';
import { queryOptions, useSuspenseQuery } from '@tanstack/react-query';
import { getPublicLeaders } from '@/lib/public-data.functions';
import { pageNumber } from '@/lib/access';
import { EmptyState, PageIntro } from '@/components/content';
import { PaginationControls } from '@/components/pagination-controls';
import { Button } from '@/components/ui/button';
const leadershipQuery = (page:number) => queryOptions({queryKey:['public-leaders',page],queryFn:()=>getPublicLeaders({data:{page}}),staleTime:300000});
export const Route=createFileRoute('/leadership')({
 validateSearch:(s:Record<string,unknown>):{page?:number}=>({page:pageNumber(s['page'])}),
 loaderDeps:({search})=>({page:search.page??1}),
 loader:({context,deps})=>context.queryClient.ensureQueryData(leadershipQuery(deps.page)),
 head:()=>({meta:[{title:'Leadership | TEHSA MUHAS'},{name:'description',content:'Meet the student leaders serving TEHSA at MUHAS.'},{property:'og:title',content:'TEHSA Leadership'},{property:'og:description',content:'Meet the team serving our environmental health student community.'},{property:'og:type',content:'website'},{name:'twitter:card',content:'summary'}]}),
 component:LeadershipPage,
 pendingComponent:()=> <p className="page-shell py-12" role="status">Loading leadership…</p>,
 errorComponent:LeadershipError,
 notFoundComponent:()=> <p className="page-shell py-12">Leadership page not found.</p>,
});
function LeadershipError({reset}:ErrorComponentProps){const router=useRouter();return <section className="page-shell py-12"><h1 className="font-display text-3xl">Leadership unavailable</h1><p className="mt-3">Could not load the team. Please try again.</p><Button className="mt-4" onClick={async()=>{await router.invalidate();reset();}}>Try again</Button></section>;}
function LeadershipPage(){
 const page=Route.useSearch().page??1;const navigate=Route.useNavigate();const {data}=useSuspenseQuery(leadershipQuery(page));
 return <><PageIntro eyebrow="The people behind TEHSA" title="Meet our leadership." description="Working together to represent, support and connect environmental health students at MUHAS."/><section className="page-shell py-12">{data.leaders.length?<div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{data.leaders.map((leader,index)=><article className="surface-card overflow-hidden" key={leader.id}>{leader.photoUrl?<img src={leader.photoUrl} alt={leader.full_name} width={600} height={600} loading={index>2?'lazy':'eager'} className="aspect-square w-full object-cover"/>:<div className="grid aspect-square place-items-center bg-secondary text-muted-foreground">Photo unavailable</div>}<div className="p-6"><p className="text-sm font-bold text-primary">{leader.position}</p><h2 className="mt-2 break-words font-display text-2xl">{leader.full_name}</h2></div></article>)}</div>:<EmptyState title="Our leadership will appear here" description="TEHSA admins will add the team’s names and photos soon."/>}{data.total>12&&<PaginationControls page={page} total={data.total} size={12} onPage={p=>void navigate({search:{page:p}})}/>}</section></>;
}
