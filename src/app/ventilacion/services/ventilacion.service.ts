import { inject, Injectable } from '@angular/core';
import { of, throwError } from 'rxjs';
import { DemoState } from '../../demo-state';

@Injectable({ providedIn: 'root' })
export class VentilacionService {
  private readonly state = inject(DemoState);

  checkFansStatus() {
    return of({ status: this.state.fans.map(fan => ({ ...fan })) });
  }

  turnFan(id: number) {
    const fan = this.state.fans[id - 1];
    if (!fan) {
      return throwError(() => new Error('Ventilador no disponible'));
    }
    fan.powered = !fan.powered;
    return of({ affected: id });
  }
}
