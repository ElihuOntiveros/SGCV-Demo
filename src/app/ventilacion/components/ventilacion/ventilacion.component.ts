import { DecimalPipe } from '@angular/common';
import { Component, DestroyRef, inject, OnInit } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { InputSwitchModule } from 'primeng/inputswitch';
import { DemoState } from '../../../demo-state';
import { VolverButtonComponent } from '../../../shared/components/volver-button/volver-button.component';
import { SensoresSocketService } from '../../../sensores/services/sensores-socket.service';
import { VentilacionService } from '../../services/ventilacion.service';

@Component({
  selector: 'app-ventilacion',
  standalone: true,
  imports: [DecimalPipe, VolverButtonComponent, FormsModule, InputSwitchModule, MatCardModule],
  templateUrl: './ventilacion.component.html',
  styleUrl: './ventilacion.component.css',
})
export class VentilacionComponent implements OnInit {
  private readonly ventilacionService = inject(VentilacionService);
  private readonly telemetry = inject(SensoresSocketService);
  private readonly demo = inject(DemoState);
  private readonly destroyRef = inject(DestroyRef);

  readonly target = 24;
  readonly ventiladores = [
    { name: 'Ventilador 1', pin: 17, channels: ['sensor 1'], powered: false, temperature: 0 },
    { name: 'Ventilador 2', pin: 4, channels: ['sensor 2', 'sensor 3'], powered: false, temperature: 0 },
  ];
  feedback = '';

  ngOnInit(): void {
    this.checkStatus();
    this.updateTemperatures(this.demo.readings());
    this.telemetry.medicionesEvent$.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(readings => {
      this.updateTemperatures(readings);
    });
  }

  channelNames(channels: string[]): string {
    return channels.map(channel =>
      this.demo.sensors.find(sensor => sensor.basicName === channel)?.sensorName ?? channel,
    ).join(' y ');
  }

  suggestedSpeed(temperature: number): number {
    const degreesAboveTarget = temperature - this.target;
    if (degreesAboveTarget <= 0) return 25;
    if (degreesAboveTarget <= 2) return 50;
    if (degreesAboveTarget <= 4) return 75;
    return 100;
  }

  turn(id: number): void {
    this.ventilacionService.turnFan(id).subscribe({
      next: () => {
        this.checkStatus();
        const fan = this.ventiladores[id - 1];
        this.feedback = `${fan.name} ${fan.powered ? 'encendido' : 'apagado'} · Simulación`;
      },
      error: () => {
        this.checkStatus();
        this.feedback = 'No se pudo cambiar el ventilador simulado.';
      },
    });
  }

  private checkStatus(): void {
    this.ventilacionService.checkFansStatus().subscribe(({ status }) => {
      for (const fan of this.ventiladores) {
        fan.powered = status.find(output => output.pin === fan.pin)?.powered ?? false;
      }
    });
  }

  private updateTemperatures(readings: { basicName: string; temperature: number }[]): void {
    for (const fan of this.ventiladores) {
      const zone = readings.filter(reading => fan.channels.includes(reading.basicName));
      if (zone.length) {
        fan.temperature = zone.reduce((sum, reading) => sum + reading.temperature, 0) / zone.length;
      }
    }
  }
}
