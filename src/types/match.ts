export interface Match {
  id: string;
  users: string[];
  pairKey: string;
  chatId?: string;
  trialId?: string;
  createdAt?: string;
  ideaUnlocked: boolean;
  trialStatus: "not_started" | "active" | "completed";
}