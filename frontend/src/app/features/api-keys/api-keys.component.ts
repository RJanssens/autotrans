import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatDialogModule, MatDialog } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { ApiKeyService, ApiKey, CreateApiKeyRequest } from '../../core/services/api-key.service';

@Component({
  selector: 'app-create-api-key-dialog',
  standalone: true,
  imports: [CommonModule, FormsModule, MatDialogModule, MatFormFieldModule, MatInputModule, MatButtonModule],
  template: `
    <h2 mat-dialog-title>Create New API Key</h2>
    <mat-dialog-content>
      <mat-form-field appearance="outline" class="full-width">
        <mat-label>Name</mat-label>
        <input matInput [(ngModel)]="name" required>
      </mat-form-field>

      <mat-form-field appearance="outline" class="full-width">
        <mat-label>Description</mat-label>
        <textarea matInput [(ngModel)]="description" rows="3"></textarea>
      </mat-form-field>
    </mat-dialog-content>
    <mat-dialog-actions>
      <button mat-button mat-dialog-close>Cancel</button>
      <button mat-raised-button color="primary" [mat-dialog-close]="{ name, description }" [disabled]="!name">
        Create
      </button>
    </mat-dialog-actions>
  `,
  styles: [`
    .full-width {
      width: 100%;
      margin-bottom: 10px;
    }
  `]
})
export class CreateApiKeyDialogComponent {
  name = '';
  description = '';
}

@Component({
  selector: 'app-api-keys',
  standalone: true,
  imports: [
    CommonModule,
    MatCardModule,
    MatTableModule,
    MatButtonModule,
    MatIconModule,
    MatDialogModule
  ],
  template: `
    <div class="container">
      <mat-card>
        <mat-card-header>
          <mat-card-title>API Keys</mat-card-title>
          <mat-card-subtitle>Manage your API keys for programmatic access</mat-card-subtitle>
        </mat-card-header>

        <mat-card-content>
          <div class="actions">
            <button mat-raised-button color="primary" (click)="openCreateDialog()">
              <mat-icon>add</mat-icon>
              Create API Key
            </button>
          </div>

          <table mat-table [dataSource]="apiKeys" class="mat-elevation-z2">
            <ng-container matColumnDef="name">
              <th mat-header-cell *matHeaderCellDef>Name</th>
              <td mat-cell *matCellDef="let key">{{ key.name }}</td>
            </ng-container>

            <ng-container matColumnDef="keyValue">
              <th mat-header-cell *matHeaderCellDef>Key</th>
              <td mat-cell *matCellDef="let key">
                <code>{{ key.keyValue }}</code>
                <button mat-icon-button (click)="copyToClipboard(key.keyValue)">
                  <mat-icon>content_copy</mat-icon>
                </button>
              </td>
            </ng-container>

            <ng-container matColumnDef="description">
              <th mat-header-cell *matHeaderCellDef>Description</th>
              <td mat-cell *matCellDef="let key">{{ key.description }}</td>
            </ng-container>

            <ng-container matColumnDef="active">
              <th mat-header-cell *matHeaderCellDef>Status</th>
              <td mat-cell *matCellDef="let key">
                <span [class.active]="key.active" [class.inactive]="!key.active">
                  {{ key.active ? 'Active' : 'Inactive' }}
                </span>
              </td>
            </ng-container>

            <ng-container matColumnDef="createdAt">
              <th mat-header-cell *matHeaderCellDef>Created</th>
              <td mat-cell *matCellDef="let key">{{ key.createdAt | date:'short' }}</td>
            </ng-container>

            <ng-container matColumnDef="lastUsedAt">
              <th mat-header-cell *matHeaderCellDef>Last Used</th>
              <td mat-cell *matCellDef="let key">{{ key.lastUsedAt | date:'short' }}</td>
            </ng-container>

            <ng-container matColumnDef="actions">
              <th mat-header-cell *matHeaderCellDef>Actions</th>
              <td mat-cell *matCellDef="let key">
                <button mat-icon-button color="warn" (click)="deleteKey(key.id)">
                  <mat-icon>delete</mat-icon>
                </button>
              </td>
            </ng-container>

            <tr mat-header-row *matHeaderRowDef="displayedColumns"></tr>
            <tr mat-row *matRowDef="let row; columns: displayedColumns;"></tr>
          </table>

          <div *ngIf="apiKeys.length === 0" class="no-data">
            No API keys found. Create one to get started.
          </div>
        </mat-card-content>
      </mat-card>
    </div>
  `,
  styles: [`
    .container {
      padding: 20px;
      max-width: 1200px;
      margin: 0 auto;
    }

    .actions {
      margin-bottom: 20px;
    }

    table {
      width: 100%;
    }

    code {
      background-color: #f5f5f5;
      padding: 4px 8px;
      border-radius: 4px;
      font-family: monospace;
    }

    .active {
      color: #4caf50;
      font-weight: bold;
    }

    .inactive {
      color: #f44336;
      font-weight: bold;
    }

    .no-data {
      text-align: center;
      padding: 40px;
      color: #999;
    }
  `]
})
export class ApiKeysComponent implements OnInit {
  apiKeys: ApiKey[] = [];
  displayedColumns = ['name', 'keyValue', 'description', 'active', 'createdAt', 'lastUsedAt', 'actions'];

  constructor(
    private apiKeyService: ApiKeyService,
    private dialog: MatDialog
  ) {}

  ngOnInit() {
    this.loadApiKeys();
  }

  loadApiKeys() {
    this.apiKeyService.getUserApiKeys().subscribe({
      next: (keys) => this.apiKeys = keys,
      error: (error) => console.error('Failed to load API keys', error)
    });
  }

  openCreateDialog() {
    const dialogRef = this.dialog.open(CreateApiKeyDialogComponent, {
      width: '500px'
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.createApiKey(result);
      }
    });
  }

  createApiKey(request: CreateApiKeyRequest) {
    this.apiKeyService.createApiKey(request).subscribe({
      next: () => this.loadApiKeys(),
      error: (error) => console.error('Failed to create API key', error)
    });
  }

  deleteKey(id: number) {
    if (confirm('Are you sure you want to delete this API key?')) {
      this.apiKeyService.deleteApiKey(id).subscribe({
        next: () => this.loadApiKeys(),
        error: (error) => console.error('Failed to delete API key', error)
      });
    }
  }

  copyToClipboard(text: string) {
    navigator.clipboard.writeText(text).then(() => {
      alert('API key copied to clipboard!');
    });
  }
}
