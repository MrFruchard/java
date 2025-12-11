import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { StateService } from '../../services/state.service';
import { CaptchaService } from '../../services/captcha.service';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.css']
})
export class HomeComponent implements OnInit {
  hasExistingProgress = false;

  constructor(
    private router: Router,
    private stateService: StateService,
    private captchaService: CaptchaService
  ) {}

  ngOnInit(): void {
    const progress = this.stateService.getProgress();
    this.hasExistingProgress = progress !== null && !progress.allChallengesCompleted;
  }

  startNewChallenge(): void {
    // Reset any existing progress
    this.stateService.resetProgress();

    // Optionally shuffle challenges for variety
    this.captchaService.shuffleChallenges();

    // Initialize new progress
    const totalChallenges = this.captchaService.getTotalChallenges();
    this.stateService.initializeProgress(totalChallenges);

    // Navigate to captcha
    this.router.navigate(['/captcha']);
  }

  continueChallenge(): void {
    this.router.navigate(['/captcha']);
  }
}
