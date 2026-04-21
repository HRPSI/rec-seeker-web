import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./ui/components/main-layout/main-layout.component').then(
        (m) => m.MainLayoutComponent
      ),
    children: [
      {
        path: '',
        pathMatch: 'full',
        loadComponent: () =>
          import('./ui/pages/shell/shell.page').then((m) => m.ShellPage),
      },
      {
        path: '**',
        redirectTo: '',
      },
    ],
  },
];
