import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Challenge, ChallengeType, ChallengeResult } from '../../models/challenge.model';
import { CaptchaService } from '../../services/captcha.service';
import { StateService } from '../../services/state.service';
import { Progress } from '../../models/progress.model';

@Component({
  selector: 'app-captcha',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './captcha.component.html',
  styleUrls: ['./captcha.component.css']
})
export class CaptchaComponent implements OnInit {
  currentChallenge: Challenge | undefined;
  selectedImages: number[] = [];
  textAnswer: string = '';
  currentProgress: Progress | null = null;

  showError = false;
  errorMessage = '';
  showSuccess = false;

  ChallengeType = ChallengeType;

  constructor(
    private captchaService: CaptchaService,
    private stateService: StateService,
    private router: Router
  ) {}

  ngOnInit(): void {
    // Check if there's existing progress
    this.currentProgress = this.stateService.getProgress();

    if (!this.currentProgress) {
      // No progress, redirect to home
      this.router.navigate(['/']);
      return;
    }

    // Load current challenge
    this.loadCurrentChallenge();

    // Subscribe to progress changes
    this.stateService.progress$.subscribe(progress => {
      this.currentProgress = progress;
    });
  }

  loadCurrentChallenge(): void {
    if (!this.currentProgress) return;

    this.currentChallenge = this.captchaService.getChallenge(this.currentProgress.currentStage);
    this.resetAnswers();
    this.showError = false;
    this.showSuccess = false;
  }

  toggleImageSelection(index: number): void {
    const idx = this.selectedImages.indexOf(index);
    if (idx > -1) {
      this.selectedImages.splice(idx, 1);
    } else {
      this.selectedImages.push(index);
    }
  }

  isImageSelected(index: number): boolean {
    return this.selectedImages.includes(index);
  }

  submitAnswer(): void {
    if (!this.currentChallenge || !this.currentProgress) return;

    const userAnswer = this.currentChallenge.type === ChallengeType.IMAGE_SELECTION
      ? this.selectedImages
      : this.textAnswer;

    const isValid = this.captchaService.validateAnswer(
      this.currentChallenge.id,
      userAnswer
    );

    const result: ChallengeResult = {
      challengeId: this.currentChallenge.id,
      success: isValid,
      userAnswer,
      timestamp: new Date()
    };

    this.stateService.addChallengeResult(result);

    if (isValid) {
      this.showSuccess = true;
      this.showError = false;

      setTimeout(() => {
        this.moveToNextStage();
      }, 1500);
    } else {
      this.showError = true;
      this.errorMessage = 'Incorrect answer. Please try again.';
      this.showSuccess = false;
    }
  }

  moveToNextStage(): void {
    if (!this.currentProgress) return;

    if (this.currentProgress.currentStage >= this.currentProgress.totalStages) {
      // All challenges completed, navigate to results
      this.stateService.moveToNextStage();
      this.router.navigate(['/result']);
    } else {
      // Move to next challenge
      this.stateService.moveToNextStage();
      this.loadCurrentChallenge();
    }
  }

  moveToPreviousStage(): void {
    this.stateService.moveToPreviousStage();
    this.loadCurrentChallenge();
  }

  canGoBack(): boolean {
    return this.currentProgress ? this.currentProgress.currentStage > 1 : false;
  }

  resetAnswers(): void {
    this.selectedImages = [];
    this.textAnswer = '';
  }

  getProgressPercentage(): number {
    if (!this.currentProgress) return 0;
    return (this.currentProgress.currentStage / this.currentProgress.totalStages) * 100;
  }
}
