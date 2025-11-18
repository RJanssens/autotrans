import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';
import { adminGuard } from './core/guards/admin.guard';

export const routes: Routes = [
  {
    path: '',
    redirectTo: '/translate',
    pathMatch: 'full'
  },
  {
    path: 'translate',
    loadComponent: () => import('./features/translate/translate.component').then(m => m.TranslateComponent),
    canActivate: [authGuard]
  },
  {
    path: 'file-translate',
    loadComponent: () => import('./features/file-translate/file-translate.component').then(m => m.FileTranslateComponent),
    canActivate: [authGuard]
  },
  {
    path: 'api-keys',
    loadComponent: () => import('./features/api-keys/api-keys.component').then(m => m.ApiKeysComponent),
    canActivate: [authGuard]
  },
  {
    path: 'admin',
    loadComponent: () => import('./features/admin/admin.component').then(m => m.AdminComponent),
    canActivate: [authGuard, adminGuard]
  }
];
