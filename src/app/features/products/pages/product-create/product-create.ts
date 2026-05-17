import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, OnDestroy, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { finalize } from 'rxjs';
import { Product } from '../../../../core/models/product.model';
import { ProductsService } from '../../../../core/services/products';
import { SeoService } from '../../../../core/services/seo';
import { environment } from '../../../../../environments/environment';

@Component({
  selector: 'app-product-create',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule],
  templateUrl: './product-create.html',
  styleUrl: './product-create.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProductCreate implements OnDestroy {
  private readonly fb = inject(FormBuilder);
  private readonly productsService = inject(ProductsService);
  private readonly router = inject(Router);
  private readonly seoService = inject(SeoService);

  protected isSubmitting = false;
  protected submitError: string | null = null;
  protected submitSuccess: string | null = null;
  private redirectTimer: ReturnType<typeof setTimeout> | null = null;

  constructor() {
    const origin = environment.baseUrl ?? globalThis.location?.origin ?? 'http://localhost:4200';

    this.seoService.updateTitle('Create Product | Fake Store');
    this.seoService.updateMeta([
      { name: 'description', content: 'Create a new product in the Fake Store catalog.' },
      { name: 'keywords', content: 'create product, add product, new product, fake store' },
      { name: 'robots', content: 'noindex,nofollow' },
      { property: 'og:title', content: 'Create Product | Fake Store' },
      { property: 'og:description', content: 'Create a new product in the Fake Store catalog.' },
      { property: 'og:type', content: 'website' },
      { property: 'og:url', content: `${origin}/products/new` },
    ]);
    this.seoService.updateCanonical(`${origin}/products/new`);
  }

  readonly form = this.fb.nonNullable.group({
    id: [0, [Validators.required, Validators.min(0)]],
    title: ['', [Validators.required, Validators.minLength(3)]],
    price: [0, [Validators.required, Validators.min(0.01)]],
    description: ['', [Validators.required, Validators.minLength(10)]],
    category: ['', [Validators.required]],
    image: ['', [Validators.required, Validators.pattern(/^https?:\/\/.+/i)]],
  });

  submit() {
    this.submitError = null;
    this.submitSuccess = null;

    if (this.redirectTimer) {
      clearTimeout(this.redirectTimer);
      this.redirectTimer = null;
    }

    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.isSubmitting = true;

    const payload = this.form.getRawValue() as Product;

    this.productsService
      .createProduct(payload)
      .pipe(finalize(() => (this.isSubmitting = false)))
      .subscribe({
        next: (product) => {
          this.submitSuccess = `Product "${product.title}" created successfully.`;
          this.form.reset({
            id: 0,
            title: '',
            price: 0,
            description: '',
            category: '',
            image: '',
          });

          this.redirectTimer = globalThis.setTimeout(() => {
            this.router.navigate(['/products'], {
              state: { created: true },
            });
          }, 1400);
        },
        error: () => {
          this.submitError = 'Failed to create the product. Please check the form and try again.';
        },
      });
  }

  reset() {
    if (this.redirectTimer) {
      clearTimeout(this.redirectTimer);
      this.redirectTimer = null;
    }

    this.form.reset({
      id: 0,
      title: '',
      price: 0,
      description: '',
      category: '',
      image: '',
    });
    this.submitError = null;
    this.submitSuccess = null;
  }

  protected get title() {
    return this.form.controls.title;
  }

  protected get price() {
    return this.form.controls.price;
  }

  protected get description() {
    return this.form.controls.description;
  }

  protected get category() {
    return this.form.controls.category;
  }

  protected get image() {
    return this.form.controls.image;
  }

  ngOnDestroy() {
    if (this.redirectTimer) {
      clearTimeout(this.redirectTimer);
      this.redirectTimer = null;
    }
  }
}
