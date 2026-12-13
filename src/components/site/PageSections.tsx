import { useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { type PageContent, type PageSection } from "@/lib/page-builder";
import { programsQuery, projectsQuery, postsQuery } from "@/lib/site";
import { campaignsQuery } from "@/lib/donations";
import { validNavigationUrl } from "@/lib/admin-permissions";
import { Button } from "@/components/ui/button";
function PageButton({s}: {s: PageSection}) {
  if (!s.button_label || !validNavigationUrl(s.button_url, !s.button_url.startsWith("/"))) return null;
  return <Button asChild className="mt-6"><a href={s.button_url}>{s.button_label}</a></Button>;
}
function HeroSection({s}: {s: PageSection}) {
  const [slide, setSlide] = useState(0);
  const items = [{heading:s.heading,description:s.description,image:s.image,image_alt:s.image_alt}, ...s.items];
  const item = items[slide] ?? items[0]!;
  return <section className="relative isolate flex min-h-[65vh] items-center overflow-hidden" style={{backgroundColor:s.background}}>
    {item.image && <><img src={item.image} alt={item.image_alt} width={1920} height={1080} fetchPriority="high" className="absolute inset-0 -z-10 h-full w-full object-cover"/><div className="absolute inset-0 -z-10 bg-ink/60"/></>}
    <div className={`container-site py-24 ${item.image ? "text-primary-foreground" : "text-navy"}`}><h1 className="max-w-4xl text-4xl font-extrabold md:text-6xl">{item.heading}</h1><p className="mt-6 max-w-2xl whitespace-pre-line text-lg">{item.description}</p><PageButton s={s}/>
      {items.length>1 && <div className="mt-8 flex items-center gap-3"><Button variant="outline" aria-label="Previous hero slide" onClick={()=>setSlide((slide-1+items.length)%items.length)}><ChevronLeft/></Button><span>{slide+1} / {items.length}</span><Button variant="outline" aria-label="Next hero slide" onClick={()=>setSlide((slide+1)%items.length)}><ChevronRight/></Button></div>}
    </div></section>;
}
function CollectionSection({s}: {s: PageSection}) {
  const projects = useQuery({...projectsQuery,enabled:s.type==="projects"});
  const campaigns = useQuery({...campaignsQuery,enabled:s.type==="campaigns"});
  const programmes = useQuery({...programsQuery,enabled:s.type==="programmes"});
  const news = useQuery({...postsQuery,enabled:s.type==="news"});
  const impact=useQuery({queryKey:["impact","public"],enabled:s.type==="impact",queryFn:async()=>{const {data,error}=await supabase.from("impact_stats").select("*").eq("verified",true).eq("published",true).order("sort_order");if(error)throw error;return data;}});
  const partners=useQuery({queryKey:["partners","public"],enabled:s.type==="partners",queryFn:async()=>{const {data,error}=await supabase.from("partners").select("*").eq("published",true).order("sort_order");if(error)throw error;return data;}});
  if(s.type==="impact") return <div className="grid gap-5 sm:grid-cols-3">{impact.data?.filter(i=>!s.selected_ids.length||s.selected_ids.includes(i.id)).map(i=><div key={i.id} className="rounded-2xl border bg-card p-7 text-center"><p className="text-4xl font-bold text-emerald">{i.value.toLocaleString()}{i.suffix}</p><p className="mt-2 font-semibold">{i.label}</p><p className="mt-2 text-sm text-muted-foreground">{i.description}</p></div>)}</div>;
  if(s.type==="partners") return <div className="flex flex-wrap items-center gap-8">{partners.data?.filter(i=>!s.selected_ids.length||s.selected_ids.includes(i.id)).map(i=><div key={i.id} className="rounded-2xl border bg-card p-6">{i.image_url && <img src={i.image_url} alt={i.title} width={160} height={100} loading="lazy" className="h-20 w-40 object-contain"/>}<p className="mt-3 text-center font-semibold">{i.title}</p></div>)}</div>;
  const data = s.type==="projects" ? projects.data : s.type==="campaigns" ? campaigns.data : s.type==="programmes" ? programmes.data : news.data;
  const path = s.type==="projects"?"/projects/$slug":s.type==="campaigns"?"/campaigns/$slug":s.type==="programmes"?"/programs/$slug":"/news/$slug";
  return <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{data?.filter(i=>!s.selected_ids.length||s.selected_ids.includes(i.id)).slice(0,9).map(i=>{
    const image = "image_url" in i ? i.image_url : "cover_url" in i ? i.cover_url : null;
    return <Link key={i.id} to={path} params={{slug:i.slug}} className="overflow-hidden rounded-2xl border bg-card shadow-soft">{image && <img src={image} alt="" width={640} height={400} loading="lazy" className="aspect-[8/5] w-full object-cover"/>}<div className="p-6"><h3 className="text-xl font-bold text-navy">{i.title}</h3><p className="mt-3 text-sm text-muted-foreground">{"summary" in i ? i.summary : "excerpt" in i ? i.excerpt : ""}</p></div></Link>;
  })}</div>;
}
export function PageSections({content}: {content: PageContent}) {
  return <>{content.sections.filter(s=>s.visible).map(s=>s.type==="hero"?<HeroSection key={s.id} s={s}/>:<section key={s.id} className="py-16 md:py-24" style={{backgroundColor:s.background}}><div className="container-site">
    {s.heading && <h2 className="text-3xl font-extrabold text-navy md:text-4xl">{s.heading}</h2>}{s.description && <p className="mt-4 max-w-3xl whitespace-pre-line text-muted-foreground">{s.description}</p>}
    {s.image && <img src={s.image} alt={s.image_alt} width={1200} height={700} loading="lazy" className="mt-8 aspect-[12/7] max-h-[500px] w-full rounded-2xl object-cover"/>}
    {["projects","campaigns","programmes","news","impact","partners"].includes(s.type) && <div className="mt-8"><CollectionSection s={s}/></div>}
    {s.type==="testimonials" && <div className="mt-8 grid gap-5 md:grid-cols-3">{s.items.map((i,n)=><figure key={n} className="rounded-2xl border bg-card p-6"><blockquote className="whitespace-pre-line text-lg">{i.description}</blockquote><figcaption className="mt-4 font-semibold text-emerald">{i.heading}</figcaption></figure>)}</div>}
    <PageButton s={s}/></div></section>)}</>;
}
