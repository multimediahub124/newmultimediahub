
import { Release, ReleaseStatus, RoyaltyEntry, User, UserRole, AnalyticsData, AdminPermission, PayoutStatus, PayoutRequest, SystemLog } from './types';

export const PLATFORMS = [
  'Facebook', 'Instagram Reels', 
  'YouTube Music', 'YouTube Content ID',
  'Spotify', 'Apple Music', 'Amazon Music', 'JioSaavn', 'Gaana', 'Deezer', 'Tidal', 'TikTok',
  'Other'
];

export const ANALYTICS_PLATFORMS = [
  'Spotify', 'YouTube - Sound', 'YouTube - Art Track', 'YouTube Music', 'Meta', 'Other'
];

export const PLATFORM_CONFIG: Record<string, { color: string, dataKey: string }> = {
  'Spotify': { color: '#00A3AD', dataKey: 'spotify' },
  'YouTube - Sound': { color: '#F97316', dataKey: 'ytSound' },
  'YouTube - Art Track': { color: '#FFD700', dataKey: 'ytArtTrack' },
  'YouTube Music': { color: '#990000', dataKey: 'ytMusic' },
  'Meta': { color: '#0668E1', dataKey: 'meta' },
  'Other': { color: '#8B5CF6', dataKey: 'other' },
  'Total': { color: '#6366f1', dataKey: 'total' },
};

export const GENRES = [
  'Pop', 'Hip Hop', 'Rock', 'Electronic', 'R&B', 'Country', 'Jazz', 'Classical', 'Latin', 'Metal', 'Lo-Fi'
];

// --- Platform Rates for Royalty Engine Simulation ---
export const PLATFORM_RATES: Record<string, number> = {
  'Spotify': 0.0035, // USD per stream
  'Apple Music': 0.0065,
  'YouTube Music': 0.002,
  'Amazon Music': 0.004,
  'TikTok': 0.0005, // per video use
  'Other': 0.001
};

export const MOCK_USER: User = {
  id: 'u1',
  name: 'Alex Rivera',
  email: 'alex@example.com',
  role: UserRole.ARTIST,
  avatarUrl: 'https://picsum.photos/100/100',
  balance: 1450.50,
  labelName: 'Rivera Records'
};

export const MOCK_ADMIN_USER: User = {
  id: 'a1',
  name: 'System Admin',
  email: 'admin@multimediahub.com',
  role: UserRole.ADMIN,
  adminRole: AdminPermission.SUPER_ADMIN,
  avatarUrl: 'https://picsum.photos/100/100?grayscale',
  balance: 0
};

export const MOCK_LABEL_USER: User = {
  id: 'u2',
  name: 'Global Sounds',
  email: 'contact@globalsounds.com',
  role: UserRole.LABEL,
  avatarUrl: 'https://picsum.photos/100/100?random=99',
  balance: 28450.75,
  labelName: 'Global Sounds Ltd.'
};

