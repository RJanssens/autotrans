import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatDialogModule, MatDialog } from '@angular/material/dialog';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { AdminService, UserProfile, UsageStatistics } from '../../core/services/admin.service';

@Component({
  selector: 'app-update-limit-dialog',
  standalone: true,
  imports: [CommonModule, FormsModule, MatDialogModule, MatFormFieldModule, MatInputModule, MatButtonModule],
  template: `
    <h2 mat-dialog-title>Update Translation Limit</h2>
    <mat-dialog-content>
      <p>User: {{ data.username }}</p>
      <p>Current Limit: {{ data.currentLimit | number }} characters</p>

      <mat-form-field appearance="outline" class="full-width">
        <mat-label>New Limit</mat-label>
        <input matInput type="number" [(ngModel)]="newLimit" required>
        <mat-hint>Characters</mat-hint>
      </mat-form-field>
    </mat-dialog-content>
    <mat-dialog-actions>
      <button mat-button mat-dialog-close>Cancel</button>
      <button mat-raised-button color="primary" [mat-dialog-close]="newLimit" [disabled]="!newLimit || newLimit < 0">
        Update
      </button>
    </mat-dialog-actions>
  `,
  styles: [`
    .full-width {
      width: 100%;
      margin: 10px 0;
    }
  `]
})
export class UpdateLimitDialogComponent {
  data: any;
  newLimit: number = 0;

  constructor() {}
}

@Component({
  selector: 'app-admin',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatCardModule,
    MatTableModule,
    MatButtonModule,
    MatIconModule,
    MatFormFieldModule,
    MatInputModule,
    MatDialogModule,
    MatProgressBarModule
  ],
  template: `
    <div class="container">
      <h1>Administration Dashboard</h1>

      <div class="cards-row">
        <mat-card class="stat-card">
          <mat-card-header>
            <mat-card-title>Total Users</mat-card-title>
          </mat-card-header>
          <mat-card-content>
            <div class="stat-value">{{ users.length }}</div>
          </mat-card-content>
        </mat-card>

        <mat-card class="stat-card">
          <mat-card-header>
            <mat-card-title>Total Translations</mat-card-title>
          </mat-card-header>
          <mat-card-content>
            <div class="stat-value">{{ getTotalTranslations() | number }}</div>
          </mat-card-content>
        </mat-card>

        <mat-card class="stat-card">
          <mat-card-header>
            <mat-card-title>Total Characters</mat-card-title>
          </mat-card-header>
          <mat-card-content>
            <div class="stat-value">{{ getTotalCharacters() | number }}</div>
          </mat-card-content>
        </mat-card>
      </div>

      <mat-card>
        <mat-card-header>
          <mat-card-title>User Management</mat-card-title>
          <mat-card-subtitle>View and manage user limits</mat-card-subtitle>
        </mat-card-header>

        <mat-card-content>
          <table mat-table [dataSource]="users" class="mat-elevation-z2">
            <ng-container matColumnDef="username">
              <th mat-header-cell *matHeaderCellDef>Username</th>
              <td mat-cell *matCellDef="let user">{{ user.username }}</td>
            </ng-container>

            <ng-container matColumnDef="email">
              <th mat-header-cell *matHeaderCellDef>Email</th>
              <td mat-cell *matCellDef="let user">{{ user.email }}</td>
            </ng-container>

            <ng-container matColumnDef="usage">
              <th mat-header-cell *matHeaderCellDef>Usage</th>
              <td mat-cell *matCellDef="let user">
                <div class="usage-info">
                  <span>{{ user.charactersUsed | number }} / {{ user.translationLimit | number }}</span>
                  <mat-progress-bar
                    mode="determinate"
                    [value]="getUsagePercentage(user)">
                  </mat-progress-bar>
                  <span class="percentage">{{ getUsagePercentage(user) | number:'1.0-1' }}%</span>
                </div>
              </td>
            </ng-container>

            <ng-container matColumnDef="limit">
              <th mat-header-cell *matHeaderCellDef>Limit</th>
              <td mat-cell *matCellDef="let user">{{ user.translationLimit | number }}</td>
            </ng-container>

            <ng-container matColumnDef="actions">
              <th mat-header-cell *matHeaderCellDef>Actions</th>
              <td mat-cell *matCellDef="let user">
                <button mat-icon-button (click)="openUpdateLimitDialog(user)">
                  <mat-icon>edit</mat-icon>
                </button>
                <button mat-icon-button (click)="viewUserStats(user.id)">
                  <mat-icon>bar_chart</mat-icon>
                </button>
              </td>
            </ng-container>

            <tr mat-header-row *matHeaderRowDef="displayedColumns"></tr>
            <tr mat-row *matRowDef="let row; columns: displayedColumns;"></tr>
          </table>
        </mat-card-content>
      </mat-card>

      <mat-card *ngIf="selectedUserStats">
        <mat-card-header>
          <mat-card-title>Usage Statistics - {{ selectedUserStats.username }}</mat-card-title>
        </mat-card-header>

        <mat-card-content>
          <div class="stats-grid">
            <div class="stat-item">
              <div class="stat-label">Total Translations</div>
              <div class="stat-value-small">{{ selectedUserStats.totalTranslations | number }}</div>
            </div>

            <div class="stat-item">
              <div class="stat-label">Total Characters</div>
              <div class="stat-value-small">{{ selectedUserStats.totalCharacters | number }}</div>
            </div>

            <div class="stat-item">
              <div class="stat-label">Characters Used</div>
              <div class="stat-value-small">{{ selectedUserStats.charactersUsed | number }}</div>
            </div>

            <div class="stat-item">
              <div class="stat-label">Translation Limit</div>
              <div class="stat-value-small">{{ selectedUserStats.translationLimit | number }}</div>
            </div>
          </div>

          <div class="translation-types" *ngIf="selectedUserStats.translationsByType">
            <h3>Translations by Type</h3>
            <div *ngFor="let type of getTranslationTypes()">
              {{ type }}: {{ selectedUserStats.translationsByType[type] | number }}
            </div>
          </div>
        </mat-card-content>
      </mat-card>
    </div>
  `,
  styles: [`
    .container {
      padding: 20px;
      max-width: 1400px;
      margin: 0 auto;
    }

    .cards-row {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
      gap: 20px;
      margin-bottom: 20px;
    }

    .stat-card {
      text-align: center;
    }

    .stat-value {
      font-size: 48px;
      font-weight: bold;
      color: #3f51b5;
      margin: 20px 0;
    }

    .stat-value-small {
      font-size: 24px;
      font-weight: bold;
      color: #3f51b5;
    }

    table {
      width: 100%;
      margin-top: 20px;
    }

    .usage-info {
      display: flex;
      flex-direction: column;
      gap: 5px;
      min-width: 200px;
    }

    .percentage {
      font-size: 12px;
      color: #666;
    }

    .stats-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
      gap: 20px;
      margin: 20px 0;
    }

    .stat-item {
      padding: 20px;
      background-color: #f5f5f5;
      border-radius: 8px;
      text-align: center;
    }

    .stat-label {
      font-size: 14px;
      color: #666;
      margin-bottom: 10px;
    }

    .translation-types {
      margin-top: 20px;
      padding: 20px;
      background-color: #f5f5f5;
      border-radius: 8px;
    }

    mat-card {
      margin-bottom: 20px;
    }
  `]
})
export class AdminComponent implements OnInit {
  users: UserProfile[] = [];
  statistics: UsageStatistics[] = [];
  selectedUserStats: UsageStatistics | null = null;
  displayedColumns = ['username', 'email', 'usage', 'limit', 'actions'];

