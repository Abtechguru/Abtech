import { useEffect, useState } from "react";
import { certificationColumns, credentialLink, issuedDate, type Certification } from "../../utils/certifications";
import { supabase } from "../../utils/supabase";

export function PortfolioCertifications({ profileId }: { profileId: string }) {
  const [items, setItems] = useState<Certification[]>([]);

  useEffect(() => {
    const controller = new AbortController();
    void supabase.from("certifications").select(certificationColumns).eq("user_id", profileId)
      .order("issued_on", { ascending: false, nullsFirst: false }).order("created_at", { ascending: false })
      .abortSignal(controller.signal).then(({ data }) => {
        if (data && !controller.signal.aborted) setItems(data);
      });
    return () => controller.abort();
  }, [profileId]);

  if (items.length === 0) return null;

  return (
    <section className="ab-section ab-wrap" id="certifications" aria-labelledby="certifications-heading">
      <div className="ab-section-head"><h2 id="certifications-heading">Certifications</h2></div>
      <div className="ab-grid">
        {items.map((item) => {
          const url = credentialLink(item.credential_url);
          return (
            <article className="ab-card ab-card-body" key={item.id}>
              <p className="ab-label">{item.issuer}</p>
              <h3>{item.title}</h3>
              {item.issued_on && <p><time dateTime={item.issued_on}>{issuedDate(item.issued_on)}</time></p>}
              {url && <div className="ab-links"><a href={url}>Verify credential<span className="sr-only"> for {item.title}</span></a></div>}
            </article>
          );
        })}
      </div>
    </section>
  );
}
