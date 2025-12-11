import { Injectable } from '@angular/core';
import { CanActivate, Router } from '@angular/router';
import { StateService } from '../services/state.service';

@Injectable({
  providedIn: 'root'
})
export class ResultGuard implements CanActivate {
  constructor(
    private stateService: StateService,
    private router: Router
  ) {}

  canActivate(): boolean {
    const isCompleted = this.stateService.isAllChallengesCompleted();

    if (!isCompleted) {
      console.warn('Access to results page denied. Please complete all challenges first.');
      this.router.navigate(['/captcha']);
      return false;
    }

    return true;
  }
}
