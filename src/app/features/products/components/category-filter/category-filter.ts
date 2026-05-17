import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-category-filter',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './category-filter.html',
  styleUrls: ['./category-filter.css'],
})
export class CategoryFilter {
  @Input() categories: string[] = [];
  @Output() select = new EventEmitter<string>();

  onSelect(cat: string) {
    this.select.emit(cat);
  }
}

