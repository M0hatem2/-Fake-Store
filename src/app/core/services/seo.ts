import { Injectable, Inject } from '@angular/core';
import { Title, Meta } from '@angular/platform-browser';
import { DOCUMENT } from '@angular/common';
import { Product } from '../models/product.model';
import { environment } from '../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class SeoService {
  constructor(private title: Title, private meta: Meta, @Inject(DOCUMENT) private doc: Document) { }

  updateTitle(title: string) {
    this.title.setTitle(title);
  }

  updateMeta(tags: { name?: string; property?: string; content: string }[]) {
    tags.forEach((t) => {
      if (t.name) {
        this.meta.updateTag({ name: t.name, content: t.content });
      } else if (t.property) {
        this.meta.updateTag({ property: t.property, content: t.content } as any);
      }
    });
  }

  updateCanonical(url: string) {
    let link: HTMLLinkElement | null = this.doc.querySelector("link[rel='canonical']");
    if (!link) {
      link = this.doc.createElement('link');
      link.setAttribute('rel', 'canonical');
      this.doc.head.appendChild(link);
    }
    link.setAttribute('href', url);
  }

  updateOpenGraph(og: { [key: string]: string }) {
    Object.keys(og).forEach((k) => {
      this.meta.updateTag({ property: k, content: og[k] } as any);
    });
  }

  injectJsonLd(json: object) {
    const existing = this.doc.querySelector('script[type="application/ld+json"]');
    if (existing) {
      existing.remove();
    }

    const script = this.doc.createElement('script');
    script.type = 'application/ld+json';
    script.text = JSON.stringify(json);
    this.doc.head.appendChild(script);
  }

  clearJsonLd() {
    this.doc.querySelectorAll('script[type="application/ld+json"]').forEach((script) => script.remove());
  }

  setProductSeo(product: Product, origin = environment.baseUrl ?? globalThis.location?.origin ?? 'http://localhost:4200') {
    this.updateTitle(`${product.title} | Fake Store`);
    this.updateMeta([
      { name: 'description', content: product.description },
      { name: 'keywords', content: `${product.title}, ${product.category}, products` },
      { name: 'robots', content: 'index,follow' },
      { name: 'author', content: 'Products Task' },
      { property: 'og:title', content: product.title },
      { property: 'og:description', content: product.description },
      { property: 'og:image', content: product.image },
      { property: 'og:url', content: `${origin}/products/${product.id}` },
      { property: 'og:type', content: 'product' },
      { property: 'og:site_name', content: 'Fake Store' },
      { property: 'product:price:amount', content: String(product.price) },
      { property: 'product:price:currency', content: 'USD' },
    ]);

    this.updateCanonical(`${origin}/products/${product.id}`);

    const schema: Record<string, unknown> = {
      '@context': 'https://schema.org',
      '@type': 'Product',
      name: product.title,
      image: product.image,
      description: product.description,
      category: product.category,
      brand: {
        '@type': 'Brand',
        name: 'Fake Store',
      },
      offers: {
        '@type': 'Offer',
        price: product.price,
        priceCurrency: 'USD',
        availability: 'https://schema.org/InStock',
      },
    };

    if (product.rating) {
      schema['aggregateRating'] = {
        '@type': 'AggregateRating',
        ratingValue: product.rating.rate,
        reviewCount: product.rating.count,
      };
    }

    this.injectJsonLd(schema);
  }
}

