/**
 * ShramShield AI - Verified Indian Labour Rights Knowledge Base
 * Phase 9.4 Legal Accuracy Review: Aligned with official Indian statutes,
 * November 21, 2025 Labour Code commencement notifications, NALSA eligibility rules,
 * and Central/State sphere jurisdiction distinctions.
 */

export interface LabourLawArticle {
  id: string;
  topic:
    | 'minimum_wages'
    | 'overtime'
    | 'delayed_payment'
    | 'wage_deductions'
    | 'migrant_workers'
    | 'contract_labour'
    | 'grievance_mechanisms';
  actName: string;
  section: string;
  title: string;
  commencementAndStatus: string;
  applicability: string;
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
    section: 'Sections 3, 5, 6, 7, 8 & 9',
    title: 'Statutory Minimum Wage Framework & Equal Remuneration',
    commencementAndStatus:
      'Commenced on November 21, 2025 (replacing the Minimum Wages Act, 1948, Payment of Wages Act, 1936, and Equal Remuneration Act, 1976, subject to applicable Central/State rules and notifications).',
    applicability:
      'Applies to employees covered under the Code where minimum rates of wages are notified by the appropriate Central or State Government for the relevant skill category and geographical zone. Specific statutory rates vary by State, zone, and occupation and must be checked against official Gazette notifications.',
    summary:
      'No employer may pay wages less than the minimum rate of wages fixed by the appropriate Government for the applicable skill category and geographical area. Discrimination on the ground of gender in recruitment or wages for the same work or work of a similar nature is prohibited under Section 3.',
    legalTextSnippet:
      'Section 5: No employer shall pay to any employee wages less than the minimum rate of wages notified by the appropriate Government. Section 6(1): Subject to the provisions of Section 9, the appropriate Government shall fix the minimum rate of wages payable to employees.',
    keyWorkerRights: [
      'Minimum wage rates depend on skill category (unskilled, semi-skilled, skilled, highly skilled) and notified geographical zone.',
      'Section 3 prohibits gender discrimination in wages for the same work or work of a similar nature.',
      'Exact applicable minimum wage rates must be verified against the latest Central or State Government Gazette notification (not assumed or guessed).',
      'Contractual wage calculations in ShramShield AI reflect worker-confirmed agreed terms and do not substitute for an official statutory minimum-wage audit.',
    ],
    jurisdiction: 'Appropriate Government (Central Sphere or Respective State Government)',
    officialUrl: 'https://labour.gov.in/sites/default/files/the_code_on_wages_2019_no._29_of_2019.pdf',
    languageSupport: ['en', 'hi', 'mr'],
    keywords: [
      'minimum wage',
      'kam se kam vetan',
      'nyuntam vetan',
      'kamit kami pagar',
      'rate',
      'basic pay',
      'statutory',
      'section 6',
      'section 5',
      'code on wages',
    ],
  },
  {
    id: 'cow-sec-14-overtime',
    topic: 'overtime',
    actName: 'Code on Wages, 2019 (Act No. 29 of 2019)',
    section: 'Sections 13 & 14',
    title: 'Overtime Wage Rate (Where Applicable Under Notified Rules)',
    commencementAndStatus:
      'Commenced on November 21, 2025, subject to applicable Central/State Rules fixing normal working day hours and spread-over limits under Section 13.',
    applicability:
      'Applies where an employee whose minimum rate of wages has been fixed under the Code works on any day in excess of the number of hours constituting a normal working day fixed by the appropriate Government.',
    summary:
      'Under Section 14, where an employee whose minimum rate of wages has been fixed under the Code works beyond the notified normal working day, the employer shall pay for every excess hour or part of an hour at an overtime rate not less than twice the normal rate of wages, subject to applicable statutory rules.',
    legalTextSnippet:
      'Section 14: Where an employee whose minimum rate of wages has been fixed under this Code works on any day in excess of the number of hours constituting a normal working day, the employer shall pay him for every hour or for part of an hour so worked in excess, at the overtime rate which shall not be less than twice the normal rate of wages.',
    keyWorkerRights: [
      'Statutory overtime entitlement depends on coverage under the Code and the normal working day hours fixed by the appropriate Government rules.',
      'Where Section 14 applies, excess hours beyond a normal working day are payable at not less than twice (2x) the normal rate of wages.',
      'Workers should record regular hours, overtime hours, and agreed overtime terms separately so contractual vs statutory claims remain clear.',
    ],
    jurisdiction: 'Appropriate Government (Central Sphere or Respective State Government)',
    officialUrl: 'https://www.indiacode.nic.in/handle/123456789/13108',
    languageSupport: ['en', 'hi', 'mr'],
    keywords: [
      'overtime',
      'extra hours',
      'double rate',
      'do guna pagar',
      'overtime pay',
      'working hours',
      'section 14',
      'section 13',
      '8 hours',
    ],
  },
  {
    id: 'cow-sec-17-wage-payment-timelines',
    topic: 'delayed_payment',
    actName: 'Code on Wages, 2019 (Act No. 29 of 2019)',
    section: 'Sections 15, 16 & 17',
    title: 'Time Limit for Payment of Wages & Settlement Upon Exit',
    commencementAndStatus:
      'Commenced on November 21, 2025 (replacing the Payment of Wages Act, 1936).',
    applicability:
      'Applies to wage periods fixed by the employer (daily, weekly, fortnightly, or monthly — not exceeding one month under Section 16).',
    summary:
      'Section 17 requires timely disbursement of wages: daily wages at the end of the shift; weekly wages on the last working day of the week before the weekly holiday; fortnightly wages before the end of the second day after the fortnight; and monthly wages before the expiry of the 7th day of the succeeding month. Upon removal, dismissal, retrenchment, or resignation, wages must be paid within two working days.',
    legalTextSnippet:
      'Section 17(1): The employer shall pay or cause to be paid wages to the employees: (i) daily basis, at the end of the shift; (ii) weekly basis, on the last working day of the week; (iii) fortnightly basis, before the end of the second day after the end of the fortnight; (iv) monthly basis, before the expiry of the seventh day of the succeeding month. Section 17(2): Where an employee has been removed, dismissed, retrenched, or has resigned, wages payable shall be paid within two working days.',
    keyWorkerRights: [
      'Wage periods cannot exceed one month under Section 16.',
      'Monthly wages are payable before the expiry of the 7th day of the following month under Section 17(1)(iv).',
      'Upon removal, dismissal, retrenchment, or resignation, earned wages are payable within 2 working days under Section 17(2).',
      'Under Section 15, wages may be paid in current coin, currency notes, cheque, bank credit, or electronic mode.',
    ],
    jurisdiction: 'Appropriate Government (Central Sphere or Respective State Government)',
    officialUrl: 'https://labour.gov.in/sites/default/files/the_code_on_wages_2019_no._29_of_2019.pdf',
    languageSupport: ['en', 'hi', 'mr'],
    keywords: [
      'delayed payment',
      'der se bhugtan',
      'pagar ushira',
      'unpaid wages',
      'payment deadline',
      '7th day',
      'settlement',
      'section 17',
    ],
  },
  {
    id: 'cow-sec-18-permissible-deductions',
    topic: 'wage_deductions',
    actName: 'Code on Wages, 2019 (Act No. 29 of 2019)',
    section: 'Sections 18, 19, 20 & 21',
    title: 'Authorised Deductions & 50% Statutory Ceiling',
    commencementAndStatus:
      'Commenced on November 21, 2025 (replacing deduction provisions under the Payment of Wages Act, 1936).',
    applicability:
      'Applies to deductions from wages of employees covered by the Code on Wages, 2019.',
    summary:
      'Under Section 18, no deductions may be made from wages except those expressly authorised by the Code (such as approved fines with opportunity to show cause under Section 19, absence from duty under Section 20, or damage/loss directly attributable to neglect or default after an opportunity to show cause under Section 21). Total deductions in any wage period cannot exceed 50% of wages under Section 18(4).',
    legalTextSnippet:
      'Section 18(1): There shall be no deductions from the wages of an employee, except those as are authorised by this Code. Section 18(4): The total amount of deductions which may be made under sub-section (2) in any wage period from the wages of an employee shall not exceed fifty per cent of such wages.',
    keyWorkerRights: [
      'Only statutorily listed deductions (Section 18(2)) are permitted.',
      'Fines (Section 19) and damage/loss deductions (Section 21) require giving the employee an opportunity to show cause.',
      'Total deductions in any wage period cannot exceed 50% of wages under Section 18(4).',
      'Whether a specific deduction is lawful depends on the facts, documentation, and applicable rules.',
    ],
    jurisdiction: 'Appropriate Government (Central Sphere or Respective State Government)',
    officialUrl: 'https://www.indiacode.nic.in/handle/123456789/13108',
    languageSupport: ['en', 'hi', 'mr'],
    keywords: [
      'deductions',
      'paisa katna',
      'katoti',
      'pagar kapat',
      'fine',
      'penalty',
      '50 percent limit',
      'section 18',
    ],
  },
  {
    id: 'osh-ch-11-migrant-workers',
    topic: 'migrant_workers',
    actName: 'Occupational Safety, Health and Working Conditions Code, 2020 (Act No. 37 of 2020)',
    section: 'Chapter XI, Part II (Sections 59–65)',
    title: 'Inter-State Migrant Worker Protections, Journey Allowance & Benefit Portability',
    commencementAndStatus:
      'Commenced on November 21, 2025, repealing and replacing the Inter-State Migrant Workmen (Regulation of Employment and Conditions of Service) Act, 1979 (subject to Central/State rules).',
    applicability:
      'Under Section 59, Part II applies to every establishment in which 10 or more inter-State migrant workers are employed or were employed on any day of the preceding 12 months. Qualifying service conditions for journey allowance are prescribed by the appropriate Government.',
    summary:
      'For covered establishments employing 10 or more inter-State migrant workers, employers must ensure suitable working conditions, report fatal accidents or serious bodily injury to authorities in both states and next of kin, and extend establishment-level benefits such as ESI/PF (Section 60). Section 61 provides an annual lump-sum to-and-fro journey allowance (replacing the legacy displacement allowance from the repealed 1979 Act). Section 62 mandates schemes for PDS ration portability and BOCW cess benefit portability.',
    legalTextSnippet:
      'Section 59: This Part shall apply to every establishment in which ten or more inter-State migrant workers are employed. Section 61: The employer shall pay to every inter-State migrant worker employed in his establishment, in a year a lump sum amount of fare for to and fro journey to his native place from the place of his employment, in the manner taking into account the minimum service for entitlement and periodicity as prescribed. Section 62: The appropriate Government shall make schemes to provide option to avail PDS benefits in native or destination State and portability of BOCW cess benefits.',
    keyWorkerRights: [
      'Special inter-State migrant protections under Sections 59–65 apply to establishments employing 10 or more inter-State migrant workers.',
      'Section 61 provides an annual to-and-fro journey fare allowance subject to prescribed minimum service conditions.',
      'Section 62 supports portability of Public Distribution System (PDS / One Nation One Ration Card) and BOCW construction welfare benefits.',
      'Note: The legacy one-time displacement allowance under the repealed 1979 Act was not carried forward into Section 61 of the OSH Code, 2020.',
    ],
    jurisdiction: 'Central & State Governments (based on appropriate Government)',
    officialUrl: 'https://labour.gov.in/sites/default/files/OSH_Gazette.pdf',
    languageSupport: ['en', 'hi', 'mr'],
    keywords: [
      'migrant worker',
      'pravasi mazdoor',
      'sthalantarit kamgar',
      'inter-state',
      'journey allowance',
      'pds portability',
      'section 59',
      'section 61',
      'section 62',
      'osh code',
    ],
  },
  {
    id: 'clra-sec-21-contract-labour',
    topic: 'contract_labour',
    actName: 'Occupational Safety, Health and Working Conditions Code, 2020 (Act No. 37 of 2020)',
    section: 'Chapter XI, Part I — Sections 45 & 55 (formerly CLRA Act, 1970 Sec. 21)',
    title: 'Contractor Wage Payment Responsibility & Principal Employer Liability',
    commencementAndStatus:
      'Commenced on November 21, 2025, repealing and replacing the Contract Labour (Regulation and Abolition) Act, 1970 (subject to applicable rules and transitional provisions).',
    applicability:
      'Under Section 45(1), Part I of Chapter XI applies to establishments and contractors employing 50 or more contract labour on any day of the preceding 12 months (smaller sites may still be governed by Code on Wages, 2019 general wage recovery provisions or state-specific rules).',
    summary:
      'Under Section 55 of the OSH Code, 2020, the contractor is responsible for paying wages to contract labour within the prescribed period via bank transfer or electronic mode (with intimation to the principal employer). If the contractor fails to pay wages or makes short payment, Section 55(3) makes the principal employer liable to pay the unpaid balance and recover it from the contractor.',
    legalTextSnippet:
      'Section 55(1)-(3): The contractor shall be responsible for payment of wages to each contract labour employed by him within the prescribed period via bank transfer or electronic mode. In case the contractor fails to make payment of wages within the prescribed period or makes short payment, then the principal employer shall be liable to make payment of the wages in full or the unpaid balance due to the contract labour employed by the contractor and recover the amount so paid from the contractor.',
    keyWorkerRights: [
      'For establishments meeting the OSH Code Part I threshold (50+ contract labour under Section 45), Section 55(3) holds the principal employer liable if the contractor defaults or underpays.',
      'Contractors under Section 55(2) are required to disburse wages via bank transfer or electronic mode and inform the principal employer.',
      'For smaller establishments below the OSH Code Part I threshold, workers may still pursue wage recovery claims under the Code on Wages, 2019 before the appropriate Labour Authority.',
    ],
    jurisdiction: 'Appropriate Government (Central Sphere or Respective State Labour Authority)',
    officialUrl: 'https://labour.gov.in/sites/default/files/OSH_Gazette.pdf',
    languageSupport: ['en', 'hi', 'mr'],
    keywords: [
      'contractor',
      'thekedar',
      'principal employer',
      'malik',
      'contract labour',
      'theka mazdoor',
      'kandratdar',
      'section 55',
      'section 21',
      'clra',
    ],
  },
  {
    id: 'lsa-sec-12-free-legal-aid',
    topic: 'grievance_mechanisms',
    actName: 'Legal Services Authorities Act, 1987 (Act No. 39 of 1987)',
    section: 'Sections 12(a)–(h) & Section 13',
    title: 'Eligibility for Free Legal Aid Through DLSA / NALSA',
    commencementAndStatus:
      'In force across India through NALSA, State Legal Services Authorities (SLSAs), and District Legal Services Authorities (DLSAs).',
    applicability:
      'Free legal services are available to persons who fall under an eligible statutory category in Section 12 AND satisfy the authority that they have a prima facie case to prosecute or defend under Section 13. Eligibility is NOT automatic for every worker without meeting Section 12 & 13 criteria.',
    summary:
      'Under Section 12 of the Legal Services Authorities Act, 1987, eligible applicants may obtain free legal advice, drafting, and representation through their District Legal Services Authority (DLSA). Under Section 12(f), an "industrial workman" qualifies without an income cap. Other eligible categories include members of SC/ST (12(a)), victims of trafficking/begar (12(b)), women and children (12(c)), persons with disabilities (12(d)), and persons whose annual income is below the prescribed State or Central ceiling (12(h)).',
    legalTextSnippet:
      'Section 12: Every person who has to file or defend a case shall be entitled to legal services under this Act if that person is — (a) a member of a Scheduled Caste or Scheduled Tribe; (b) a victim of trafficking in human beings or begar; (c) a woman or a child; (d) a person with disability; ... (f) an industrial workman; ... (h) in receipt of annual income less than the ceiling prescribed by the State or Central Government. Section 13(1): Persons satisfying Section 12 criteria are entitled to legal services provided the concerned Authority is satisfied that such person has a prima facie case.',
    keyWorkerRights: [
      'Industrial workmen qualify under Section 12(f) irrespective of income ceiling, subject to establishing status and a prima facie case under Section 13.',
      'Informal workers who do not meet the "industrial workman" definition may still qualify under Section 12(a)/(b)/(c)/(d) or under the income limit in Section 12(h) notified by their State Government.',
      'DLSA offices operate in district court complexes across India; general guidance is available via the NALSA Legal Aid Helpline 15100.',
    ],
    jurisdiction: 'National Legal Services Authority (NALSA), SLSAs & District DLSAs',
    officialUrl: 'https://nalsa.gov.in',
    languageSupport: ['en', 'hi', 'mr'],
    keywords: [
      'free legal aid',
      'muft kanooni sahayata',
      'fukatt kaydeshir madat',
      'dlsa',
      'lawyer',
      'vakil',
      'court',
      'nalsa',
      'section 12',
      'section 13',
      '15100',
    ],
  },
  {
    id: 'labour-comm-conciliation',
    topic: 'grievance_mechanisms',
    actName: 'Code on Wages, 2019 (Section 45) & Ministry of Labour SAMADHAN Portal',
    section: 'Section 45 of Code on Wages, 2019 & Central/State Conciliation Machinery',
    title: 'Wage Recovery Claims, Authority Jurisdiction & SAMADHAN Portal Scope',
    commencementAndStatus:
      'Code on Wages, 2019 commenced on November 21, 2025; SAMADHAN portal is operated by the Ministry of Labour & Employment.',
    applicability:
      'Jurisdiction depends on whether the establishment falls in the Central Sphere (railways, mines, oilfields, major ports, air transport, banking/insurance, telecom, CPSUs -> Central Labour Machinery / SAMADHAN) or the State Sphere (most private construction sites, local factories, shops, and commercial establishments -> respective State Labour Department / State Labour Commissioner).',
    summary:
      'Under Section 45 of the Code on Wages, 2019, an employee or registered Trade Union may file a wage claim before the appointed Authority within 3 years from the date the claim arises (delay may be condoned for sufficient cause). After hearing both parties, the Authority may direct payment of the adjudicated amount due along with compensation up to 10 times the claim amount as determined by the Authority.',
    legalTextSnippet:
      'Section 45(1)-(6): The appropriate Government may appoint one or more authorities (not below the rank of a Gazetted Officer) to hear and determine claims arising under this Code. An application may be filed within three years from the date on which claims arise. The authority may direct payment of the claim determined together with compensation which may extend to ten times of the claim determined.',
    keyWorkerRights: [
      'Limitation period for filing a Section 45 wage claim is 3 years from when the claim arises.',
      'Compensation up to 10 times the determined claim is discretionary and awarded only by the statutory Authority after adjudication — not automatic.',
      'Central Sphere disputes can be filed online via SAMADHAN (samadhan.labour.gov.in); State Sphere disputes (such as most local private construction or shop employment) should generally be filed with the respective State Labour Commissioner or State online labour portal.',
      'Workers can contact the e-Shram / Ministry helpline (14434) or their local State Labour Office to confirm the correct filing authority.',
    ],
    jurisdiction: 'Central Sphere (CLC(C) / SAMADHAN) or Respective State Labour Commissioner (State Sphere)',
    officialUrl: 'https://samadhan.labour.gov.in',
    languageSupport: ['en', 'hi', 'mr'],
    keywords: [
      'labour commissioner',
      'complaint',
      'shikayat',
      'takraar',
      'samadhan',
      'claim',
      'compensation',
      '10 times',
      'section 45',
      '14434',
      'central sphere',
      'state sphere',
    ],
  },
];
