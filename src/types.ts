export interface Inquiry {
  id: string;
  userId: string;
  userName: string;
  userPhone: string;
  region: string;
  location: string;
  buildingType: string;
  width: number;
  length: number;
  height: number;
  hasLadder: string;
  roofAccessible: string;
  inquiryType: string;
  symptoms: string;
  photoUrls: string[];
  visitPreferred: string;
  consent: boolean;
  status: 'submitted' | 'reviewing' | 'completed';
  createdAt: any; // Timestamp or date string
  pinCode?: string; // 4-digit password for non-authenticated viewing
}

export interface CaseBlock {
  id: string;
  type: 'text' | 'image';
  content: string;
  isRepresentative?: boolean;
}

export interface Case {
  id: string;
  title: string;
  region: string;
  buildingType: string;
  workType: string;
  status: string;
  description: string;
  tags: string[];
  imageUrl: string;
  createdAt: any;
  blocks?: CaseBlock[];
  authorId?: string;
  authorName?: string;
}

export interface Article {
  id: string;
  title: string;
  category: string;
  summary: string;
  content: string;
  createdAt: any;
}

export type ActiveTab = 'home' | 'intro' | 'services' | 'cases' | 'gallery' | 'remodeling' | 'inquiry';
