import type { IssueCategory } from '@/types/civic';

export interface HazardTemplate {
  category: IssueCategory;
  title: string;
  description: string;
  severity: 1 | 2 | 3 | 4 | 5;
  severityLabel: string;
  estimatedDimensions: string;
  earlyFixCostInr: string;
  delayRiskCostInr: string;
  department: string;
  slaHours: number;
  complaintBodyEn: string;
  complaintBodyHi: string;
}

export const HAZARD_TEMPLATES: Record<IssueCategory, HazardTemplate> = {
  pothole: {
    category: 'pothole',
    title: 'Roadway Pothole / Damaged Pavement',
    description:
      'Structural cavity or broken asphalt on the carriageway posing a risk to two-wheelers and vehicles.',
    severity: 4,
    severityLabel: 'High',
    estimatedDimensions: 'Requires manual verification',
    earlyFixCostInr: 'Requires manual verification',
    delayRiskCostInr: 'Requires manual verification',
    department: 'Public Works / Road Engineering Dept',
    slaHours: 48,
    complaintBodyEn:
      'Subject: Urgent repair of roadway pothole / damaged pavement. This surface defect endangers daily commuters and requires timely patching.',
    complaintBodyHi:
      'विषय: सड़क पर गड्ढे / क्षतिग्रस्त फुटपाथ की तत्काल मरम्मत। यह समस्या यात्रियों के लिए गंभीर खतरा है और समय पर पैचिंग की आवश्यकता है।',
  },
  waterlogging: {
    category: 'waterlogging',
    title: 'Street Waterlogging / Flooding',
    description:
      'Standing rainwater accumulation submerging the road surface or footpath due to blocked drainage.',
    severity: 4,
    severityLabel: 'High',
    estimatedDimensions: 'Requires manual verification',
    earlyFixCostInr: 'Requires manual verification',
    delayRiskCostInr: 'Requires manual verification',
    department: 'Stormwater & Drainage Cell',
    slaHours: 24,
    complaintBodyEn:
      'Subject: URGENT — Street waterlogging and blocked stormwater drain. Immediate desilting and water clearance required.',
    complaintBodyHi:
      'विषय: तत्काल कार्रवाई — सड़क पर जलभराव और बंद स्टॉर्मवॉटर नाला। तत्काल नाला सफाई और जल निकासी आवश्यक है।',
  },
  garbage: {
    category: 'garbage',
    title: 'Garbage Accumulation / Illegal Dumping',
    description:
      'Uncollected solid waste dumped in public areas creating sanitation and vector-borne health risks.',
    severity: 3,
    severityLabel: 'Moderate',
    estimatedDimensions: 'Requires manual verification',
    earlyFixCostInr: 'Requires manual verification',
    delayRiskCostInr: 'Requires manual verification',
    department: 'Solid Waste Management (SWM)',
    slaHours: 24,
    complaintBodyEn:
      'Subject: Immediate clearance of uncollected garbage / illegal dumping. Accumulated waste is creating a public health hazard.',
    complaintBodyHi:
      'विषय: खुले में जमा कचरे / अवैध डंपिंग की तत्काल सफाई। जमा कचरा जन स्वास्थ्य के लिए खतरा है।',
  },
  overflowing_dustbin: {
    category: 'overflowing_dustbin',
    title: 'Overflowing Municipal Dustbin',
    description:
      'Public waste receptacle overflowing onto the surrounding street or footpath.',
    severity: 3,
    severityLabel: 'Moderate',
    estimatedDimensions: 'Requires manual verification',
    earlyFixCostInr: 'Requires manual verification',
    delayRiskCostInr: 'Requires manual verification',
    department: 'Solid Waste Management (SWM)',
    slaHours: 24,
    complaintBodyEn:
      'Subject: Emptying and sanitization of overflowing municipal dustbin.',
    complaintBodyHi:
      'विषय: ओवरफ्लो हो रहे नगर निगम कूड़ेदान की तत्काल सफाई के संबंध में।',
  },
  open_manhole: {
    category: 'open_manhole',
    title: 'Open / Uncovered Manhole Hazard',
    description:
      'Missing or displaced manhole cover leaving an open vertical shaft in a pedestrian or traffic zone.',
    severity: 5,
    severityLabel: 'Critical',
    estimatedDimensions: 'Requires manual verification',
    earlyFixCostInr: 'Requires manual verification',
    delayRiskCostInr: 'Requires manual verification',
    department: 'Sewerage & Drainage Engineering',
    slaHours: 12,
    complaintBodyEn:
      'Subject: CRITICAL — Open / uncovered manhole posing fatal fall risk. Immediate barricading and cover replacement required.',
    complaintBodyHi:
      'विषय: अति आवश्यक — खुले मैनहोल से जानलेवा खतरा। तत्काल बैरिकेडिंग और ढक्कन लगाने की आवश्यकता है।',
  },
  streetlight: {
    category: 'streetlight',
    title: 'Broken / Non-Functional Streetlight',
    description:
      'Damaged or unlit public streetlight pole creating visibility and safety risks after dark.',
    severity: 3,
    severityLabel: 'Moderate',
    estimatedDimensions: 'Requires manual verification',
    earlyFixCostInr: 'Requires manual verification',
    delayRiskCostInr: 'Requires manual verification',
    department: 'Street Lighting & Electrical Cell',
    slaHours: 48,
    complaintBodyEn:
      'Subject: Repair of broken / non-functional public streetlight fixture.',
    complaintBodyHi:
      'विषय: खराब / टूटी स्ट्रीटलाइट की मरम्मत के संबंध में।',
  },
  damaged_infrastructure: {
    category: 'damaged_infrastructure',
    title: 'Damaged Public Infrastructure',
    description:
      'Broken public railing, collapsed footpath slab, or damaged civic structure requiring repair.',
    severity: 3,
    severityLabel: 'Moderate',
    estimatedDimensions: 'Requires manual verification',
    earlyFixCostInr: 'Requires manual verification',
    delayRiskCostInr: 'Requires manual verification',
    department: 'Public Works / Municipal Engineering',
    slaHours: 48,
    complaintBodyEn:
      'Subject: Repair of damaged public infrastructure.',
    complaintBodyHi:
      'विषय: क्षतिग्रस्त सार्वजनिक बुनियादी ढांचे की मरम्मत के संबंध में।',
  },
  fallen_tree: {
    category: 'fallen_tree',
    title: 'Fallen Tree / Blocking Branch',
    description:
      'Uprooted tree or large fallen branch obstructing roadway, footpath, or utility lines.',
    severity: 4,
    severityLabel: 'High',
    estimatedDimensions: 'Requires manual verification',
    earlyFixCostInr: 'Requires manual verification',
    delayRiskCostInr: 'Requires manual verification',
    department: 'Horticulture & Disaster Response Cell',
    slaHours: 12,
    complaintBodyEn:
      'Subject: URGENT — Clearance of fallen tree obstructing public road/footpath.',
    complaintBodyHi:
      'विषय: तत्काल कार्रवाई — सड़क/फुटपाथ पर गिरे पेड़ को हटाने के संबंध में।',
  },
  electrical: {
    category: 'electrical',
    title: 'Exposed Electrical Wires / Open Feeder Box',
    description:
      'Uninsulated wiring, hanging live cables, or an open electrical junction box posing electrocution risk.',
    severity: 5,
    severityLabel: 'Critical',
    estimatedDimensions: 'Requires manual verification',
    earlyFixCostInr: 'Requires manual verification',
    delayRiskCostInr: 'Requires manual verification',
    department: 'DISCOM Electrical Safety & Distribution',
    slaHours: 12,
    complaintBodyEn:
      'Subject: CRITICAL — Exposed electrical wiring / open feeder box. Immediate isolation and repair required.',
    complaintBodyHi:
      'विषय: अति आवश्यक — खुले बिजली के तार / असुरक्षित फीडर बॉक्स की तत्काल मरम्मत।',
  },
  water_leak: {
    category: 'water_leak',
    title: 'Potable Water Pipeline Leakage',
    description:
      'Pressurized clean-water leakage from a municipal main or valve chamber.',
    severity: 4,
    severityLabel: 'High',
    estimatedDimensions: 'Requires manual verification',
    earlyFixCostInr: 'Requires manual verification',
    delayRiskCostInr: 'Requires manual verification',
    department: 'Water Supply & Sewerage Board',
    slaHours: 24,
    complaintBodyEn:
      'Subject: Urgent repair of leaking municipal water pipeline.',
    complaintBodyHi:
      'विषय: नगर निगम पानी की पाइपलाइन के रिसाव की तत्काल मरम्मत।',
  },
  sewage_leak: {
    category: 'sewage_leak',
    title: 'Sewage Leakage / Overflowing Drain',
    description:
      'Raw sewage overflow onto public roads or footpaths creating severe hygiene hazards.',
    severity: 4,
    severityLabel: 'High',
    estimatedDimensions: 'Requires manual verification',
    earlyFixCostInr: 'Requires manual verification',
    delayRiskCostInr: 'Requires manual verification',
    department: 'Sewerage & Sanitation Engineering',
    slaHours: 24,
    complaintBodyEn:
      'Subject: URGENT — Sewage leakage and drain overflow requiring immediate remediation.',
    complaintBodyHi:
      'विषय: तत्काल कार्रवाई — सीवेज रिसाव और ओवरफ्लो की सफाई व मरम्मत।',
  },
  construction_debris: {
    category: 'construction_debris',
    title: 'Dumped Construction & Demolition Debris',
    description:
      'Illegal C&D rubble piles obstructing the carriageway, drain, or pedestrian walkway.',
    severity: 3,
    severityLabel: 'Moderate',
    estimatedDimensions: 'Requires manual verification',
    earlyFixCostInr: 'Requires manual verification',
    delayRiskCostInr: 'Requires manual verification',
    department: 'Solid Waste & Enforcement Wing',
    slaHours: 48,
    complaintBodyEn:
      'Subject: Removal of dumped construction and demolition debris.',
    complaintBodyHi:
      'विषय: सड़क/फुटपाथ पर डाले गए निर्माण मलबे को हटाने के संबंध में।',
  },
  traffic_signal: {
    category: 'traffic_signal',
    title: 'Damaged / Malfunctioning Traffic Signal',
    description:
      'Broken, tilted, or non-operational traffic signal creating intersection collision risks.',
    severity: 4,
    severityLabel: 'High',
    estimatedDimensions: 'Requires manual verification',
    earlyFixCostInr: 'Requires manual verification',
    delayRiskCostInr: 'Requires manual verification',
    department: 'Traffic Engineering & Police Signal Cell',
    slaHours: 24,
    complaintBodyEn:
      'Subject: URGENT — Repair of damaged or malfunctioning traffic signal.',
    complaintBodyHi:
      'विषय: तत्काल कार्रवाई — खराब / क्षतिग्रस्त ट्रैफिक सिग्नल की मरम्मत।',
  },
  encroachment: {
    category: 'encroachment',
    title: 'Footpath Obstruction / Encroachment',
    description:
      'Unauthorized structure or obstruction blocking the pedestrian right-of-way.',
    severity: 3,
    severityLabel: 'Moderate',
    estimatedDimensions: 'Requires manual verification',
    earlyFixCostInr: 'Requires manual verification',
    delayRiskCostInr: 'Requires manual verification',
    department: 'Town Planning & Enforcement Wing',
    slaHours: 72,
    complaintBodyEn:
      'Subject: Removal of footpath obstruction / unauthorized encroachment.',
    complaintBodyHi:
      'विषय: फुटपाथ अवरोध / अतिक्रमण हटाने के संबंध में।',
  },
  other: {
    category: 'other',
    title: 'Civic Infrastructure Hazard',
    description:
      'Public infrastructure issue requiring municipal inspection and verification.',
    severity: 3,
    severityLabel: 'Moderate',
    estimatedDimensions: 'Requires manual verification',
    earlyFixCostInr: 'Requires manual verification',
    delayRiskCostInr: 'Requires manual verification',
    department: 'Municipal Ward Grievance Cell',
    slaHours: 48,
    complaintBodyEn:
      'Subject: Civic infrastructure hazard requiring inspection and remediation.',
    complaintBodyHi:
      'विषय: सार्वजनिक बुनियादी ढांचे की समस्या के निरीक्षण और मरम्मत के संबंध में।',
  },
};
