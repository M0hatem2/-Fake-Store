import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { BehaviorSubject, catchError, combineLatest, distinctUntilChanged, filter, map, of, switchMap, tap } from 'rxjs';
import { ProductsService } from '../../../../core/services/products';
import { SeoService } from '../../../../core/services/seo';
import { Product } from '../../../../core/models/product.model';

@Component({
  selector: 'app-product-details',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './product-details.html',
  styleUrl: './product-details.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProductDetails {
  private readonly route = inject(ActivatedRoute);
  private readonly productsService = inject(ProductsService);
  private readonly seoService = inject(SeoService);
  private readonly errorSubject = new BehaviorSubject<string | null>(null);

  readonly product$ = this.route.paramMap.pipe(
    map((params) => params.get('id')),
    filter((id): id is string => !!id),
    distinctUntilChanged(),
    switchMap((id) =>
      this.productsService.getProductById(id).pipe(
        tap((product) => this.applySeo(product)),
        catchError((error) => {
          console.error('ProductDetails.product$ error', error);
          this.errorSubject.next('We could not load this product right now. Please try again later.');
          return of(null as unknown as Product);
        })
      )
    )
  );

  readonly error$ = this.errorSubject.asObservable();

  readonly relatedProducts$ = this.product$.pipe(
    switchMap((product) => {
      if (!product || !product.category) {
        return of([] as Product[]);
      }

      return this.productsService.getProductsByCategory(product.category).pipe(
        map((products) => products.filter((item) => item.id !== product.id).slice(0, 4)),
        catchError((error) => {
          console.error('ProductDetails.relatedProducts$ error', error);
          return of([] as Product[]);
        })
      );
    })
  );

  readonly trackByRelatedId = (_index: number, item: Product) => item.id;

  readonly stars = (rating: number) => Array.from({ length: 5 }, (_, index) => index < Math.round(rating));

  private applySeo(product: Product | null) {
    if (!product) {
      return;
    }

    this.seoService.setProductSeo(product);
  }
}
