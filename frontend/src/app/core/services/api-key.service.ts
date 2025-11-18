import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface ApiKey {
  id: number;
  keyValue: string;
  name: string;
  description: string;
  active: boolean;
  createdAt: string;
  lastUsedAt: string;
}

export interface CreateApiKeyRequest {
  name: string;
  description: string;
}

@Injectable({
  providedIn: 'root'
})
export class ApiKeyService {
  private apiUrl = environment.apiUrl;

  constructor(private http: HttpClient) {}

  getUserApiKeys(): Observable<ApiKey[]> {
    return this.http.get<ApiKey[]>(`${this.apiUrl}/api-keys`);
  }

  createApiKey(request: CreateApiKeyRequest): Observable<ApiKey> {
    return this.http.post<ApiKey>(`${this.apiUrl}/api-keys`, request);
  }

  deleteApiKey(apiKeyId: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/api-keys/${apiKeyId}`);
  }

  deactivateApiKey(apiKeyId: number): Observable<void> {
    return this.http.put<void>(`${this.apiUrl}/api-keys/${apiKeyId}/deactivate`, null);
  }
}
