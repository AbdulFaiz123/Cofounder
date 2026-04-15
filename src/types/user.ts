export type UserRole = "founder" | "cofounder" | "both";
export type UserLocale = "EN" | "DE";

export interface UserProfile {
  uid: string;
  name: string;
  email: string;
  department: string;
  role: UserRole;
  locale: UserLocale;
  commitmentHours: number;
  active: boolean;
  createdAt: string;

  skills?: string[];
  lookingFor?: string[];
  ideaCategory?: string;
  shortBio?: string;
}