import { Routes } from '@angular/router';
import { authGuard } from './core/auth/auth.guard';

export const routes: Routes = [
  {
    path: 'login',
    loadComponent: () =>
      import('./features/auth/pages/login-page/login-page.component').then(
        (component) => component.LoginPageComponent,
      ),
  },
  {
    path: '',
    pathMatch: 'full',
    redirectTo: 'dashboard',
  },
  {
    path: '',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./core/layout/app-shell/app-shell.component').then(
        (component) => component.AppShellComponent,
      ),
    children: [
      {
        path: '',
        pathMatch: 'full',
        redirectTo: 'dashboard',
      },
      {
        path: 'dashboard',
        data: { breadcrumb: 'Dashboard' },
        loadComponent: () =>
          import('./features/dashboard/pages/dashboard-page.component').then(
            (component) => component.DashboardPageComponent,
          ),
      },
      {
        path: 'workflows',
        data: { breadcrumb: 'Workflows' },
        loadComponent: () =>
          import('./features/workflows/pages/workflows-page.component').then(
            (component) => component.WorkflowsPageComponent,
          ),
      },
      {
        path: 'form-builder',
        data: { breadcrumb: 'Form builder' },
        loadComponent: () =>
          import('./features/form-builder/pages/form-builder-page.component').then(
            (component) => component.FormBuilderPageComponent,
          ),
      },
      {
        path: 'workflow-builder',
        data: { breadcrumb: 'Workflow builder' },
        loadComponent: () =>
          import('./features/workflow-builder/pages/workflow-builder-page.component').then(
            (component) => component.WorkflowBuilderPageComponent,
          ),
      },
      {
        path: 'profile',
        data: { breadcrumb: 'My profile' },
        loadComponent: () =>
          import('./features/auth/pages/profile-page/profile-page.component').then(
            (component) => component.ProfilePageComponent,
          ),
      },
      {
        path: '**',
        loadComponent: () =>
          import('./shared/pages/not-found-page/not-found-page.component').then(
            (component) => component.NotFoundPageComponent,
          ),
      },
    ],
  },
];
