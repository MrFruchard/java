import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { StateService } from '../../services/state.service';
import { Progress } from '../../models/progress.model';
import { ChallengeResult } from '../../models/challenge.model';

@Component({
  selector: 'app-result',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './result.component.html',
  styleUrls: ['./result.component.css']
})
export class ResultComponent implements OnInit {
  progress: Progress | null = null;
  successfulChallenges: number = 0;
  totalChallenges: number = 0;
  successRate: number = 0;

  constructor(
    private stateService: StateService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.progress = this.stateService.getProgress();

    if (!this.progress) {
      this.router.navigate(['/']);
      return;
    }

    this.calculateResults();
  }

  calculateResults(): void {
    if (!this.progress) return;

    this.totalChallenges = this.progress.totalStages;
    this.successfulChallenges = this.progress.results.filter(r => r.success).length;
    this.successRate = (this.successfulChallenges / this.totalChallenges) * 100;
  }

  getSuccessfulResults(): ChallengeResult[] {
    return this.progress?.results.filter(r => r.success) || [];
  }

  getFailedResults(): ChallengeResult[] {
    return this.progress?.results.filter(r => !r.success) || [];
  }

  restartChallenge(): void {
    this.stateService.resetProgress();
    this.router.navigate(['/']);
  }

  getPerformanceMessage(): string {
    if (this.successRate === 100) {
      return 'Perfect! You are definitely human! 🎉';
    } else if (this.successRate >= 80) {
      return 'Great job! You passed the verification! ✅';
    } else if (this.successRate >= 60) {
      return 'Not bad, but you might want to try again! 🤔';
    } else {
      return 'Hmm, are you sure you\'re human? 🤖';
    }
  }

  getPerformanceClass(): string {
    if (this.successRate === 100) return 'excellent';
    if (this.successRate >= 80) return 'good';
    if (this.successRate >= 60) return 'average';
    return 'poor';
  }
}
