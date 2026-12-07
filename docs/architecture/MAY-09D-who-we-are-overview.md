# Who we are — overview editorial redesign
Scope: seven independently editable section components, local OverviewPanel primitive within the Who we are feature only. Reference geometry: 81% desktop width, equal columns, full-height introduction opposite a photograph and supporting statement/CTA, alternating orientation; rounded outer container, generous white gutters; mobile stacked with natural content height; medium weight. Original brand palette #0B2D71 #59B836 #0078F0 #690021 with derived forest/ocean/wine tones for contrast. Existing named hero unchanged. Existing HomeNews component reused at end, currently editorial links rather than dated news. No Chevron imagery or text imported.
Corporate sources checked 7 December 2026:
- https://mayportoilandgas.com/company-overview/ (service disciplines, values, named directors)
- https://mayportoilandgas.com/policy/ (vision/mission themes, ethics, HSSE, labour and governance)
- https://mayportoilandgas.com/2024/02/01/introducing-mayport-oil-and-gas-company-limited/ (public launch announcement, NOT incorporation date)
- https://mayportoilandgas.com/contact-us/ (Lagos head office, support email and phone)
- https://mayportoilandgas.com/services/ (service categories)
Original corporate prose, not copied. No current permit numbers, ISO certifications, awards, project records or unsupported geographic offices claimed. Existing illustrative local photographs are decorative, not evidence of specific Mayport facilities or works. Board strip uses the existing named portrait files. Individual destination body layouts are retained for subsequent page-by-page design; contact and history factual copy aligned now. Newsroom is unchanged. No backend or security changes.

Tailwind responsive/grid documentation and WCAG 2.2 reflow/contrast criteria consulted. Browser coverage includes 320, 375, 768, 1024, 1440, 1705 and 1920 px, text weight, panel rounding, alternating columns, image loading, CTA clipping and all seven links. Exact blue uses near-black text for contrast. The existing hero pixel test now takes both images from the same locator and restores opacity rather than visibility; no pixel assertion threshold was removed.

## Corrective audit
- Updated the repository-derived draft inventory to the reviewed overview summary and source blob; the other seven source hashes match the reviewed commit. Existing receipts, plan digests, draft-only imports and no-overwrite safeguards remain enforced. Previously imported content is not overwritten.
- Fixed the homepage marine panel foreground while preserving the approved blue background; retain the existing accessibility gate.
- Kept the newsroom heading accessible at every breakpoint and added a responsive assertion.
- Updated the live integration test to dismiss the content details modal through its real close control before testing sign-out. No authorization or publication checks removed.
