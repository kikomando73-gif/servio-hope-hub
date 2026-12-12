import type { Settings } from "@/lib/site";

export function whatsappUrl(value: string | null | undefined): string | null {
  const digits = value?.replace(/\D/g, "") ?? "";
  return digits.length >= 7 && digits.length <= 15 ? `https://wa.me/${digits}` : null;
}

export function contactAddress(settings: Pick<Settings, "address" | "district" | "country">): string {
  return [settings.address, settings.district, settings.country]
    .map((part) => part?.trim())
    .filter((part): part is string => Boolean(part))
    .join(", ");
}

export function verifiedMapUrl(settings: Pick<Settings, "address" | "district" | "country" | "map_verified">): string | null {
  if (!settings.map_verified || !settings.address?.trim()) return null;
  const address = contactAddress(settings);
  return address ? `https://www.google.com/maps?q=${encodeURIComponent(address)}&output=embed` : null;
}
