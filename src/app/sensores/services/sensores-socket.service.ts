import { inject, Injectable } from '@angular/core';
import { map, timer } from 'rxjs';
import { DemoState } from '../../demo-state';

@Injectable({ providedIn: 'root' })
export class SensoresSocketService {
  private readonly state = inject(DemoState);
  readonly medicionesEvent$ = timer(0, 2000).pipe(map(() => this.state.readings()));
}
