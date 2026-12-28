import { Component, Input, ChangeDetectionStrategy } from '@angular/core';
import { Movie } from '../core';
import { CardContentComponent } from '../shared/card-content.component';

@Component({
  selector: 'app-movie-list',
  template: `
    <ul class="list">
      @for (movie of movies; track trackByMovie(i, movie); let i = $index) {
        <li role="presentation">
          <div class="card">
            <app-card-content [name]="movie.name" [description]="movie.description">
              <div class="description">{{ movie.year }}</div>
              <div class="description">{{ movie.length }}</div>
            </app-card-content>
          </div>
        </li>
      }
    </ul>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CardContentComponent],
})
export class MovieListComponent {
  @Input() movies: Movie[];

  trackByMovie(index: number, movie: Movie): number {
    return movie.id;
  }
}
