import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface UserProfile {
  id: number;
  username: string;
  email: string;
  translationLimit: number;
  charactersUsed: number;
}

export interface UsageStatistics {
  userId: number;
  username: string;
  totalTranslations: number;
  totalCharacters: number;
  translationsByType: { [key: string]: number };
  translationLimit: number;
  charactersUsed: number;
}

@Injectable({
  providedIn: 'root'
})
export class AdminService {
  private apiUrl = environment.apiUrl;

  constructor(private http: HttpClient) {}

  getAllUsers(): Observable<UserProfile[]> {
    return this.http.get<UserProfile[]>(`${this.apiUrl}/admin/users`);
  }

  getAllStatistics(): Observable<UsageStatistics[]> {
    return this.http.get<UsageStatistics[]>(`${this.apiUrl}/admin/statistics`);
  }

  getUserStatistics(userId: number): Observable<UsageStatistics> {
    return this.http.get<UsageStatistics>(`${this.apiUrl}/admin/statistics/${userId}`);
  }

  updateUserLimit(userId: number, newLimit: number): Observable<UserProfile> {
    return this.http.put<UserProfile>(`${this.apiUrl}/admin/users/${userId}/limit`, null, {
      params: { newLimit: newLimit.toString() }
    });
  }
}
