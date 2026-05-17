import { Routes } from '@angular/router';
import { MainLayout } from './shared/layout/main-layout/main-layout';

export const routes: Routes = [
  {
    path: '',
    component: MainLayout,
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'products' },
      {
        path: 'products',
        title: 'Products | Fake Store',
        loadComponent: () =>
          import('./features/products/pages/products/products').then((m) => m.Products),
      },
      {
        path: 'products/new',
        title: 'Create Product | Fake Store',
        loadComponent: () =>
          import('./features/products/pages/product-create/product-create').then(
            (m) => m.ProductCreate,
          ),
      },
      {
        path: 'products/:id',
        title: 'Product Details | Fake Store',
        loadComponent: () =>
          import('./features/products/pages/product-details/product-details').then(
            (m) => m.ProductDetails,
          ),
      },
    ],
  },
  { path: '**', redirectTo: 'products' },
];
