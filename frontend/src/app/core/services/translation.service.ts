import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface TranslationRequest {
  text: string;
  sourceLanguage?: string;
  targetLanguage: string;
}

export interface TranslationResponse {
  translatedText: string;
  detectedSourceLanguage: string;
  characterCount: number;
}

@Injectable({
  providedIn: 'root'
})
export class TranslationService {
  private apiUrl = environment.apiUrl;

  constructor(private http: HttpClient) {}

  translateText(request: TranslationRequest): Observable<TranslationResponse> {
    return this.http.post<TranslationResponse>(`${this.apiUrl}/translate/text`, request);
  }

  translateTextRealtime(request: TranslationRequest): Observable<TranslationResponse> {
    return this.http.post<TranslationResponse>(`${this.apiUrl}/translate/text/realtime`, request);
  }

  translateFile(file: File, targetLanguage: string, fileType: string, sourceLanguage?: string): Observable<Blob> {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('targetLanguage', targetLanguage);
    if (sourceLanguage) {
      formData.append('sourceLanguage', sourceLanguage);
    }

    return this.http.post(`${this.apiUrl}/translate/file/${fileType}`, formData, {
      responseType: 'blob'
    });
  }
}
