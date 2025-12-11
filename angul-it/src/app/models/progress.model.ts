import { ChallengeResult } from './challenge.model';

export interface Progress {
  currentStage: number;
  totalStages: number;
  completedStages: number[];
  results: ChallengeResult[];
  allChallengesCompleted: boolean;
  sessionId: string;
}
