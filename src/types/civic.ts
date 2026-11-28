export type NavTab = 'capture' | 'wall' | 'map' | 'guide' | 'sos' | 'profile';

export type IssueCategory =
  | 'pothole'
  | 'waterlogging'
  | 'garbage'
  | 'overflowing_dustbin'
  | 'open_manhole'
  | 'streetlight'
  | 'damaged_infrastructure'
  | 'fallen_tree'
  | 'electrical'
  | 'water_leak'
  | 'sewage_leak'
  | 'construction_debris'
  | 'traffic_signal'
  | 'encroachment'
  | 'other';

export type ReportStatus = 'active' | 'overdue' | 'resolved';

export interface CivicComment {
  id: string;
  author: string;
  badge: string;
  text: string;
  createdAt: string;
}

export interface CivicReport {
  id: string;
  referenceId: string;
  authorId?: string;
  authorHandle: string;
  authorBadge: string;
  category: IssueCategory;
  title: string;
  description: string;
  imageUrl: string;
  afterImageUrl?: string;
  lat: number;
  lng: number;
  address: string;
  state?: string;
  district?: string;
  city?: string;
  distanceMeters: number;
  severity: 1 | 2 | 3 | 4 | 5;
  severityLabel: string;
  confidence?: number;
  detectedObject?: string;
  visualEvidence?: string;
  estimatedDimensions: string;
  earlyFixCostInr: string;
  delayRiskCostInr: string;
  department: string;
  slaHours: number;
  createdAt: number;
  status: ReportStatus;
  boostCount: number;
  isBoostedByMe: boolean;
  verificationConfidence?: number;
  verificationSummary?: string;
  verifiedByHandle?: string;
  complaintBodyEn: string;
  complaintBodyHi: string;
  comments: CivicComment[];
}

export interface UserProfile {
  isAuthenticated: boolean;
  name: string;
  handle: string;
  email: string;
  ward: string;
  phone?: string;
  joinedAt: string;
  badge: string;
  civicPoints: number;
  reportsFiled: number;
  boostsGiven: number;
  fixesVerified: number;
  commentsPosted: number;
}
