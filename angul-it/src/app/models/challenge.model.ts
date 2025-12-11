export enum ChallengeType {
  IMAGE_SELECTION = 'IMAGE_SELECTION',
  MATH_PROBLEM = 'MATH_PROBLEM',
  TEXT_INPUT = 'TEXT_INPUT'
}

export interface Challenge {
  id: number;
  type: ChallengeType;
  instruction: string;
  images?: string[];
  correctAnswers: number[] | string;
  mathProblem?: string;
  expectedText?: string;
}

export interface ChallengeResult {
  challengeId: number;
  success: boolean;
  userAnswer: number[] | string;
  timestamp: Date;
}
