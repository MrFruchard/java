import { Injectable } from '@angular/core';
import { Challenge, ChallengeType } from '../models/challenge.model';

@Injectable({
  providedIn: 'root'
})
export class CaptchaService {
  private challenges: Challenge[] = [];

  constructor() {
    this.initializeChallenges();
  }

  private initializeChallenges(): void {
    // Image selection challenges
    this.challenges.push({
      id: 1,
      type: ChallengeType.IMAGE_SELECTION,
      instruction: 'Select all images containing traffic lights',
      images: [
        'traffic-light-1', 'car-1', 'traffic-light-2',
        'building-1', 'traffic-light-3', 'tree-1',
        'street-1', 'traffic-light-4', 'bicycle-1'
      ],
      correctAnswers: [0, 2, 4, 7]
    });

    this.challenges.push({
      id: 2,
      type: ChallengeType.IMAGE_SELECTION,
      instruction: 'Select all images containing bicycles',
      images: [
        'bicycle-1', 'car-2', 'bicycle-2',
        'building-2', 'street-2', 'bicycle-3',
        'tree-2', 'person-1', 'bicycle-4'
      ],
      correctAnswers: [0, 2, 5, 8]
    });

    // Math problem challenge
    this.challenges.push({
      id: 3,
      type: ChallengeType.MATH_PROBLEM,
      instruction: 'Solve the math problem',
      mathProblem: '15 + 27',
      correctAnswers: '42'
    });

    // Text input challenge
    this.challenges.push({
      id: 4,
      type: ChallengeType.TEXT_INPUT,
      instruction: 'Type the text you see below',
      expectedText: 'AngularRocks2024',
      correctAnswers: 'AngularRocks2024'
    });

    // Another image selection
    this.challenges.push({
      id: 5,
      type: ChallengeType.IMAGE_SELECTION,
      instruction: 'Select all images containing cars',
      images: [
        'car-1', 'bicycle-5', 'car-2',
        'building-3', 'car-3', 'tree-3',
        'person-2', 'car-4', 'street-3'
      ],
      correctAnswers: [0, 2, 4, 7]
    });
  }

  getChallenges(): Challenge[] {
    return this.challenges;
  }

  getChallenge(id: number): Challenge | undefined {
    return this.challenges.find(c => c.id === id);
  }

  getTotalChallenges(): number {
    return this.challenges.length;
  }

  validateAnswer(challengeId: number, userAnswer: number[] | string): boolean {
    const challenge = this.getChallenge(challengeId);
    if (!challenge) return false;

    if (challenge.type === ChallengeType.IMAGE_SELECTION) {
      return this.validateImageSelection(
        challenge.correctAnswers as number[],
        userAnswer as number[]
      );
    } else {
      return this.validateTextAnswer(
        challenge.correctAnswers as string,
        userAnswer as string
      );
    }
  }

  private validateImageSelection(correct: number[], userAnswer: number[]): boolean {
    if (correct.length !== userAnswer.length) return false;

    const sortedCorrect = [...correct].sort((a, b) => a - b);
    const sortedUser = [...userAnswer].sort((a, b) => a - b);

    return sortedCorrect.every((val, index) => val === sortedUser[index]);
  }

  private validateTextAnswer(correct: string, userAnswer: string): boolean {
    return correct.trim() === userAnswer.trim();
  }

  shuffleChallenges(): void {
    for (let i = this.challenges.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [this.challenges[i], this.challenges[j]] = [this.challenges[j], this.challenges[i]];
    }

    // Reassign IDs after shuffling
    this.challenges.forEach((challenge, index) => {
      challenge.id = index + 1;
    });
  }
}
