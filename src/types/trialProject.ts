
export type TrialStatus = "active" | "completed";
export type TrialOutcome = "pending" | "success" | "failed";

export interface TrialProject {
  id: string;
  matchId: string;
  users: string[];
  title: string;
  goal: string;
  description: string;
  startDate: string;
  endDate: string;
  status: TrialStatus;
  outcome: TrialOutcome;
  eligibleForGarage33: boolean;
  createdAt?: unknown;
}