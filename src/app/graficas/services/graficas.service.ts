import { inject, Injectable } from '@angular/core';
import { of } from 'rxjs';
import { DemoState } from '../../demo-state';

@Injectable({ providedIn: 'root' })
export class GraficasService {
  private readonly state = inject(DemoState);

  obtenerTemperaturas(range: 'hour' | 'today' = 'today') {
    return of({
      data: this.state.history(range).map(series => {
        const sensor = this.state.sensors.find(item => item.basicName === series.basicName);
        return {
          ...series,
          label: sensor ? `${sensor.sensorName} (${series.basicName})` : series.basicName,
        };
      }),
    });
  }
}
