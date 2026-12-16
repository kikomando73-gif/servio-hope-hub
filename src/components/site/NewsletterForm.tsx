import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
export function NewsletterForm({intro}: {intro:string}){
 const [email,setEmail]=useState("");const [consent,setConsent]=useState(false);const [done,setDone]=useState(false);
 const m=useMutation({mutationFn:async()=>{const {error}=await supabase.from("newsletter_subscribers").insert({email:email.trim().toLowerCase(),consent,status:"subscribed"});if(error&&error.code!=="23505")throw new Error("Subscription could not be saved. Please try again.");},onSuccess:()=>{setDone(true);setEmail("");}});
 return <section className="mt-6"><h2 className="text-sm font-bold uppercase tracking-widest text-gold">Stay in touch</h2><p className="mt-2 text-sm text-primary-foreground/75">{intro||"Receive foundation news and updates."}</p>{done?<p role="status" className="mt-4 text-sm">Thank you. Your subscription request has been received.</p>:<form className="mt-4 space-y-3" onSubmit={e=>{e.preventDefault();m.mutate();}}><label className="block text-sm">Newsletter email<Input type="email" autoComplete="email" required value={email} onChange={e=>setEmail(e.target.value)} className="mt-1 bg-background text-foreground"/></label><label className="flex items-start gap-2 text-xs"><input type="checkbox" required checked={consent} onChange={e=>setConsent(e.target.checked)}/>I agree to receive foundation newsletters.</label><Button variant="gold" disabled={m.isPending}>Subscribe</Button>{m.isError&&<p role="alert" className="text-xs">{m.error.message}</p>}</form>}</section>;
}