export const MOCK_RELEASES: Release[] = [
  {
    id: 'r1',
    title: 'Neon Nights',
    artistName: 'Alex Rivera',
    artistNames: ['Alex Rivera'],
    type: 'Single',
    genre: 'Electronic',
    subGenre: 'Techno',
    coverArtUrl: 'https://picsum.photos/400/400?random=1',
    releaseDate: '2023-11-15',
    status: ReleaseStatus.LIVE,
    upc: '123456789012',
    tracks: [
      { id: 't1', title: 'Neon Nights', isExplicit: false, isInstrumental: false, contributors: [{name: 'Alex Rivera', role: 'Primary', share: 100}] }
    ],
    platforms: ['Spotify', 'Apple Music'],
    copyrightYear: '2023',
    copyrightHolder: 'Rivera Records',
    created_at: '2023-11-01',
    totalStreams: 850000
  },
  {
    id: 'r2',
    title: 'Midnight Drive',
    artistName: 'Alex Rivera',
    artistNames: ['Alex Rivera'],
    type: 'EP',
    genre: 'Lo-Fi',
    subGenre: 'Chillhop',
    coverArtUrl: 'https://picsum.photos/400/400?random=2',
    releaseDate: '2024-01-20',
    status: ReleaseStatus.APPROVED,
    upc: '987654321098',
    tracks: [
      { id: 't2', title: 'Intro', isExplicit: false, isInstrumental: true, contributors: [{name: 'Alex Rivera', role: 'Primary', share: 100}] },
      { id: 't3', title: 'Cruising', isExplicit: false, isInstrumental: false, contributors: [{name: 'Alex Rivera', role: 'Primary', share: 100}] }
    ],
    platforms: PLATFORMS,
    copyrightYear: '2024',
    copyrightHolder: 'Rivera Records',
    created_at: '2024-01-05',
    totalStreams: 420000
  },
  {
    id: 'r3',
    title: 'Summer Vibes',
    artistName: 'Alex Rivera',
    artistNames: ['Alex Rivera'],
    type: 'Single',
    genre: 'Pop',
    subGenre: 'Dance Pop',
    coverArtUrl: 'https://picsum.photos/400/400?random=3',
    releaseDate: '2024-06-01',
    status: ReleaseStatus.PENDING,
    upc: '',
    tracks: [
      { id: 't4', title: 'Summer Vibes', isExplicit: false, isInstrumental: false, contributors: [{name: 'Alex Rivera', role: 'Primary', share: 100}] }
    ],
    platforms: PLATFORMS,
    copyrightYear: '2024',
    copyrightHolder: 'Rivera Records',
    created_at: '2024-05-20',
    totalStreams: 12000
  },
  {
    id: 'r4',
    title: 'Desert Storm',
    artistName: 'Sahara Beats',
    artistNames: ['Sahara Beats'],
    type: 'Single',
    genre: 'Electronic',
    subGenre: 'House',
    coverArtUrl: 'https://picsum.photos/400/400?random=4',
    releaseDate: '2024-07-15',
    status: ReleaseStatus.PENDING,
    upc: '',
    tracks: [
      { id: 't5', title: 'Sandstorm', isExplicit: false, isInstrumental: true, contributors: [{name: 'Sahara Beats', role: 'Primary', share: 100}] }
    ],
    platforms: ['Spotify', 'YouTube Music'],
    copyrightYear: '2024',
    copyrightHolder: 'Sahara Records',
    created_at: '2024-06-10',
    totalStreams: 0
  },
  {
    id: 'r5',
    title: 'Acoustic Soul',
    artistName: 'Maya Green',
    artistNames: ['Maya Green'],
    type: 'EP',
    genre: 'R&B',
    subGenre: 'Soul',
    coverArtUrl: 'https://picsum.photos/400/400?random=5',
    releaseDate: '2024-08-01',
    status: ReleaseStatus.PENDING,
    upc: '',
    tracks: [
      { id: 't6', title: 'Heart Strings', isExplicit: false, isInstrumental: false, contributors: [{name: 'Maya Green', role: 'Primary', share: 100}] },
      { id: 't7', title: 'Late Night Thoughts', isExplicit: true, isInstrumental: false, contributors: [{name: 'Maya Green', role: 'Primary', share: 100}] }
    ],
    platforms: PLATFORMS,
    copyrightYear: '2024',
    copyrightHolder: 'Independent',
    created_at: '2024-06-15',
    totalStreams: 0
  },
  {
    id: 'r6',
    title: 'Velocity',
    artistName: 'Circuit Bend',
    artistNames: ['Circuit Bend'],
    type: 'Album',
    genre: 'Rock',
    subGenre: 'Alternative',
    coverArtUrl: 'https://picsum.photos/400/400?random=6',
    releaseDate: '2024-09-12',
    status: ReleaseStatus.PENDING,
    upc: '',
    tracks: [
      { id: 't8', title: 'Ignition', isExplicit: false, isInstrumental: true, contributors: [{name: 'Circuit Bend', role: 'Primary', share: 100}] },
      { id: 't9', title: 'Overdrive', isExplicit: false, isInstrumental: false, contributors: [{name: 'Circuit Bend', role: 'Primary', share: 100}] },
      { id: 't10', title: 'Breakthrough', isExplicit: false, isInstrumental: false, contributors: [{name: 'Circuit Bend', role: 'Primary', share: 100}] }
    ],
    platforms: PLATFORMS,
    copyrightYear: '2024',
    copyrightHolder: 'Velocity Records',
    created_at: '2024-06-20',
    totalStreams: 0
  }
];

export const MOCK_PAYOUTS: PayoutRequest[] = [
  { id: 'py1', userId: 'u1', userName: 'Alex Rivera', amount: 1250.00, currency: 'USD', status: PayoutStatus.REQUESTED, requestedAt: '2024-02-28', method: 'Bank Transfer' },
  { id: 'py2', userId: 'u2', userName: 'Sarah Jenkins', amount: 450.20, currency: 'USD', status: PayoutStatus.PROCESSING, requestedAt: '2024-02-27', method: 'PayPal' },
  { id: 'py3', userId: 'u3', userName: 'LoFi Beats Collective', amount: 3200.50, currency: 'USD', status: PayoutStatus.PAID, requestedAt: '2024-02-20', method: 'Stripe', transactionId: 'tx_998877' }
];


