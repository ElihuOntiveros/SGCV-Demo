import { inject, Injectable } from '@angular/core';
import { of, throwError } from 'rxjs';
import { DemoState } from '../../demo-state';
import { Sensor } from '../models/Sensor';

@Injectable({ providedIn: 'root' })
export class SensoresService {
  private readonly state = inject(DemoState);

  obtenerSensores() {
    return of(this.state.sensors.map(sensor => ({ ...sensor })));
  }

  obtenerSensorPorBasicName(basicName: string) {
    const sensor = this.state.sensors.find(item => item.basicName === basicName);
    return of({ sensor: sensor ? { ...sensor } : new Sensor() });
  }

  consultarSensoresEsp(current?: string) {
    return of({
      data: this.state.readings().filter(({ basicName }) =>
        basicName === current || !this.state.sensors.some(sensor => sensor.basicName === basicName)),
    });
  }

  registrarSensor(sensor: Sensor) {
    const id = Math.max(0, ...this.state.sensors.map(item => item.id)) + 1;
    return this.editarSensor({ ...sensor, id });
  }

  editarSensor(sensor: Sensor) {
    if (!sensor.sensorName?.trim() || !this.state.readings().some(item => item.basicName === sensor.basicName)) {
      return throwError(() => ({ error: { message: 'Escribe un nombre y selecciona un sensor.' } }));
    }
    if (this.state.sensors.some(item => item.id !== sensor.id && item.basicName === sensor.basicName)) {
      return throwError(() => ({ error: { message: 'Ese canal ya está registrado.' } }));
    }
    const existing = this.state.sensors.some(item => item.id === sensor.id);
    const updated = { ...sensor, sensorName: sensor.sensorName.trim(), status: !!sensor.status };
    this.state.sensors = existing
      ? this.state.sensors.map(item => item.id === sensor.id ? updated : item)
      : [...this.state.sensors, updated];
    this.state.saveSensors();
    return of(updated);
  }

  eliminarSensorConfigurado(id: number) {
    this.state.sensors = this.state.sensors.filter(item => item.id !== id);
    this.state.saveSensors();
    return of({ message: 'Sensor eliminado' });
  }
}
