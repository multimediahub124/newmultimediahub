export enum UserApprovalStatus {
  PENDING = 'PENDING',
  APPROVED = 'APPROVED',
  REJECTED = 'REJECTED'
}

export enum UserRole {
  ARTIST = 'ARTIST',
  LABEL = 'LABEL',
  ADMIN = 'ADMIN'
}

export enum AdminPermission {
  SUPER_ADMIN = 'SUPER_ADMIN',
  FINANCE = 'FINANCE',
  SUPPORT = 'SUPPORT',
  CONTENT = 'CONTENT'
}

export enum ReleaseStatus {
  DRAFT = 'Draft',
  PENDING = 'Pending Approval',
  APPROVED = 'Approved',
  DELIVERED = 'Delivered',
  LIVE = 'Live',
  REJECTED = 'Rejected',
  TAKEDOWN = 'Takedown Issued',
  TAKEN_DOWN = 'Taken Down',
}

export enum PayoutStatus {
  REQUESTED = 'Requested',
  PROCESSING = 'Processing',
  PAID = 'Paid',
  REJECTED = 'Rejected',
  FROZEN = 'Frozen'
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  adminRole?: AdminPermission;
  avatarUrl?: string;
  balance: number;
  labelName?: string;
  isApproved?: boolean;
  approvalStatus: UserApprovalStatus;
  isBanned?: boolean;
  planId?: string;
  plan?: Plan;
  artistName?: string;
  genre?: string;
  youtubeUrl?: string;
  spotifyUrl?: string;
  instagramUrl?: string;
  website?: string;
  adminProfile?: string; // For the 'admins' table
  rejectionReason?: string;
  createdAt?: string;
}

export interface Track {
  id: string;
  title: string;
  version?: string;
  isExplicit: boolean;
  isInstrumental: boolean;
  contributors: Contributor[];
  isrc?: string;
  audioFile?: File | null;
  audioFileName?: string;
  audio_url?: string;
}

export interface Contributor {
  name: string;
  role: string;
  share: number; // Percentage 0-100
}

export interface Release {
  id: string;
  title: string;
  artistName: string;
  artistNames: string[];
  type: 'Single' | 'EP' | 'Album';
  coverArtUrl?: string;
  coverArtFile?: File | null;
  releaseDate: string;
  genre: string;
  subGenre: string;
  upc?: string;
  ean?: string;
  isrc?: string;
  cLine?: string;
  pLine?: string;
  writtenBy?: string;
  composedBy?: string;
  producedBy?: string;
  mixedAndMasteredBy?: string;
  status: ReleaseStatus;
  tracks: Track[];
  platforms: string[];
  copyrightYear: string;
  copyrightHolder: string;
  created_at: string;
  totalStreams?: number;
  deliveredMeta?: boolean;
  deliveredYoutube?: boolean;
  deliveredStreaming?: boolean;
  takedownReason?: string;
  rejectionReason?: string;
  approved_at?: string;
  taken_down_at?: string;
  artist_details?: any[];
  paymentDetails?: {
    transactionId: string;
    phoneNumber: string;
    amount: number;
    method: string;
  };
}

export interface RoyaltyEntry {
  id: string;
  month: string;
  platform: string;
  streams: number;
  grossRevenue: number;
  netRevenue: number;
  country: string;
  trackId: string;
  status: 'Estimated' | 'Confirmed' | 'Paid';
}

export interface PayoutRequest {
  id: string;
  userId: string;
  userName: string;
  amount: number;
  currency: string;
  status: PayoutStatus;
  requestedAt: string;
  method: 'Bank Transfer' | 'PayPal' | 'Stripe';
  transactionId?: string;
}


export interface AnalyticsData {
  totalStreams: number;
  totalRevenue: number;
  monthlyStreams: { name: string; value: number }[];
  monthlyRevenue: Record<string, { name: string; value: number }[]>;
  platformSplit: { name: string; value: number }[];
}

export interface SystemLog {
  id: string;
  action: string;
  admin: string;
  timestamp: string;
  details: string;
}

export enum PlanType {
  ARTIST = 'ARTIST',
  LABEL = 'LABEL',
  BOTH = 'BOTH',
}

export enum BillingCycle {
  MONTHLY = 'MONTHLY',
  YEARLY = 'YEARLY',
  LIFETIME = 'LIFETIME',
}

export enum WithdrawalFrequency {
  ANYTIME = 'ANYTIME',
  MONTHLY = 'MONTHLY',
  QUARTERLY = 'QUARTERLY',
}

export interface Plan {
  id: string;
  name: string;
  description: string;
  type: PlanType;
  billingCycle: BillingCycle;
  price: number;
  currency: string;
  isPopular?: boolean;
  // Upload Control
  maxReleasesPerMonth: number | null; // null for unlimited
  maxTotalReleases: number | null;
  maxTracksPerRelease: number;
  extraReleaseFee: number;
  scheduledRelease: boolean;
  // Revenue Control
  artistRevenueShare: number;
  platformCommission: number;
  labelShare?: number;
  withdrawalThreshold: number;
  withdrawalFrequency: WithdrawalFrequency;
  // Analytics Access
  basicAnalytics: boolean;
  advancedAnalytics: boolean;
  countryBreakdown: boolean;
  platformBreakdown: boolean;
  realtimeEstimate: boolean;
  downloadCsv: boolean;
  revenueForecast: boolean;
  // Label-Specific
  maxArtists?: number;
  teamMembers?: number;
  // Feature Toggles
  distributeSpotify: boolean;
  distributeAppleMusic: boolean;
  distributeYoutube: boolean;
  distributeInstagram: boolean;
  distributeTiktok: boolean;
  contentId: boolean;
  copyrightProtection: boolean;
  prioritySupport: boolean;
  customBranding: boolean;
  apiAccess: boolean;
  webhookAccess: boolean;
  // Meta
  isActive: boolean;
  isDefault: boolean;
  createdAt: string;
}

export interface SubscriptionRecord {
  id: string;
  userId: string;
  userName: string;
  planId: string;
  planName: string;
  amount: number;
  status: 'Active' | 'Expired' | 'Cancelled' | 'Pending';
  paymentMethod: 'Paytm' | 'Manual' | 'Bank Transfer';
  mobileNumber?: string;
  startDate: string;
  expiryDate: string;
  transactionId?: string;
  couponCode?: string;
}

export interface Coupon {
  code: string;
  discountPercentage: number;
  discountAmount: number;
  maxUses: number | null;
  currentUses: number;
  expiresAt: string | null;
  isActive: boolean;
  createdAt: string;
}
