import { Component, ChangeDetectionStrategy, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { ProductsService } from '../../../../core/services/products';
import { Product } from '../../../../core/models/product.model';
import { Observable, BehaviorSubject, combineLatest, map, of } from 'rxjs';
import { ProductCard } from '../../components/product-card/product-card';
import { SearchBar } from '../../components/search-bar/search-bar';
import { CategoryFilter } from '../../components/category-filter/category-filter';
import { ProductsSkeleton } from '../../components/products-skeleton/products-skeleton';
import { EmptyState } from '../../components/empty-state/empty-state';
import { SeoService } from '../../../../core/services/seo';
import { environment } from '../../../../../environments/environment';

@Component({
  selector: 'app-products',
  standalone: true,
  imports: [CommonModule, RouterModule, ProductCard, SearchBar, CategoryFilter, ProductsSkeleton, EmptyState],
  templateUrl: './products.html',
  styleUrls: ['./products.css'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Products {
  private readonly seoService = inject(SeoService);
  products$!: Observable<Product[]>;
  categories$!: Observable<string[]>;
  creationMessage$!: Observable<string | null>;

  private search$ = new BehaviorSubject<string>('');
  private category$ = new BehaviorSubject<string>('');

  filtered$!: Observable<Product[]>;

  constructor(
    private productsService: ProductsService,
    private router: Router,
  ) {
    const origin = environment.baseUrl ?? globalThis.location?.origin ?? 'http://localhost:4200';

    this.seoService.updateTitle('Products | Fake Store');
    this.seoService.updateMeta([
      { name: 'description', content: 'Browse all products from Fake Store with smart filters and search.' },
      { name: 'keywords', content: 'products, ecommerce, store, angular, fake store' },
      { name: 'robots', content: 'index,follow' },
      { property: 'og:title', content: 'Products | Fake Store' },
      { property: 'og:description', content: 'Browse all products from Fake Store with smart filters and search.' },
      { property: 'og:type', content: 'website' },
      { property: 'og:url', content: `${origin}/products` },
    ]);
    this.seoService.updateCanonical(`${origin}/products`);

    this.categories$ = this.productsService.getCategories();
    this.products$ = this.productsService.getProducts();
    const created = Boolean(this.router.getCurrentNavigation()?.extras.state?.['created'] ?? globalThis.history?.state?.created);

    if (created && globalThis.history && globalThis.location) {
      globalThis.history.replaceState(
        { ...(globalThis.history.state ?? {}), created: false },
        '',
        globalThis.location.pathname + globalThis.location.search + globalThis.location.hash,
      );
    }

    this.creationMessage$ = of(created ? 'Product created successfully.' : null);

    this.filtered$ = combineLatest([this.products$, this.search$, this.category$]).pipe(
      map(([products, search, category]) => {
        let res = products;
        if (category) {
          res = res.filter((p) => p.category === category);
        }
        if (search) {
          const q = search.toLowerCase();
          res = res.filter((p) => p.title.toLowerCase().includes(q));
        }
        return res;
      })
    );
  }

  onSearch(term: string) {
    this.search$.next(term);
  }

  onCategory(cat: string) {
    this.category$.next(cat);
  }

  trackById(_i: number, p: Product) {
    return p.id;
  }
}
