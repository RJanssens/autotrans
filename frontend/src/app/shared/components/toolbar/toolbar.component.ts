import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-toolbar',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    MatToolbarModule,
    MatButtonModule,
    MatIconModule,
    MatMenuModule
  ],
  template: `
    <mat-toolbar color="primary">
      <span>AutoTrans</span>
      <span class="spacer"></span>

      <button mat-button routerLink="/translate">
        <mat-icon>translate</mat-icon>
        Translate
      </button>

      <button mat-button routerLink="/file-translate">
        <mat-icon>upload_file</mat-icon>
        File Translation
      </button>

      <button mat-button routerLink="/api-keys">
        <mat-icon>vpn_key</mat-icon>
        API Keys
      </button>

      <button mat-button routerLink="/admin" *ngIf="isAdmin()">
        <mat-icon>admin_panel_settings</mat-icon>
        Admin
      </button>

      <button mat-icon-button [matMenuTriggerFor]="userMenu">
        <mat-icon>account_circle</mat-icon>
      </button>

      <mat-menu #userMenu="matMenu">
        <div mat-menu-item disabled>{{ getUserName() }}</div>
        <button mat-menu-item (click)="logout()">
          <mat-icon>logout</mat-icon>
          Logout
        </button>
      </mat-menu>
    </mat-toolbar>
  `,
  styles: [`
    .spacer {
      flex: 1 1 auto;
    }
  `]
})
export class ToolbarComponent {
  constructor(public authService: AuthService) {}

  getUserName(): string {
    const profile = this.authService.getUserProfile();
    return profile?.preferred_username || 'User';
  }

  isAdmin(): boolean {
    return this.authService.hasRole('admin');
  }

  logout() {
    this.authService.logout();
  }
}
