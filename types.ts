
export enum PageType {
  COVER = 'COVER',
  CONTENT = 'CONTENT'
}

export interface ReportPage {
  id: string;
  type: PageType;
  title: string;
  subtitle?: string;
  content: string;
  mainImage?: string; // Logo Ativo
  secondaryImage?: string; // Gráfico / Print
  brandingLogo?: string; // Custom SVN/Company Logo
  date?: string;
}

export interface ReportState {
  pages: ReportPage[];
}
