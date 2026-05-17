import { Injectable, TransferState, inject, makeStateKey, PLATFORM_ID } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of, timeout, catchError } from 'rxjs';
import { retry, shareReplay, tap } from 'rxjs/operators';
import { Product } from '../models/product.model';
import { environment } from '../../../environments/environment';
import { isPlatformServer } from '@angular/common';

const API = environment?.apiBaseUrl ?? 'https://fakestoreapi.com';
const PRODUCTS_KEY = makeStateKey<Product[]>('products');
const CATEGORIES_KEY = makeStateKey<string[]>('categories');
const productKey = (id: number | string) => makeStateKey<Product>(`product-${id}`);
const categoryKey = (category: string) => makeStateKey<Product[]>(`category-${category}`);

@Injectable({ providedIn: 'root' })
export class ProductsService {
  private readonly http = inject(HttpClient);
  private readonly transferState = inject(TransferState);
  private readonly platformId = inject(PLATFORM_ID);
  private products$?: Observable<Product[]>;

  getProducts(): Observable<Product[]> {
    const cached = this.transferState.get(PRODUCTS_KEY, null as Product[] | null);

    if (cached) {
      return of(cached);
    }

    // On server, skip HTTP to avoid blocking (network issues)
    if (isPlatformServer(this.platformId)) {
      return of([] as Product[]);
    }

    if (!this.products$) {
      this.products$ = this.http.get<Product[]>(`${API}/products`).pipe(
        retry(2),
        catchError((err) => {
          console.error('ProductsService.getProducts error', err);
          return of([] as Product[]);
        }),
        shareReplay({ bufferSize: 1, refCount: true }),
      );
    }

    return this.products$;
  }

  getCategories(): Observable<string[]> {
    const cached = this.transferState.get(CATEGORIES_KEY, null as string[] | null);

    if (cached) {
      return of(cached);
    }

    // On server, skip HTTP to avoid blocking (network issues)
    if (isPlatformServer(this.platformId)) {
      return of([] as string[]);
    }

    return this.http.get<string[]>(`${API}/products/categories`).pipe(
      retry(2),
      catchError((err) => {
        console.error('ProductsService.getCategories error', err);
        return of([] as string[]);
      }),
    );
  }

  getProductById(id: number | string): Observable<Product> {
    const cached = this.transferState.get(productKey(id), null as Product | null);

    if (cached) {
      return of(cached);
    }

    // On server, return minimal product for SEO
    if (isPlatformServer(this.platformId)) {
      return of({
        id: +id,
        title: `Product ${id}`,
        description: 'Product details loading...',
        price: 0,
        image: '',
        category: '',
        rating: { rate: 0, count: 0 },
      } as Product);
    }

    return this.http.get<Product>(`${API}/products/${id}`).pipe(
      retry(2),
      catchError((err) => {
        console.error('ProductsService.getProductById error', err);
        throw err;
      }),
    );
  }

  getProductsByCategory(category: string): Observable<Product[]> {
    const cached = this.transferState.get(categoryKey(category), null as Product[] | null);

    if (cached) {
      return of(cached);
    }

    // On server, skip HTTP to avoid blocking (network issues)
    if (isPlatformServer(this.platformId)) {
      return of([] as Product[]);
    }

    return this.http
      .get<Product[]>(`${API}/products/category/${encodeURIComponent(category)}`)
      .pipe(
        retry(2),
        catchError((err) => {
          console.error('ProductsService.getProductsByCategory error', err);
          return of([] as Product[]);
        }),
      );
  }

  createProduct(product: Product) {
    return this.http.post<Product>(`${API}/products`, product).pipe(
      timeout(10000),
      retry(1),
      catchError((err) => {
        console.error('ProductsService.createProduct error', err);
        throw err;
      }),
    );
  }
}
