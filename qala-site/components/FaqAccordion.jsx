"use client";
import { useMemo, useState } from "react";

export default function FaqAccordion({ groups }) {
  const [q, setQ] = useState("");
  const term = q.trim().toLowerCase();
  const filtered = useMemo(() => groups.map((g) => ({ ...g, items: g.items.filter(([a, b]) => !term || (a + " " + b).toLowerCase().includes(term)) })).filter((g) => g.items.length), [groups, term]);
  return (
    <div className="faq">
      <div className="faq__search"><input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search for 'Curations' or 'Access Code'" aria-label="Search FAQs" /></div>
      {filtered.map((g, gi) => (
        <section className="accordions" key={gi}>
          {g.title && <h3 className="accordions__title">{g.title}</h3>}
          {g.items.map(([a, b], i) => (
            <details className="accordion__section" key={i} open={!!term || (gi === 0 && i === 0 && !term) || undefined}>
              <summary className="accordion__button">{a}<span className="accordion__icon" aria-hidden="true" /></summary>
              <div className="accordion__body" dangerouslySetInnerHTML={{ __html: b }} />
            </details>
          ))}
        </section>
      ))}
      {term && filtered.length === 0 && <p className="empty-note">No questions match “{q}”.</p>}
    </div>
  );
}
