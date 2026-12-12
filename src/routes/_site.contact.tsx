import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { ExternalLink, Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { DEFAULT_LOGO, settingsQuery } from "@/lib/site";
import { contactAddress, verifiedMapUrl, whatsappUrl } from "@/lib/contact";
import { PageHero } from "@/components/site/ui";
import { MessageForm } from "@/components/site/MessageForm";

export const Route = createFileRoute("/_site/contact")({
  head: () => ({
    meta: [
      { title: "Contact Us — Servio Hope Foundation" },
      { name: "description", content: "Contact Servio Hope Foundation using its official saved details or send a message through the website." },
      { property: "og:title", content: "Contact Us — Servio Hope Foundation" },
      { property: "og:description", content: "Send a message or connect through the foundation's official contact channels." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Contact,
});

function Contact() {
  const { data: settings } = useQuery(settingsQuery);
  const logo = settings?.logo_url || settings?.header_logo_url || DEFAULT_LOGO;
  const address = settings ? contactAddress(settings) : "";
  const whatsapp = whatsappUrl(settings?.whatsapp);
  const mapUrl = settings ? verifiedMapUrl(settings) : null;
  const items = [
    { icon: MapPin, label: "Address", value: address, href: mapUrl ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}` : undefined },
    { icon: Mail, label: "Email", value: settings?.email, href: settings?.email ? `mailto:${settings.email}` : undefined },
    { icon: Phone, label: "Phone", value: settings?.phone, href: settings?.phone ? `tel:${settings.phone}` : undefined },
    { icon: MessageCircle, label: "WhatsApp", value: settings?.whatsapp, href: whatsapp ?? undefined },
  ].filter((item) => item.value);
  const socials = [
    ["Facebook", settings?.facebook_url], ["X", settings?.x_url], ["Instagram", settings?.instagram_url],
    ["LinkedIn", settings?.linkedin_url], ["YouTube", settings?.youtube_url],
  ].filter((entry): entry is [string, string] => Boolean(entry[1]));

  return (
    <>
      <PageHero eyebrow="Contact" title="We'd love to hear from you" intro="Questions, ideas or offers of support — send us a message or use one of our official contact channels." />
      <section className="container-site py-14 md:py-20">
        <div className="grid gap-10 lg:grid-cols-[0.9fr_1.25fr]">
          <div>
            <div className="flex items-center gap-5 border-b pb-8">
              <span className="rounded-2xl bg-soft p-3"><img src={logo} alt={`${settings?.org_name ?? "Servio Hope Foundation"} logo`} className="size-20 object-contain" /></span>
              <div><h2 className="text-2xl font-extrabold text-navy">{settings?.org_name ?? "Servio Hope Foundation"}</h2><p className="mt-1 text-sm text-muted-foreground">{settings?.abbreviation ?? "SHF"} · {settings?.country ?? "Uganda"}</p></div>
            </div>
            <div className="mt-6 space-y-4">
              {items.length === 0 && <p className="rounded-2xl bg-soft p-5 text-sm leading-relaxed text-muted-foreground">Our contact details have not been published yet. Please use the form and our team will receive your message.</p>}
              {items.map((item) => (
                <div key={item.label} className="flex gap-4 rounded-2xl bg-soft p-5">
                  <item.icon className="size-6 shrink-0 text-emerald" aria-hidden />
                  <div className="min-w-0"><p className="text-sm text-muted-foreground">{item.label}</p>{item.href ? <a href={item.href} target={item.label === "WhatsApp" || item.label === "Address" ? "_blank" : undefined} rel="noopener noreferrer" className="break-words font-semibold text-navy hover:underline">{item.value}</a> : <p className="break-words font-semibold text-navy">{item.value}</p>}</div>
                </div>
              ))}
            </div>
            {socials.length > 0 && <div className="mt-7"><h3 className="text-sm font-bold uppercase tracking-wider text-navy">Follow the foundation</h3><ul className="mt-3 flex flex-wrap gap-2">{socials.map(([name, url]) => <li key={name}><a href={url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 rounded-full border px-4 py-2 text-sm font-semibold text-navy hover:bg-soft">{name}<ExternalLink className="size-3" /></a></li>)}</ul></div>}
          </div>
          <div className="rounded-3xl border bg-card p-6 shadow-soft sm:p-8"><h2 className="text-2xl font-extrabold text-navy">Send us a message</h2><p className="mb-7 mt-2 text-sm text-muted-foreground">Your message is saved for our staff team and sent to the project owner as an email notification.</p><MessageForm kind="contact" /></div>
        </div>

        {mapUrl && <div className="mt-14"><div className="mb-5"><p className="eyebrow">Visit us</p><h2 className="mt-2 text-3xl font-extrabold text-navy">Verified location</h2><p className="mt-2 text-muted-foreground">{address}</p></div><div className="overflow-hidden rounded-3xl border shadow-soft"><iframe src={mapUrl} title={`Map showing ${address}`} loading="lazy" referrerPolicy="no-referrer-when-downgrade" className="h-[420px] w-full border-0" /></div></div>}
      </section>
    </>
  );
}
