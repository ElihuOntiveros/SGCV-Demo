import { Injectable } from '@angular/core';
import { Sensor } from './sensores/models/Sensor';

const channels = ['sensor 1', 'sensor 2', 'sensor 3'];

export const cropIcons = [
  { label: 'Tomate', path: 'assets/cultivos/tomate.svg' },
  { label: 'Pepino', path: 'assets/cultivos/pepino.svg' },
  { label: 'Lechuga', path: 'assets/cultivos/lechuga.svg' },
];

@Injectable({ providedIn: 'root' })
export class DemoState {
  private readonly sensorKey = 'sgcv-demo-sensores-v1';
  private readonly userKey = 'sgcv-demo-usuarios-v1';
  private readonly initialSensors: Sensor[] = channels.map((basicName, index) => ({
    id: index + 1, basicName, sensorName: ['Tomates cherry', 'Pepinos', 'Lechugas'][index],
    area: ['Bancal A · Zona norte', 'Bancal B · Zona central', 'Bancal C · Zona sur'][index],
    status: true, image: cropIcons[index].path,
  }));
  private readonly initialUsers = [
    { username: 'Ana Ruiz (demo)', rol: 'admin' },
    { username: 'Luis Vega (demo)', rol: 'guardia' },
    { username: 'Marta Solís (demo)', rol: 'guardia' },
  ];
  sensors = this.load(this.sensorKey, this.initialSensors).map(sensor => {
    const index = channels.indexOf(sensor.basicName);
    if (index < 0 || sensor.image) return sensor;
    const example = this.initialSensors[index];
    const originalName = ['Entrada', 'Centro', 'Salida'][index];
    const originalArea = ['Acceso', 'Cultivo', 'Ventilación'][index];
    return {
      ...sensor,
      sensorName: sensor.sensorName === originalName ? example.sensorName : sensor.sensorName,
      area: sensor.area === originalArea ? example.area : sensor.area,
      image: example.image,
    };
  });
  readonly fans = [{ pin: 17, powered: false }, { pin: 4, powered: false }];
  users = this.load(this.userKey, this.initialUsers);

  readings(date = new Date()) {
    const minutes = date.getTime() / 60000;
    return channels.map((basicName, index) => ({
      basicName,
      temperature: Number((24 + index * 1.3 + 2 * Math.sin(minutes / 38 + index)
        + 0.24 * Math.sin(minutes * 9 + index)).toFixed(2)),
    }));
  }

  history(range: 'hour' | 'today' = 'today') {
    const now = new Date();
    const start = new Date(now);
    if (range === 'hour') {
      start.setTime(now.getTime() - 3600000);
    } else {
      start.setHours(0, 0, 0, 0);
    }
    const elapsed = now.getTime() - start.getTime();
    const count = Math.min(49, Math.floor(elapsed / 60000) + 1);
    return channels.map((basicName, index) => ({
      basicName,
      data: Array.from({ length: count }, (_, point) => {
        const date = new Date(start.getTime() + elapsed * point / Math.max(1, count - 1));
        return {
          year: date.getFullYear(), month: date.getMonth() + 1, day: date.getDate(),
          hour: date.getHours(), minute: date.getMinutes(),
          temperature: this.readings(date)[index].temperature,
        };
      }),
    }));
  }

  saveSensors() {
    this.save(this.sensorKey, this.sensors);
  }

  saveUsers() {
    this.save(this.userKey, this.users);
  }

  reset() {
    this.sensors = this.initialSensors.map(sensor => ({ ...sensor }));
    this.users = this.initialUsers.map(user => ({ ...user }));
    this.fans.forEach(fan => { fan.powered = false; });
    this.saveSensors();
    this.saveUsers();
  }

  private save<T>(key: string, values: T[]) {
    try {
      localStorage.setItem(key, JSON.stringify(values));
    } catch {
      // The demo still works in memory when browser storage is disabled.
    }
  }

  private load<T>(key: string, defaults: T[]): T[] {
    try {
      const stored = localStorage.getItem(key);
      const values = stored ? JSON.parse(stored) : null;
      if (Array.isArray(values)) return values;
    } catch {
      // Use the example data if storage is unavailable.
    }
    return [...defaults];
  }
}
