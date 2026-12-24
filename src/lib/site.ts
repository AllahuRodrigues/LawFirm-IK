/** Business facts. Sources, approvals and open questions are recorded in FACTS.md. */
export const site = {
  name: 'I.K Advogados',
  legalName: 'Ibraimo Kanté Advogados, Sociedade Unipessoal, Lda.',
  url: 'https://www.ikadvogados.org',
  partner: 'Ibraimo Kanté',
  email: 'ibrakante@ikadvogados.co.mz',
  phone: { display: '+258 84 577 5185', e164: '+258845775185' },
  phoneAlt: { display: '+258 86 577 2780', e164: '+258865772780' },
  whatsapp: '258865772780',
  address: { street: 'Rua 1335, N.º 175', district: 'Bairro da Coop', city: 'Maputo', country: 'MZ' },
  founded: 2019,
  timeZone: 'Africa/Maputo',
  /** Public records that anyone can open. Numbers read there on 24 December 2026. */
  records: {
    firm: { number: '153', url: 'https://oam.org.mz/membros/sociedades-de-advogados-inscritas/' },
    card: { number: '1542', url: 'https://oam.org.mz/membros/advogados-inscritos/' },
    council: 'https://oam.org.mz/orgaos/conselho-nacional/',
    training: 'https://oam.org.mz/comissoes/cnaefp/',
    arbitrators: 'https://www.cacm.org.mz/?page_id=130',
    conference:
      'https://www.mdradvogados.com/xms/files/2024/4a_CONFERENCIA_NACIONAL_DA_ADVOCACIA_-MOCAMBICANA_-Progama_Detalhado_-_05.09.2024.pdf',
  },
  /** Records of enquiries are deleted after this many months. The privacy page says so. */
  retentionMonths: 12,
} as const;

export const mapsUrl =
  'https://www.google.com/maps/search/?api=1&query=' +
  encodeURIComponent(`${site.address.street}, ${site.address.district}, ${site.address.city}, Moçambique`);

/** Every message starts by saying that it comes from the site. See ContactLog for the reference added on click. */
export function whatsappUrl(message: string, number: string = site.whatsapp) {
  return `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
}

export function mailUrl(subject: string) {
  return `mailto:${site.email}?subject=${encodeURIComponent(subject)}`;
}
