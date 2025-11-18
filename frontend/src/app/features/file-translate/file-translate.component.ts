import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatIconModule } from '@angular/material/icon';
import { TranslationService } from '../../core/services/translation.service';

@Component({
  selector: 'app-file-translate',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatCardModule,
    MatFormFieldModule,
    MatSelectModule,
    MatButtonModule,
    MatProgressSpinnerModule,
    MatIconModule
  ],
  template: `
    <div class="container">
      <mat-card>
        <mat-card-header>
          <mat-card-title>File Translation</mat-card-title>
          <mat-card-subtitle>Upload and translate PDF, Word, or Excel files</mat-card-subtitle>
        </mat-card-header>

        <mat-card-content>
          <div class="upload-section">
            <input
              type="file"
              #fileInput
              (change)="onFileSelected($event)"
              accept=".pdf,.docx,.xlsx,.xls"
              style="display: none">

            <button mat-raised-button color="primary" (click)="fileInput.click()">
              <mat-icon>upload</mat-icon>
              Select File
            </button>

            <div *ngIf="selectedFile" class="file-info">
              <mat-icon>insert_drive_file</mat-icon>
              {{ selectedFile.name }} ({{ formatFileSize(selectedFile.size) }})
            </div>
          </div>

          <div class="translation-options">
            <mat-form-field appearance="outline">
              <mat-label>Source Language (Optional)</mat-label>
              <mat-select [(ngModel)]="sourceLanguage">
                <mat-option value="">Auto-detect</mat-option>
                <mat-option value="en">English</mat-option>
                <mat-option value="de">German</mat-option>
                <mat-option value="fr">French</mat-option>
                <mat-option value="es">Spanish</mat-option>
                <mat-option value="it">Italian</mat-option>
                <mat-option value="nl">Dutch</mat-option>
                <mat-option value="pl">Polish</mat-option>
              </mat-select>
            </mat-form-field>

            <mat-form-field appearance="outline">
              <mat-label>Target Language</mat-label>
              <mat-select [(ngModel)]="targetLanguage">
                <mat-option value="en">English</mat-option>
                <mat-option value="de">German</mat-option>
                <mat-option value="fr">French</mat-option>
                <mat-option value="es">Spanish</mat-option>
                <mat-option value="it">Italian</mat-option>
                <mat-option value="nl">Dutch</mat-option>
                <mat-option value="pl">Polish</mat-option>
              </mat-select>
            </mat-form-field>
          </div>

          <div *ngIf="isLoading" class="loading">
            <mat-spinner></mat-spinner>
            <p>Translating file... This may take a while for large files.</p>
          </div>

          <div *ngIf="errorMessage" class="error-message">
            {{ errorMessage }}
          </div>

          <div *ngIf="successMessage" class="success-message">
            {{ successMessage }}
          </div>
        </mat-card-content>

        <mat-card-actions>
          <button
            mat-raised-button
            color="primary"
            (click)="translateFile()"
            [disabled]="!selectedFile || !targetLanguage || isLoading">
            <mat-icon>translate</mat-icon>
            Translate File
          </button>
        </mat-card-actions>
      </mat-card>
    </div>
  `,
  styles: [`
    .container {
      padding: 20px;
      max-width: 800px;
      margin: 0 auto;
    }

    .upload-section {
      margin: 20px 0;
      text-align: center;
    }

    .file-info {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 10px;
      margin-top: 10px;
      padding: 10px;
      background-color: #f5f5f5;
      border-radius: 4px;
    }

    .translation-options {
      display: flex;
      gap: 20px;
      margin: 20px 0;
    }

    .translation-options mat-form-field {
      flex: 1;
    }

    .loading {
      text-align: center;
      padding: 20px;
    }

    .error-message {
      color: #f44336;
      padding: 10px;
      margin: 10px 0;
      border-radius: 4px;
      background-color: #ffebee;
    }

    .success-message {
      color: #4caf50;
      padding: 10px;
      margin: 10px 0;
      border-radius: 4px;
      background-color: #e8f5e9;
    }

    mat-card-actions {
      padding: 16px;
    }
  `]
})
export class FileTranslateComponent {
  selectedFile: File | null = null;
  sourceLanguage = '';
  targetLanguage = 'en';
  isLoading = false;
  errorMessage = '';
  successMessage = '';

  constructor(private translationService: TranslationService) {}

  onFileSelected(event: any) {
    const file = event.target.files[0];
    if (file) {
      this.selectedFile = file;
      this.errorMessage = '';
      this.successMessage = '';
    }
  }

  translateFile() {
    if (!this.selectedFile || !this.targetLanguage) {
      return;
    }

    this.isLoading = true;
    this.errorMessage = '';
    this.successMessage = '';

    const fileType = this.getFileType(this.selectedFile.name);
    if (!fileType) {
      this.errorMessage = 'Unsupported file type. Please upload PDF, Word, or Excel files.';
      this.isLoading = false;
      return;
    }

    this.translationService.translateFile(
      this.selectedFile,
      this.targetLanguage,
      fileType,
      this.sourceLanguage || undefined
    ).subscribe({
      next: (blob) => {
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `translated_${this.selectedFile!.name}`;
        link.click();
        window.URL.revokeObjectURL(url);

        this.successMessage = 'File translated successfully and downloaded!';
        this.isLoading = false;
      },
      error: (error) => {
        this.errorMessage = error.error?.message || 'File translation failed. Please try again.';
        this.isLoading = false;
      }
    });
  }

  getFileType(filename: string): string | null {
    const extension = filename.toLowerCase().split('.').pop();
    switch (extension) {
      case 'pdf':
        return 'pdf';
      case 'docx':
        return 'word';
      case 'xlsx':
      case 'xls':
        return 'excel';
      default:
        return null;
    }
  }

  formatFileSize(bytes: number): string {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(2) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(2) + ' MB';
  }
}
