import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PageBuilder } from "./PageBuilder";
export function PagesManager({slug}: {slug?:string}){
 const qc=useQueryClient();const [name,setName]=useState("");const [path,setPath]=useState("");
 const q=useQuery({queryKey:["admin","pages"],queryFn:async()=>{const {data,error}=await supabase.from("page_documents").select("slug,title,status,updated_at").order("title");if(error)throw error;return data;}});
 const add=useMutation({mutationFn:async()=>{if(!/^[a-z0-9-]{1,60}$/.test(path))throw new Error("Use a lowercase page address with letters, numbers and hyphens");const {error}=await supabase.from("page_documents").insert({slug:path,title:name});if(error)throw error;},onSuccess:()=>{setName("");setPath("");qc.invalidateQueries({queryKey:["admin","pages"]});toast.success("Page draft created");},onError:(e:Error)=>toast.error(e.message)});
 if(slug)return <PageBuilder key={slug} slug={slug}/>;
 return <div><h1 className="text-3xl font-bold text-navy">Website Content</h1><p className="mt-2 text-muted-foreground">Create structured pages, save drafts and publish without code.</p><div className="mt-6 grid gap-3 sm:grid-cols-2">{q.data?.map(p=><Link key={p.slug} to="/admin/content" search={{slug:p.slug}} className="rounded-2xl border bg-card p-5"><h2 className="font-bold text-navy">{p.title||p.slug}</h2><p className="mt-2 text-sm text-muted-foreground">{p.status} · {p.slug==="home"?"/":`/pages/${p.slug}`}</p></Link>)}</div><form className="mt-6 space-y-3 rounded-2xl border bg-card p-6" onSubmit={e=>{e.preventDefault();add.mutate();}}><h2 className="font-bold">Add a page</h2><label className="block text-sm">New page title<Input required value={name} onChange={e=>setName(e.target.value)}/></label><label className="block text-sm">Page address<Input required value={path} placeholder="privacy-policy" onChange={e=>setPath(e.target.value)}/></label><Button disabled={add.isPending}>Create draft page</Button></form><div className="mt-6 flex flex-wrap gap-3"><Button asChild variant="outline"><Link to="/admin/about">About Us</Link></Button><Button asChild variant="outline"><Link to="/admin/posts">News & Stories</Link></Button><Button asChild variant="outline"><Link to="/admin/settings">Foundation information</Link></Button></div></div>;
}
