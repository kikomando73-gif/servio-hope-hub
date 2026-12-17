export function contentHead(p: {title?:string;seo_title?:string;seo_description?:string;summary?:string;image_url?:string|null}|null|undefined, fallback:string){
 const title=p?.seo_title||`${p?.title||fallback} — Servio Hope Foundation`;const description=p?.seo_description||p?.summary||`Published ${fallback.toLowerCase()} information from Servio Hope Foundation.`;
 return {meta:[{title},{name:"description",content:description},{property:"og:title",content:title},{property:"og:description",content:description},{property:"og:type",content:"article"},{name:"twitter:card",content:"summary_large_image"},...(p?.image_url?.startsWith("https://")?[{property:"og:image",content:p.image_url},{name:"twitter:image",content:p.image_url}]:[])]};
}
