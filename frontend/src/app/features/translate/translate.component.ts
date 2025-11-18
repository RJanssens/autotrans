import { Component, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatIconModule } from '@angular/material/icon';
import { Subject, debounceTime, distinctUntilChanged, switchMap, takeUntil } from 'rxjs';
import { TranslationService, TranslationRequest } from '../../core/services/translation.service';

@Component({
  selector: 'app-translate',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
    MatProgressSpinnerModule,
    MatIconModule
  ],
  template: `
    <div class="container">
      <mat-card>
        <mat-card-header>
          <mat-card-title>Text Translation</mat-card-title>
          <mat-card-subtitle>Real-time translation as you type</mat-card-subtitle>
        </mat-card-header>

        <mat-card-content>
          <div class="translation-container">
            <div class="source-section">
              <mat-form-field appearance="outline" class="full-width">
                <mat-label>Source Language</mat-label>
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

              <mat-form-field appearance="outline" class="full-width">
                <mat-label>Source Text</mat-label>
                <textarea
                  matInput
                  [(ngModel)]="sourceText"
                  (ngModelChange)="onTextChange($event)"
                  rows="10"
                  placeholder="Enter text to translate...">
                </textarea>
                <mat-hint>{{ sourceText.length }} characters</mat-hint>
              </mat-form-field>
            </div>

            <div class="arrow-section">
              <mat-icon>arrow_forward</mat-icon>
            </div>

            <div class="target-section">
              <mat-form-field appearance="outline" class="full-width">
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

              <mat-form-field appearance="outline" class="full-width">
                <mat-label>Translated Text</mat-label>
                <textarea
                  matInput
                  [value]="translatedText"
                  rows="10"
                  readonly>
                </textarea>
                <mat-hint *ngIf="isLoading">
                  <mat-spinner diameter="20"></mat-spinner>
                  Translating...
                </mat-hint>
                <mat-hint *ngIf="detectedLanguage">
                  Detected: {{ detectedLanguage }}
                </mat-hint>
              </mat-form-field>
            </div>
          </div>

          <div class="error-message" *ngIf="errorMessage">
            {{ errorMessage }}
          </div>
        </mat-card-content>

        <mat-card-actions>
          <button mat-raised-button color="primary" (click)="translate()" [disabled]="!sourceText || !targetLanguage">
            <mat-icon>translate</mat-icon>
            Translate
          </button>
          <button mat-button (click)="clear()">
            <mat-icon>clear</mat-icon>
            Clear
          </button>
        </mat-card-actions>
      </mat-card>
    </div>
  `,
  styles: [`
    .container {
      padding: 20px;
      max-width: 1400px;
      margin: 0 auto;
    }

    .translation-container {
      display: flex;
      gap: 20px;
      align-items: flex-start;
    }

    .source-section,
    .target-section {
      flex: 1;
    }

    .arrow-section {
      display: flex;
      align-items: center;
      padding-top: 60px;
    }

    .full-width {
      width: 100%;
    }

    .error-message {
      color: red;
      margin-top: 10px;
    }

    mat-card-actions {
      padding: 16px;
    }

    @media (max-width: 768px) {
      .translation-container {
        flex-direction: column;
      }

      .arrow-section {
        padding-top: 0;
        transform: rotate(90deg);
      }
    }
  `]
})
export class TranslateComponent implements OnDestroy {
  sourceText = '';
  translatedText = '';
  sourceLanguage = '';
  targetLanguage = 'en';
  detectedLanguage = '';
  isLoading = false;
  errorMessage = '';

  private textChange$ = new Subject<string>();
  private destroy$ = new Subject<void>();

  constructor(private translationService: TranslationService) {
    // Set up real-time translation with debounce
    this.textChange$
      .pipe(
        debounceTime(500),
        distinctUntilChanged(),
        switchMap(text => {
          if (!text || !this.targetLanguage) {
            this.translatedText = '';
            return [];
          }

          this.isLoading = true;
          this.errorMessage = '';

          const request: TranslationRequest = {
            text,
            sourceLanguage: this.sourceLanguage || undefined,
            targetLanguage: this.targetLanguage
          };

          return this.translationService.translateTextRealtime(request);
        }),
        takeUntil(this.destroy$)
      )
      .subscribe({
        next: (response) => {
          this.translatedText = response.translatedText;
          this.detectedLanguage = response.detectedSourceLanguage;
          this.isLoading = false;
        },
        error: (error) => {
          this.errorMessage = 'Translation failed. Please try again.';
          this.isLoading = false;
        }
      });
  }

  onTextChange(text: string) {
    this.textChange$.next(text);
  }

  translate() {
    if (!this.sourceText || !this.targetLanguage) {
      return;
    }

    this.isLoading = true;
    this.errorMessage = '';

    const request: TranslationRequest = {
      text: this.sourceText,
      sourceLanguage: this.sourceLanguage || undefined,
      targetLanguage: this.targetLanguage
    };

    this.translationService.translateText(request).subscribe({
      next: (response) => {
        this.translatedText = response.translatedText;
        this.detectedLanguage = response.detectedSourceLanguage;
        this.isLoading = false;
      },
      error: (error) => {
        this.errorMessage = error.error?.message || 'Translation failed. Please try again.';
        this.isLoading = false;
      }
    });
  }

  clear() {
    this.sourceText = '';
    this.translatedText = '';
    this.detectedLanguage = '';
    this.errorMessage = '';
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }
}
