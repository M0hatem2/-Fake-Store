import { Component, Output, EventEmitter, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Subject } from 'rxjs';
import { debounceTime, distinctUntilChanged } from 'rxjs/operators';

@Component({
  selector: 'app-search-bar',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './search-bar.html',
  styleUrls: ['./search-bar.css'],
})
export class SearchBar implements OnDestroy {
  @Output() search = new EventEmitter<string>();

  private input$ = new Subject<string>();
  private sub = this.input$.pipe(debounceTime(300), distinctUntilChanged()).subscribe((v) => this.search.emit(v));

  onInput(v: string) {
    this.input$.next(v.trim());
  }

  ngOnDestroy() {
    this.sub.unsubscribe();
    this.input$.complete();
  }
}
