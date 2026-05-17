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
                loadComponent: () =>
                    import('./features/products/pages/products/products').then(
                        (m) => m.Products
                    ),
            },
            {
                path: 'products/new',
                loadComponent: () =>
                    import('./features/products/pages/product-create/product-create').then(
                        (m) => m.ProductCreate
                    ),
            },
            {
                path: 'products/:id',
                loadComponent: () =>
                    import(
                        './features/products/pages/product-details/product-details'
                    ).then((m) => m.ProductDetails),
            },
        ],
    },
    { path: '**', redirectTo: 'products' },
];
