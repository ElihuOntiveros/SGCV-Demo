import { DecimalPipe } from '@angular/common';
import { Component, DestroyRef, inject, OnInit } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ButtonModule } from 'primeng/button';
import { VolverButtonComponent } from '../../../shared/components/volver-button/volver-button.component';
import { SensoresCardComponent } from '../sensores-card/sensores-card.component';
import { SensoresSocketService } from '../../services/sensores-socket.service';
import { Medicion } from '../../models/Mediciones';
import { RouterModule } from '@angular/router';
import { timer } from 'rxjs';

@Component({
  selector: 'app-sensores',
  standalone: true,
  imports: [DecimalPipe, ButtonModule, VolverButtonComponent, SensoresCardComponent, RouterModule],
  templateUrl: './sensores.component.html',
  styleUrl: './sensores.component.css',
})
export class SensoresComponent implements OnInit {
  private sensoresSocket = inject(SensoresSocketService);

  private readonly destroyRef = inject(DestroyRef);

  sensores: Medicion[] = [];
  temperatura: number = 0;
  paused = false;
  lastReadingAt: number | null = null;
  ageSeconds = 0;

  ngOnInit(): void {
    this.listen();
    timer(0, 1000).pipe(takeUntilDestroyed(this.destroyRef)).subscribe(() => {
      this.ageSeconds = this.lastReadingAt === null
        ? 0 : Math.floor((Date.now() - this.lastReadingAt) / 1000);
    });
  }

  listen(): void {
    this.sensoresSocket.medicionesEvent$.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((data: Medicion[]) => {
      if (this.paused) return;
      this.sensores = data;
      this.lastReadingAt = Date.now();
      this.ageSeconds = 0;
      if (this.sensores.length > 0) {
        this.calculateAvgTemp();
      }
    });
  }

  calculateAvgTemp(): void {
    let avg: number = 0;
    this.sensores.forEach((s) => {
      avg = avg + s.temperature;
    });
    avg = avg / this.sensores.length;
    this.temperatura = parseFloat(avg.toFixed(2));
  }

}
