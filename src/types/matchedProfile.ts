import type { Match } from "./match";
import type { UserProfile } from "./user";

export interface MatchedProfile {
  match: Match;
  profile: UserProfile;
}