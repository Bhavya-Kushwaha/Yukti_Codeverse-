import type { IssueCategory } from '@/types/civic';

export interface VerifiedAuthority {
  jurisdiction: string;
  department: string;
  designation: string;
  email: string;
  portalName: string;
  portalUrl: string;
  helpline: string;
  defaultSlaHours: number;
}

export interface RegionInput {
  state?: string;
  district?: string;
  city?: string;
  suburb?: string;
}

const DEFAULT_SLA: Record<IssueCategory, number> = {
  electrical: 12,
  open_manhole: 12,
  fallen_tree: 12,
  waterlogging: 24,
  water_leak: 24,
  sewage_leak: 24,
  garbage: 24,
  overflowing_dustbin: 24,
  traffic_signal: 24,
  pothole: 48,
  streetlight: 48,
  damaged_infrastructure: 48,
  construction_debris: 48,
  encroachment: 72,
  other: 48,
};

const BASE_DEPARTMENTS: Record<IssueCategory, { dept: string; role: string }> = {
  pothole: {
    dept: 'Public Works / Road Engineering Dept',
    role: 'Executive Engineer (Roads & Maintenance)',
  },
  waterlogging: {
    dept: 'Stormwater & Drainage Cell',
    role: 'Chief Engineer (Stormwater Drains & Flood Control)',
  },
  garbage: {
    dept: 'Solid Waste Management (SWM) Wing',
    role: 'Medical Officer of Health / SWM Nodal Officer',
  },
  overflowing_dustbin: {
    dept: 'Solid Waste Management (SWM) Wing',
    role: 'Sanitary Inspector / SWM Nodal Officer',
  },
  open_manhole: {
    dept: 'Sewerage & Drainage Engineering',
    role: 'Executive Engineer (Sewerage Maintenance)',
  },
  streetlight: {
    dept: 'Public Street Lighting Cell',
    role: 'Assistant Engineer (Street Lighting)',
  },
  damaged_infrastructure: {
    dept: 'Public Works / Municipal Engineering',
    role: 'Executive Engineer (Civil Works)',
  },
  fallen_tree: {
    dept: 'Horticulture & Disaster Response Cell',
    role: 'Deputy Director (Horticulture / Emergency)',
  },
  electrical: {
    dept: 'Electricity Distribution & Safety (DISCOM)',
    role: 'Assistant Executive Engineer (Distribution & Safety)',
  },
  water_leak: {
    dept: 'Water Supply & Sewerage Board',
    role: 'Executive Engineer (Water Distribution & Mains)',
  },
  sewage_leak: {
    dept: 'Sewerage & Sanitation Engineering',
    role: 'Executive Engineer (Sewerage & Drains)',
  },
  construction_debris: {
    dept: 'Solid Waste & Enforcement Wing',
    role: 'Zonal Sanitation & C&D Enforcement Officer',
  },
  traffic_signal: {
    dept: 'Traffic Engineering & Police Signal Cell',
    role: 'Inspector / Traffic Signal Maintenance Engineer',
  },
  encroachment: {
    dept: 'Town Planning & Enforcement Wing',
    role: 'Zonal Enforcement Officer (Right-of-Way)',
  },
  other: {
    dept: 'Municipal Ward Grievance Cell',
    role: 'Ward Nodal Officer (Civic Grievances)',
  },
};

