import { Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { navigationQuery } from "@/lib/navigation";
import { validNavigationUrl } from "@/lib/admin-permissions";
type Item={id:string;label:string;href:string;external:boolean;parent_id:string|null};
function MenuLink({item,onClick,className}: {item:Item;onClick?:()=>void;className:string}){
 if(!validNavigationUrl(item.href,item.external)||/^\/(admin|auth|accept-invite|reset-password)(\/|\?|$)/.test(item.href))return null;
 return item.external?<a href={item.href} {...(onClick?{onClick}:{})} className={className} target="_blank" rel="noopener noreferrer">{item.label}</a>:<Link to={item.href} {...(onClick?{onClick}:{})} className={className}>{item.label}</Link>;
}
export function ConfiguredNavigation({location="header",mobile=false,onClick}: {location?:"header"|"footer";mobile?:boolean;onClick?:()=>void}){
 const q=useQuery(navigationQuery(location));const rows=q.data??[];
 return <>{rows.filter(n=>!n.parent_id).map(n=>{const children=rows.filter(c=>c.parent_id===n.id);return location==="footer"?<li key={n.id}><MenuLink item={n} className="text-primary-foreground/80 hover:text-gold"/></li>:children.length?<details key={n.id} className={mobile?"rounded-lg p-3":"relative"}><summary className="cursor-pointer rounded-full px-3 py-2 text-sm font-medium text-ink/80 hover:bg-soft">{n.label}</summary><div className={mobile?"mt-2 flex flex-col pl-3":"absolute right-0 z-50 mt-2 flex min-w-52 flex-col rounded-xl border bg-background p-2 shadow-soft"}><MenuLink item={n} {...(onClick?{onClick}:{})} className="rounded-lg px-3 py-2 text-sm font-semibold hover:bg-soft"/>{children.map(c=><MenuLink key={c.id} item={c} {...(onClick?{onClick}:{})} className="rounded-lg px-3 py-2 text-sm hover:bg-soft"/>)}</div></details>:<MenuLink key={n.id} item={n} {...(onClick?{onClick}:{})} className={mobile?"rounded-lg px-3 py-3 font-medium hover:bg-soft":"rounded-full px-3 py-2 text-sm font-medium text-ink/80 hover:bg-soft hover:text-navy"}/>;})}</>;
}
