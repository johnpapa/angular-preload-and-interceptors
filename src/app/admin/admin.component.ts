import { Component, ChangeDetectionStrategy } from '@angular/core';

@Component({
  selector: 'app-admin',
  template: `
    <div class="content-container">
      <div class="content-title-group">
        <h2 class="title">Admin</h2>
        <div>
          <p>This is an amazing Admin page</p>
        </div>
      </div>
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: true,
})
export class AdminComponent {}
