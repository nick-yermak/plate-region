import { Route } from '@angular/router';

export const appRoutes: Route[] = [
  {
    path: '',
    loadComponent: () =>
      import('./home/home-page/home-page').then((m) => m.HomePage),
  },
  {
    path: 'plate/:plate',
    loadComponent: () =>
      import('./plate/plate-page/plate-page').then((m) => m.PlatePage),
  },
  {
    path: 'registry/:slug',
    loadComponent: () =>
      import('./voivodeship/voivodeship-page/voivodeship-page').then(
        (m) => m.VoivodeshipPage,
      ),
  },
  {
    path: 'registry',
    loadComponent: () =>
      import('./registry/registry-page/registry-page').then(
        (m) => m.RegistryPage,
      ),
  },
  {
    path: 'charts',
    loadComponent: () =>
      import('./charts/charts-page/charts-page').then((m) => m.ChartsPage),
  },
  {
    path: 'about',
    loadComponent: () =>
      import('./about/about-page/about-page').then((m) => m.AboutPage),
  },
  // Relative, so the router keeps the query and the fragment.
  { path: 'voivodeship/:slug', redirectTo: 'registry/:slug' },
  { path: '**', redirectTo: '' },
];
