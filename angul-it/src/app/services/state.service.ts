import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { Progress } from '../models/progress.model';
import { ChallengeResult } from '../models/challenge.model';

@Injectable({
  providedIn: 'root'
})
export class StateService {
  private readonly STORAGE_KEY = 'angul-it-progress';
  private progressSubject: BehaviorSubject<Progress | null>;
  public progress$: Observable<Progress | null>;

  constructor() {
    const savedProgress = this.loadFromStorage();
    this.progressSubject = new BehaviorSubject<Progress | null>(savedProgress);
    this.progress$ = this.progressSubject.asObservable();
  }

  initializeProgress(totalStages: number): void {
    const progress: Progress = {
      currentStage: 1,
      totalStages,
      completedStages: [],
      results: [],
      allChallengesCompleted: false,
      sessionId: this.generateSessionId()
    };

    this.updateProgress(progress);
  }

  updateProgress(progress: Progress): void {
    this.progressSubject.next(progress);
    this.saveToStorage(progress);
  }

  getProgress(): Progress | null {
    return this.progressSubject.value;
  }

  addChallengeResult(result: ChallengeResult): void {
    const currentProgress = this.getProgress();
    if (!currentProgress) return;

    currentProgress.results.push(result);

    if (result.success && !currentProgress.completedStages.includes(result.challengeId)) {
      currentProgress.completedStages.push(result.challengeId);
    }

    this.updateProgress(currentProgress);
  }

  moveToNextStage(): void {
    const currentProgress = this.getProgress();
    if (!currentProgress) return;

    currentProgress.currentStage++;

    if (currentProgress.currentStage > currentProgress.totalStages) {
      currentProgress.allChallengesCompleted = true;
    }

    this.updateProgress(currentProgress);
  }

  moveToPreviousStage(): void {
    const currentProgress = this.getProgress();
    if (!currentProgress || currentProgress.currentStage <= 1) return;

    currentProgress.currentStage--;
    this.updateProgress(currentProgress);
  }

  resetProgress(): void {
    localStorage.removeItem(this.STORAGE_KEY);
    this.progressSubject.next(null);
  }

  isAllChallengesCompleted(): boolean {
    const progress = this.getProgress();
    return progress?.allChallengesCompleted || false;
  }

  private saveToStorage(progress: Progress): void {
    try {
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(progress));
    } catch (error) {
      console.error('Error saving progress to localStorage:', error);
    }
  }

  private loadFromStorage(): Progress | null {
    try {
      const saved = localStorage.getItem(this.STORAGE_KEY);
      return saved ? JSON.parse(saved) : null;
    } catch (error) {
      console.error('Error loading progress from localStorage:', error);
      return null;
    }
  }

  private generateSessionId(): string {
    return `session-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  }
}