export function lookupAuthority(
  region: RegionInput,
  category: IssueCategory
): VerifiedAuthority {
  const haystack = `${region.state ?? ''} ${region.district ?? ''} ${region.city ?? ''} ${region.suburb ?? ''}`.toLowerCase();
  const base = BASE_DEPARTMENTS[category];
  const sla = DEFAULT_SLA[category];
  const jurisdictionParts = [region.city || region.suburb, region.district, region.state].filter(Boolean);
  const jurisdictionLabel =
    jurisdictionParts.length > 0 ? jurisdictionParts.join(', ') : 'India (National CPGRAMS Fallback)';

  if (/madhya pradesh|bhopal|sehore|indore|kothri/.test(haystack)) {
    const isBhopal = /bhopal/.test(haystack);
    const isIndore = /indore/.test(haystack);
    const isElectrical = category === 'electrical';
    return {
      jurisdiction: jurisdictionLabel,
      department: isElectrical ? 'MPMKVVCL (Madhya Kshetra Vidyut Vitaran)' : base.dept,
      designation: base.role,
      email: isElectrical
        ? 'care@mpcz.co.in'
        : isBhopal
        ? 'commissioner@bmconline.gov.in'
        : isIndore
        ? 'commissioner@imcindore.org'
        : 'cmhelpline@mp.gov.in',
      portalName: 'MP CM Helpline 181 & e-NagarPalika',
      portalUrl: 'https://cmhelpline.mp.gov.in',
      helpline: isElectrical ? '1912' : '181',
      defaultSlaHours: sla,
    };
  }

  if (/karnataka|bengaluru|bangalore|indiranagar/.test(haystack)) {
    const isElectrical = category === 'electrical';
    const isWater = category === 'water_leak' || category === 'sewage_leak';
    return {
      jurisdiction: jurisdictionLabel,
      department: isElectrical
        ? 'BESCOM (Bangalore Electricity Supply Co.)'
        : isWater
        ? 'BWSSB (Bangalore Water Supply & Sewerage Board)'
        : `BBMP — ${base.dept}`,
      designation: base.role,
      email: isElectrical
        ? 'helpline@bescom.co.in'
        : isWater
        ? 'callcenter@bwssb.gov.in'
        : 'comm@bbmp.gov.in',
      portalName: 'BBMP Sahaya 2.0 / Janaspandana',
      portalUrl: 'https://bbmp.gov.in',
      helpline: isElectrical ? '1912' : isWater ? '1916' : '1533',
      defaultSlaHours: sla,
    };
  }

  if (/maharashtra|mumbai|pune|thane/.test(haystack)) {
    const isPune = /pune/.test(haystack);
    return {
      jurisdiction: jurisdictionLabel,
      department: isPune ? `PMC — ${base.dept}` : `BMC (MCGM) — ${base.dept}`,
      designation: base.role,
      email: isPune ? 'info@punecorporation.org' : 'mc@mcgm.gov.in',
      portalName: isPune ? 'PMC Care Grievance Portal' : 'BMC Disaster & Civic Portal',
      portalUrl: isPune ? 'https://pmc.gov.in' : 'https://portal.mcgm.gov.in',
      helpline: isPune ? '1800-1030-222' : '1916',
      defaultSlaHours: sla,
    };
  }

  if (/delhi|new delhi|noida|gurgaon|gurugram/.test(haystack)) {
    return {
      jurisdiction: jurisdictionLabel,
      department: `MCD / NDMC — ${base.dept}`,
      designation: base.role,
      email: 'commissioner@mcd.nic.in',
      portalName: 'MCD 311 / Delhi LG Listening Post',
      portalUrl: 'https://mcdonline.nic.in',
      helpline: '155305',
      defaultSlaHours: sla,
    };
  }

  if (/tamil nadu|chennai/.test(haystack)) {
    return {
      jurisdiction: jurisdictionLabel,
      department: `Greater Chennai Corp — ${base.dept}`,
      designation: base.role,
      email: 'commissioner@chennaicorporation.gov.in',
      portalName: 'GCC Namma Chennai Portal',
      portalUrl: 'https://chennaicorporation.gov.in',
      helpline: '1913',
      defaultSlaHours: sla,
    };
  }

  if (/telangana|hyderabad/.test(haystack)) {
    return {
      jurisdiction: jurisdictionLabel,
      department: `GHMC — ${base.dept}`,
      designation: base.role,
      email: 'commissioner@ghmc.gov.in',
      portalName: 'MyGHMC Citizen Grievance',
      portalUrl: 'https://www.ghmc.gov.in',
      helpline: '040-21111111',
      defaultSlaHours: sla,
    };
  }

  return {
    jurisdiction: jurisdictionLabel,
    department: base.dept,
    designation: base.role,
    email: 'cpgrams-darpg@nic.in',
    portalName: 'CPGRAMS (Centralized Public Grievance Redress)',
    portalUrl: 'https://pgportal.gov.in',
    helpline: '1800-11-1555',
    defaultSlaHours: sla,
  };
}
