export type ToolCategory =
  | 'media-image'
  | 'media-video'
  | 'pdf-docs'
  | 'document-utilities'
  | 'spreadsheets'
  | 'dev-tools'
  | 'vector';

export interface ToolItem {
  id: string;
  slug: string;
  name: string;
  shortName: string;
  description: string;
  category: ToolCategory;
  iconName: string;
  isPopular?: boolean;
  isNew?: boolean;
  requiresInternet?: boolean;
  keywords: string[];
  screenName: string;
}

export interface CategoryInfo {
  id: ToolCategory;
  name: string;
  shortName?: string;
  description: string;
  iconName: string;
}
