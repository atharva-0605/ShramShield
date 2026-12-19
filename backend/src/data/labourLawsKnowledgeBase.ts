/**
 * ShramShield AI - Verified Indian Labour Rights Knowledge Base
 * Stage 6: Compact, Authentic Legal Provisions from Government Gazette & Statutes
 */

export interface LabourLawArticle {
  id: string;
  topic: 'minimum_wages' | 'overtime' | 'delayed_payment' | 'wage_deductions' | 'migrant_workers' | 'contract_labour' | 'grievance_mechanisms';
  actName: string;
  section: string;
  title: string;
  summary: string;
  legalTextSnippet: string;
  keyWorkerRights: string[];
  jurisdiction: string;
  officialUrl: string;
  languageSupport: ('en' | 'hi' | 'mr')[];
  keywords: string[];
}

export const LABOUR_LAWS_KNOWLEDGE_BASE: LabourLawArticle[] = [
  {
    id: 'cow-sec-6-minimum-wage',
    topic: 'minimum_wages',
    actName: 'Code on Wages, 2019 (Act No. 29 of 2019)',
    section: 'Sections 6, 7, 8 & 9',
    title: 'Statutory Minimum Wage Entitlement & Non-Discrimination',
    summary:
      'No employer shall pay to any employee wages less than the minimum rate of wages notified by the appropriate Government for the relevant skill category and geographical area. Paying below statutory minimum wages is an illegal offence.',
    legalTextSnippet:
      'Section 6(1): Subject to the provisions of this Code, the appropriate Government shall fix the minimum rate of wages payable to employees. Section 9: The employer shall pay to every employee wages not less than the minimum rate of wages fixed by the appropriate Government.',
    keyWorkerRights: [
      'Every informal, daily-wage, or contract worker is legally entitled to statutory minimum wages.',
      'Wages must account for skill level (unskilled, semi-skilled, skilled, highly-skilled) and geographical zone.',
      'No discrimination in wage rates between male, female, or transgender workers for same work or work of similar nature.',
      'Any contract or agreement signing away the right to minimum wages is legally null and void.',
    ],
    jurisdiction: 'Central & State Governments',
    officialUrl: 'https://labour.gov.in/sites/default/files/the_code_on_wages_2019_no._29_of_2019.pdf',
    languageSupport: ['en', 'hi', 'mr'],
    keywords: ['minimum wage', 'kam se kam vetan', 'nyuntam vetan', 'kamit kami pagar', 'rate', 'basic pay', 'statutory', 'section 6', 'code on wages'],
  },
  {
    id: 'cow-sec-14-overtime',
    topic: 'overtime',
    actName: 'Code on Wages, 2019 (Act No. 29 of 2019)',
    section: 'Section 14',
    title: 'Overtime Wages at Double (2x) the Normal Rate',
    summary:
      'Where an employee works on any day in excess of the number of hours constituting a normal working day (standard 8 hours), the employer shall pay for every hour or part of an hour so worked in excess at the overtime rate which shall not be less than twice the normal rate of wages.',
    legalTextSnippet:
      'Section 14: Where an employee whose minimum rate of wages has been fixed under this Code works on any day in excess of the number of hours constituting a normal working day, the employer shall pay him for every hour or for part of an hour so worked in excess at the overtime rate which shall not be less than twice the normal rate of wages.',
    keyWorkerRights: [
      'Normal working day is standard 8 hours (maximum 9 hours with spread-over).',
      'Any work beyond normal daily hours must be paid at double (2x) your regular hourly rate.',
      'Overtime must be calculated separately from piece-rate or basic daily wages.',
      'Employers cannot force unrecorded overtime shifts or withhold overtime wage vouchers.',
    ],
    jurisdiction: 'Central & State Governments',
    officialUrl: 'https://www.indiacode.nic.in/handle/123456789/13108',
    languageSupport: ['en', 'hi', 'mr'],
    keywords: ['overtime', 'extra hours', 'double rate', 'do guna pagar', 'overtime pay', 'working hours', 'section 14', '8 hours'],
  },
  {
    id: 'cow-sec-17-wage-payment-timelines',
    topic: 'delayed_payment',
    actName: 'Code on Wages, 2019 (Act No. 29 of 2019)',
    section: 'Section 17',
    title: 'Timely Payment of Wages & Unpaid Wage Recovery',
    summary:
      'Wages must be disbursed within strictly defined statutory windows: daily wages at end of shift; weekly wages on last day of week; monthly wages before expiry of the 7th or 10th day of the succeeding month. Full final settlement must occur within 2 working days upon removal or resignation.',
    legalTextSnippet:
      'Section 17(1): The employer shall pay wages: (a) daily, at end of shift; (b) weekly, on last working day; (c) fortnightly, before end of second day after fortnight; (d) monthly, before expiry of seventh day after wage period. Section 17(2): Where an employee is removed or resigns, wages shall be paid within two working days.',
    keyWorkerRights: [
      'Employers cannot indefinitely withhold wages or delay payments beyond statutory deadlines.',
      'Monthly wage earners must receive their salary by the 7th of the following month (or 10th in establishments with 1000+ workers).',
      'When leaving a job or being discharged, full wages must be paid within 2 working days.',
      'Wages must be paid in current coin, currency notes, by cheque, or directly credited to worker bank accounts.',
    ],
    jurisdiction: 'Central & State Governments',
    officialUrl: 'https://labour.gov.in/sites/default/files/the_code_on_wages_2019_no._29_of_2019.pdf',
    languageSupport: ['en', 'hi', 'mr'],
    keywords: ['delayed payment', 'der se bhugtan', 'pagar ushira', 'unpaid wages', 'payment deadline', '7th day', 'settlement', 'section 17'],
  },
  {
    id: 'cow-sec-18-permissible-deductions',
    topic: 'wage_deductions',
    actName: 'Code on Wages, 2019 (Act No. 29 of 2019)',
    section: 'Sections 18, 19, 20 & 21',
    title: 'Prohibition of Arbitrary Deductions & 50% Statutory Ceiling',
    summary:
      'Employers are strictly prohibited from making unauthorized deductions from wages. Only specific statutory deductions (fines with prior show-cause, absence from duty, damage to employer property directly attributable to worker neglect following inquiry) are permitted. Total deductions cannot exceed 50% of total wages.',
    legalTextSnippet:
      'Section 18(1): Notwithstanding anything contained in any other law for the time being in force, there shall be no deductions from the wages of an employee, except those as are authorised by this Code. Section 18(4): The total amount of deductions which may be made under sub-section (2) in any wage period from the wages of an employee shall not exceed fifty per cent of such wages.',
    keyWorkerRights: [
      'No arbitrary cuts for alleged poor workmanship without formal written notice and inquiry.',
      'Fines cannot be imposed without giving the worker an opportunity to explain.',
      'Total deductions in any pay period cannot legally exceed 50% of the worker’s gross earnings.',
      'Employer must maintain a register of fines and deductions open to inspection by labour authorities.',
    ],
    jurisdiction: 'Central & State Governments',
    officialUrl: 'https://www.indiacode.nic.in/handle/123456789/13108',
    languageSupport: ['en', 'hi', 'mr'],
    keywords: ['deductions', 'paisa katna', 'katoti', 'pagar kapat', 'fine', 'penalty', '50 percent limit', 'section 18'],
  },
  {
    id: 'osh-ch-11-migrant-workers',
    topic: 'migrant_workers',
    actName: 'OSH Code, 2020 / Inter-State Migrant Workmen Act, 1979',
    section: 'Sections 59-65 of OSH Code, 2020',
    title: 'Inter-State Migrant Worker Protections & Journey Allowance',
    summary:
      'Inter-state migrant workers employed outside their home state are entitled to wage parity, mandatory passbooks in their local language, annual journey allowance, toll-free helpline assistance, and portability of public distribution (PDS) and welfare benefits.',
    legalTextSnippet:
      'Section 61: An inter-state migrant worker shall be paid a lump-sum displacement allowance and a journey allowance of a sum not less than the fare from the place of residence to the place of work. Section 62: The wage rates for inter-state migrant workers shall in no case be less than the minimum wage fixed under the Code on Wages, 2019.',
    keyWorkerRights: [
      'Migrant workers must receive the same wage rate as local workers performing the same work.',
      'Entitled to journey allowance (to and from home state) paid by contractor/employer once a year.',
      'Contractor must issue an employment passbook/card in worker’s mother tongue with photo, wage rates, and work dates.',
      'Access to state social security and ration portability via One Nation One Ration Card and e-Shram registration.',
    ],
    jurisdiction: 'Central & State Governments',
    officialUrl: 'https://labour.gov.in/sites/default/files/OSH_Gazette.pdf',
    languageSupport: ['en', 'hi', 'mr'],
    keywords: ['migrant worker', 'pravasi mazdoor', 'sthalantarit kamgar', 'inter-state', 'journey allowance', 'displacement allowance', 'passbook', 'other state'],
  },
  {
    id: 'clra-sec-21-contract-labour',
    topic: 'contract_labour',
    actName: 'Contract Labour (Regulation and Abolition) Act, 1970 / OSH Code, 2020',
    section: 'Section 21 of CLRA Act & Section 55 of OSH Code',
    title: 'Principal Employer Liability for Unpaid Wages of Contractors',
    summary:
      'If a labour contractor or middleman fails to pay wages to workers within the statutory period, or makes illegal deductions, the principal employer (the factory owner, builder, or establishment operator) is legally bound to disburse the full wages directly to the workers.',
    legalTextSnippet:
      'Section 21(4) of CLRA Act: In case the contractor fails to make payment of wages within the prescribed period or makes short payment, then the principal employer shall be liable to make payment of wages in full or the unpaid balance due, as the case may be, to the contract labour employed by the contractor.',
    keyWorkerRights: [
      'If your contractor runs away, disappears, or refuses to pay, you can legally demand payment from the main company/builder.',
      'The principal employer cannot disown liability for contract workers working on their premises or project site.',
      'The principal employer must nominate a representative to be present at the time of wage disbursement.',
    ],
    jurisdiction: 'Central Government & State Labour Commissioners',
    officialUrl: 'https://clc.gov.in/clc/acts-rules/contract-labour-regulation-abolition-act-1970',
    languageSupport: ['en', 'hi', 'mr'],
    keywords: ['contractor', 'thekedar', 'principal employer', 'malik', 'contract labour', 'theka mazdoor', 'kandratdar', 'section 21', 'clra'],
  },
  {
    id: 'lsa-sec-12-free-legal-aid',
    topic: 'grievance_mechanisms',
    actName: 'Legal Services Authorities Act, 1987 (Act No. 39 of 1987)',
    section: 'Section 12(h) & Section 13',
    title: '100% Free Legal Aid for Informal & Industrial Workers (DLSA)',
    summary:
      'Under Indian law, every industrial workman and informal worker is entitled to free legal assistance, free court representation by designated legal aid advocates, and exemption from court fees through the District Legal Services Authority (DLSA) and High Court Legal Services Committee.',
    legalTextSnippet:
      'Section 12: Every person who has to file or defend a case shall be entitled to legal services under this Act if that person is: (h) an industrial workman; or in receipt of annual income less than the notified ceiling. Legal services include court representation, drafting petitions, and free counsel.',
    keyWorkerRights: [
      'Free government lawyer provided for wage recovery cases, labour court disputes, and police complaints.',
      'No advocate fees or court stamp duty required when filing claims through DLSA.',
      'DLSA offices are located in every district court complex across India.',
      'Workers can approach DLSA directly or call the National Legal Aid Helpline 15100.',
    ],
    jurisdiction: 'National Legal Services Authority (NALSA) & State DLSAs',
    officialUrl: 'https://nalsa.gov.in',
    languageSupport: ['en', 'hi', 'mr'],
    keywords: ['free legal aid', 'muft kanooni sahayata', 'fukatt kaydeshir madat', 'dlsa', 'lawyer', 'vakil', 'court', 'nalsa', 'section 12', '15100'],
  },
  {
    id: 'labour-comm-conciliation',
    topic: 'grievance_mechanisms',
    actName: 'Code on Wages, 2019 / Industrial Disputes Act, 1947',
    section: 'Section 45 of Code on Wages, 2019',
    title: 'Filing Claims with Labour Commissioner & SAMADHAN Portal',
    summary:
      'Workers can file claims for unpaid wages, minimum wage shortfalls, or illegal deductions before the Labour Authority / Assistant Labour Commissioner within 3 years. The authority has judicial powers to award wages plus compensation up to 10 times the unpaid amount.',
    legalTextSnippet:
      'Section 45: An employee or any registered Trade Union may apply to the authority appointed under sub-section (1) for recovery of minimum wages, overtime, or unlawful deductions. The Authority may direct payment of the amount due together with compensation up to ten times the amount.',
    keyWorkerRights: [
      'Workers can file a formal claim application within 3 years of the wage dispute.',
      'Authority can order the employer to pay the unpaid wages PLUS compensation up to 10x the amount.',
      'Disputes can also be filed online via the Ministry of Labour’s SAMADHAN portal (samadhan.labour.gov.in).',
      'e-Shram registered workers can also call the Ministry Helpline at 14434.',
    ],
    jurisdiction: 'State Labour Commissioner / Ministry of Labour & Employment',
    officialUrl: 'https://samadhan.labour.gov.in',
    languageSupport: ['en', 'hi', 'mr'],
    keywords: ['labour commissioner', 'complaint', 'shikayat', 'takraar', 'samadhan', 'claim', 'compensation', '10 times', 'section 45', '14434'],
  },
];