export const MOCK_LOGS: SystemLog[] = [
  { id: 'l1', action: 'Approved Release', admin: 'System Admin', timestamp: '2024-02-28 10:30:00', details: 'Approved release r2 (Midnight Drive)' },
  { id: 'l2', action: 'Payout Processed', admin: 'Finance Bot', timestamp: '2024-02-20 14:15:00', details: 'Processed payout py3 via Batch #442' },
];

export const MOCK_ANALYTICS: AnalyticsData = {
  totalStreams: 1254300,
  totalRevenue: 4520.85,
  monthlyStreams: [
    { name: 'Jan', value: 45000 },
    { name: 'Feb', value: 52000 },
    { name: 'Mar', value: 48000 },
    { name: 'Apr', value: 61000 },
    { name: 'May', value: 85000 },
    { name: 'Jun', value: 120000 },
    { name: 'Jul', value: 145000 },
    { name: 'Aug', value: 138000 },
    { name: 'Sep', value: 160000 },
    { name: 'Oct', value: 175000 },
    { name: 'Nov', value: 190000 },
    { name: 'Dec', value: 210000 },
  ],
  monthlyRevenue: {
    '2024': [
        { name: 'Jan', value: 420 }, { name: 'Feb', value: 340 }, { name: 'Mar', value: 530 }, { name: 'Apr', value: 480 },
        { name: 'May', value: 650 }, { name: 'Jun', value: 720 }, { name: 'Jul', value: 890 }, { name: 'Aug', value: 860 },
        { name: 'Sep', value: 930 }, { name: 'Oct', value: 1080 }, { name: 'Nov', value: 1220 }, { name: 'Dec', value: 1400 }
    ],
    '2023': [
        { name: 'Jan', value: 120 }, { name: 'Feb', value: 140 }, { name: 'Mar', value: 130 }, { name: 'Apr', value: 180 },
        { name: 'May', value: 250 }, { name: 'Jun', value: 400 }, { name: 'Jul', value: 480 }, { name: 'Aug', value: 460 },
        { name: 'Sep', value: 530 }, { name: 'Oct', value: 580 }, { name: 'Nov', value: 620 }, { name: 'Dec', value: 700 }
    ],
    '2022': [
        { name: 'Jan', value: 40 }, { name: 'Feb', value: 60 }, { name: 'Mar', value: 50 }, { name: 'Apr', value: 90 },
        { name: 'May', value: 110 }, { name: 'Jun', value: 220 }, { name: 'Jul', value: 280 }, { name: 'Aug', value: 260 },
        { name: 'Sep', value: 330 }, { name: 'Oct', value: 380 }, { name: 'Nov', value: 420 }, { name: 'Dec', value: 500 }
    ]
  },
  platformSplit: [
    { name: 'Spotify', value: 60 },
    { name: 'Apple Music', value: 25 },
    { name: 'YouTube', value: 10 },
    { name: 'Others', value: 5 },
  ]
};

export const MOCK_ROYALTIES: RoyaltyEntry[] = [
  { id: 'ry1', month: 'October 2023', platform: 'Spotify', streams: 12000, grossRevenue: 50.00, netRevenue: 45.20, country: 'US', trackId: 't1', status: 'Paid' },
  { id: 'ry2', month: 'October 2023', platform: 'Apple Music', streams: 5000, grossRevenue: 40.00, netRevenue: 38.50, country: 'US', trackId: 't1', status: 'Paid' },
  { id: 'ry3', month: 'October 2023', platform: 'Facebook', streams: 8000, grossRevenue: 12.00, netRevenue: 10.80, country: 'IN', trackId: 't1', status: 'Paid' },
  { id: 'ry4', month: 'October 2023', platform: 'Instagram Reels', streams: 15000, grossRevenue: 25.00, netRevenue: 22.50, country: 'IN', trackId: 't1', status: 'Paid' },
  { id: 'ry5', month: 'October 2023', platform: 'YouTube Content ID', streams: 25000, grossRevenue: 60.00, netRevenue: 54.00, country: 'US', trackId: 't1', status: 'Paid' },
];