  constructor(
    private adminService: AdminService,
    private dialog: MatDialog
  ) {}

  ngOnInit() {
    this.loadData();
  }

  loadData() {
    this.adminService.getAllUsers().subscribe({
      next: (users) => this.users = users,
      error: (error) => console.error('Failed to load users', error)
    });

    this.adminService.getAllStatistics().subscribe({
      next: (stats) => this.statistics = stats,
      error: (error) => console.error('Failed to load statistics', error)
    });
  }

  getTotalTranslations(): number {
    return this.statistics.reduce((sum, stat) => sum + stat.totalTranslations, 0);
  }

  getTotalCharacters(): number {
    return this.statistics.reduce((sum, stat) => sum + stat.totalCharacters, 0);
  }

  getUsagePercentage(user: UserProfile): number {
    if (user.translationLimit === 0) return 0;
    return (user.charactersUsed / user.translationLimit) * 100;
  }

  openUpdateLimitDialog(user: UserProfile) {
    const dialogRef = this.dialog.open(UpdateLimitDialogComponent, {
      width: '400px',
      data: {
        username: user.username,
        currentLimit: user.translationLimit
      }
    });

    const dialogComponent = dialogRef.componentInstance;
    dialogComponent.data = {
      username: user.username,
      currentLimit: user.translationLimit
    };
    dialogComponent.newLimit = user.translationLimit;

    dialogRef.afterClosed().subscribe(newLimit => {
      if (newLimit) {
        this.updateUserLimit(user.id, newLimit);
      }
    });
  }

  updateUserLimit(userId: number, newLimit: number) {
    this.adminService.updateUserLimit(userId, newLimit).subscribe({
      next: () => this.loadData(),
      error: (error) => console.error('Failed to update limit', error)
    });
  }

  viewUserStats(userId: number) {
    this.adminService.getUserStatistics(userId).subscribe({
      next: (stats) => this.selectedUserStats = stats,
      error: (error) => console.error('Failed to load user statistics', error)
    });
  }

  getTranslationTypes(): string[] {
    if (!this.selectedUserStats?.translationsByType) return [];
    return Object.keys(this.selectedUserStats.translationsByType);
  }
}
