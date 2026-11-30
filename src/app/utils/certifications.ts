export interface CertificationFields {
  title: string;
  issuer: string;
  issued_on: string | null;
  credential_url: string | null;
}

export interface Certification extends CertificationFields {
  id: string;
}

export const certificationColumns = "id,title,issuer,issued_on,credential_url";

export function credentialLink(value: string | null) {
  if (!value) return undefined;
  try {
    const url = new URL(value);
    return url.protocol === "https:" && !url.username && !url.password ? url.href : undefined;
  } catch {
    return undefined;
  }
}

export function issuedDate(value: string) {
  return new Intl.DateTimeFormat("en", { month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(value));
}
