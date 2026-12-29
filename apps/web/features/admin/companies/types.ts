// Mirrors apps/api/prisma/schema.prisma's Company model.
export interface Company {
  id: string;
  name: string;
  industry: string | null;
  description: string | null;
  website: string | null;
  logoUrl: string | null;
  hrContactName: string | null;
  hrContactEmail: string | null;
  hrContactPhone: string | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CompanyFormInput {
  name: string;
  industry?: string;
  description?: string;
  website?: string;
  hrContactName?: string;
  hrContactEmail?: string;
  hrContactPhone?: string;
}
