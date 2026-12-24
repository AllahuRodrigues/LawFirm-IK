import type { AreaKey, Locale } from '@/lib/routes';

interface Law {
  name: Record<Locale, string>;
  cite: Record<Locale, string>;
}

/**
 * Main statutes by area. Only citations confirmed in December 2026 are here;
 * the source of each one, and those left out, are in FACTS.md. The land law and
 * the codes of procedure are being revised, so check this list before each release.
 */
export const laws: Record<AreaKey, Law[]> = {
  commercial: [
    { name: { pt: 'Código Comercial', en: 'Commercial Code' }, cite: { pt: 'Decreto-Lei n.º 1/2022, de 25 de Maio', en: 'Decree-Law 1/2022 of 25 May' } },
    { name: { pt: 'Lei de Investimento Privado', en: 'Private Investment Law' }, cite: { pt: 'Lei n.º 8/2023, de 9 de Junho', en: 'Law 8/2023 of 9 June' } },
    { name: { pt: 'Regime da insolvência e da recuperação de empresários comerciais', en: 'Insolvency and business recovery regime' }, cite: { pt: 'Decreto-Lei n.º 1/2013, de 4 de Julho', en: 'Decree-Law 1/2013 of 4 July' } },
  ],
  banking: [
    { name: { pt: 'Lei das instituições de crédito e sociedades financeiras', en: 'Credit institutions and financial companies law' }, cite: { pt: 'Lei n.º 20/2020, de 31 de Dezembro', en: 'Law 20/2020 of 31 December' } },
    { name: { pt: 'Lei Cambial', en: 'Foreign Exchange Law' }, cite: { pt: 'Lei n.º 28/2022, de 29 de Dezembro', en: 'Law 28/2022 of 29 December' } },
    { name: { pt: 'Prevenção do branqueamento de capitais e do financiamento do terrorismo', en: 'Anti-money laundering and counter-terrorist financing' }, cite: { pt: 'Lei n.º 14/2023, de 28 de Agosto, alterada pela Lei n.º 3/2024', en: 'Law 14/2023 of 28 August, amended by Law 3/2024' } },
  ],
  arbitration: [
    { name: { pt: 'Lei de Arbitragem, Conciliação e Mediação', en: 'Arbitration, Conciliation and Mediation Law' }, cite: { pt: 'Lei n.º 11/99, de 8 de Julho', en: 'Law 11/99 of 8 July' } },
    { name: { pt: 'Convenção de Nova Iorque sobre sentenças arbitrais estrangeiras', en: 'New York Convention on foreign arbitral awards' }, cite: { pt: 'Em vigor em Moçambique desde 9 de Setembro de 1998, com reserva', en: 'In force in Mozambique since 9 September 1998, with a reservation' } },
  ],
  employment: [
    { name: { pt: 'Lei do Trabalho', en: 'Labour Law' }, cite: { pt: 'Lei n.º 13/2023, de 25 de Agosto', en: 'Law 13/2023 of 25 August' } },
    { name: { pt: 'Contratação de cidadãos estrangeiros', en: 'Employment of foreign nationals' }, cite: { pt: 'Decreto n.º 88/2024, de 17 de Dezembro', en: 'Decree 88/2024 of 17 December' } },
    { name: { pt: 'Lei da Protecção Social', en: 'Social Protection Law' }, cite: { pt: 'Lei n.º 4/2007, de 7 de Fevereiro', en: 'Law 4/2007 of 7 February' } },
  ],
  civil: [
    { name: { pt: 'Código Civil', en: 'Civil Code' }, cite: { pt: 'Decreto-Lei n.º 47 344, de 25 de Novembro de 1966, com alterações', en: 'Decree-Law 47 344 of 25 November 1966, as amended' } },
    { name: { pt: 'Lei da Família', en: 'Family Law' }, cite: { pt: 'Lei n.º 22/2019, de 11 de Dezembro', en: 'Law 22/2019 of 11 December' } },
    { name: { pt: 'Lei das Sucessões', en: 'Succession Law' }, cite: { pt: 'Lei n.º 23/2019, de 23 de Dezembro', en: 'Law 23/2019 of 23 December' } },
  ],
  property: [
    { name: { pt: 'Lei de Terras', en: 'Land Law' }, cite: { pt: 'Lei n.º 19/97, de 1 de Outubro. Há uma proposta de nova lei', en: 'Law 19/97 of 1 October. A bill for a new law exists' } },
    { name: { pt: 'Código do Registo Predial', en: 'Land Registry Code' }, cite: { pt: 'Decreto-Lei n.º 2/2018, de 23 de Agosto', en: 'Decree-Law 2/2018 of 23 August' } },
    { name: { pt: 'Regime do condomínio', en: 'Condominium regime' }, cite: { pt: 'Decreto n.º 17/2013, de 26 de Abril', en: 'Decree 17/2013 of 26 April' } },
  ],
  criminal: [
    { name: { pt: 'Código Penal', en: 'Penal Code' }, cite: { pt: 'Lei n.º 24/2019, de 24 de Dezembro, alterada pela Lei n.º 17/2020', en: 'Law 24/2019 of 24 December, amended by Law 17/2020' } },
    { name: { pt: 'Código de Processo Penal', en: 'Code of Criminal Procedure' }, cite: { pt: 'Lei n.º 25/2019, de 26 de Dezembro, alterada pela Lei n.º 18/2020', en: 'Law 25/2019 of 26 December, amended by Law 18/2020' } },
    { name: { pt: 'Lei dos Crimes Cibernéticos', en: 'Cybercrime Law' }, cite: { pt: 'Lei n.º 14/2026, de 1 de Julho', en: 'Law 14/2026 of 1 July' } },
  ],
  administrative: [
    { name: { pt: 'Processo administrativo contencioso', en: 'Administrative court procedure' }, cite: { pt: 'Lei n.º 7/2014, de 28 de Fevereiro', en: 'Law 7/2014 of 28 February' } },
    { name: { pt: 'Regulamento de contratação pública', en: 'Public procurement regulations' }, cite: { pt: 'Decreto n.º 79/2022, de 30 de Dezembro', en: 'Decree 79/2022 of 30 December' } },
  ],
};
