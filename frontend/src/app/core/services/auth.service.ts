import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { OAuthService, AuthConfig } from 'angular-oauth2-oidc';
import { BehaviorSubject, Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private isAuthenticatedSubject = new BehaviorSubject<boolean>(false);
  public isAuthenticated$: Observable<boolean> = this.isAuthenticatedSubject.asObservable();

  private authConfig: AuthConfig = {
    issuer: 'http://localhost:8080/realms/autotrans',
    redirectUri: window.location.origin,
    clientId: 'autotrans-frontend',
    responseType: 'code',
    scope: 'openid profile email',
    showDebugInformation: true
  };

  constructor(
    private oauthService: OAuthService,
    private router: Router
  ) {}

  public configure() {
    this.oauthService.configure(this.authConfig);
    this.oauthService.setupAutomaticSilentRefresh();
    this.oauthService.loadDiscoveryDocumentAndTryLogin().then(() => {
      if (this.oauthService.hasValidAccessToken()) {
        this.isAuthenticatedSubject.next(true);
      } else {
        this.login();
      }
    });

    this.oauthService.events.subscribe(event => {
      if (event.type === 'token_received') {
        this.isAuthenticatedSubject.next(true);
      }
    });
  }

  public login() {
    this.oauthService.initCodeFlow();
  }

  public logout() {
    this.oauthService.logOut();
    this.isAuthenticatedSubject.next(false);
    this.router.navigate(['/']);
  }

  public getAccessToken(): string {
    return this.oauthService.getAccessToken();
  }

  public hasValidToken(): boolean {
    return this.oauthService.hasValidAccessToken();
  }

  public getUserProfile(): any {
    return this.oauthService.getIdentityClaims();
  }

  public hasRole(role: string): boolean {
    const claims: any = this.oauthService.getIdentityClaims();
    if (!claims) return false;

    const realmAccess = claims['realm_access'];
    if (!realmAccess || !realmAccess['roles']) return false;

    return realmAccess['roles'].includes(role);
  }
}
