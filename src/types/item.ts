import type { UserPublic } from './user';

export type ItemStatus = 
  | 'active' 
  | 'in_progress' 
  | 'resolved' 
  | 'expired' 
  | 'closed' 
  | 'deleted';

export type ItemType = 'lost' | 'found';

export type ItemCategory = 
  | 'electronics'
  | 'documents'
  | 'clothing'
  | 'accessories'
  | 'bags'
  | 'keys'
  | 'wallets'
  | 'jewelry'
  | 'books'
  | 'sports'
  | 'toys'
  | 'pets'
  | 'other';

export type ItemPriority = 'low' | 'medium' | 'high' | 'urgent';

export interface Location {
  id: string;
  address: string;
  city: string;
  state: string;
  country: string;
  zipCode: string;
  latitude?: number;
  longitude?: number;
  placeId?: string;
}

export interface ItemImage {
  id: string;
  url: string;
  thumbnailUrl: string;
  order: number;
  width: number;
  height: number;
  mimeType: string;
  fileSize: number;
  createdAt: string;
}

export interface Item {
  id: string;
  title: string;
  description: string;
  type: ItemType;
  category: ItemCategory;
  status: ItemStatus;
  priority: ItemPriority;
  
  location: Location;
  locationDetails?: string;
  
  date: string;
  time?: string;
  
  images: ItemImage[];
  primaryImageId?: string;
  
  tags: string[];
  color?: string;
  brand?: string;
  model?: string;
  serialNumber?: string;
  uniqueFeatures?: string;
  estimatedValue?: number;
  currency?: string;
  
  reward?: number;
  rewardCurrency?: string;
  rewardDescription?: string;
  
  postedById: string;
  postedBy: UserPublic;
  claimedById?: string;
  claimedBy?: UserPublic;
  claimedAt?: string;
  
  resolvedById?: string;
  resolvedBy?: UserPublic;
  resolvedAt?: string;
  resolutionNotes?: string;
  resolutionType?: 'returned' | 'claimed' | 'other';
  
  viewCount: number;
  commentCount: number;
  shareCount: number;
  bookmarkCount: number;
  
  isVerified: boolean;
  isFeatured: boolean;
  isAnonymous: boolean;
  isBookmarked?: boolean;
  
  createdAt: string;
  updatedAt: string;
  expiresAt?: string;
}

export interface ItemCreateRequest {
  title: string;
  description: string;
  type: ItemType;
  category: ItemCategory;
  priority?: ItemPriority;
  
  location: Omit<Location, 'id'>;
  locationDetails?: string;
  
  date: string;
  time?: string;
  
  images?: File[];
  tags?: string[];
  color?: string;
  brand?: string;
  model?: string;
  serialNumber?: string;
  uniqueFeatures?: string;
  estimatedValue?: number;
  currency?: string;
  
  reward?: number;
  rewardCurrency?: string;
  rewardDescription?: string;
  
  isAnonymous?: boolean;
}

export interface ItemUpdateRequest {
  title?: string;
  description?: string;
  category?: ItemCategory;
  priority?: ItemPriority;
  
  location?: Omit<Location, 'id'>;
  locationDetails?: string;
  
  date?: string;
  time?: string;
  
  imagesToAdd?: File[];
  imagesToRemove?: string[];
  tags?: string[];
  color?: string;
  brand?: string;
  model?: string;
  serialNumber?: string;
  uniqueFeatures?: string;
  estimatedValue?: number;
  currency?: string;
  
  reward?: number;
  rewardCurrency?: string;
  rewardDescription?: string;
  
  isAnonymous?: boolean;
}

export interface ItemSearchParams {
  q?: string;
  type?: ItemType;
  category?: ItemCategory;
  status?: ItemStatus;
  priority?: ItemPriority;
  city?: string;
  state?: string;
  country?: string;
  tags?: string[];
  hasReward?: boolean;
  hasImages?: boolean;
  isVerified?: boolean;
  dateFrom?: string;
  dateTo?: string;
  sortBy?: 'createdAt' | 'date' | 'viewCount' | 'priority';
  sortOrder?: 'asc' | 'desc';
  page?: number;
  limit?: number;
}

export interface SimilarItem {
  id: string;
  title: string;
  category: ItemCategory;
  type: ItemType;
  similarityScore: number;
  thumbnailUrl?: string;
  postedBy: UserPublic;
  postedAt: string;
}

export interface MatchItem {
  lostItem: Item;
  foundItem: Item;
  matchScore: number;
  matchReason: string;
  suggestedAt: string;
}
