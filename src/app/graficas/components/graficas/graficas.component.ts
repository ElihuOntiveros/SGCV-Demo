import { Component, DestroyRef, inject, OnInit } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router } from '@angular/router';
import { Color, ScaleType } from '@swimlane/ngx-charts';
import { GraficasService } from '../../services/graficas.service';

@Component({
  selector: 'app-graficas',
  templateUrl: './graficas.component.html',
  styleUrls: ['./graficas.component.css'],
})
export class GraficasComponent implements OnInit {
  private readonly graficasService = inject(GraficasService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);
  private readonly hourFormatter = new Intl.DateTimeFormat('es-MX', {
    hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
  });

  range: 'hour' | 'today' = 'today';
  selectedSensor: string | null = null;
  allSeries: ChartSeries[] = [];
  series: ChartSeries[] = [];
  readonly colorScheme: Color = {
    name: 'Cultivos', selectable: true, group: ScaleType.Ordinal,
    domain: ['#b0362c', '#1362a4', '#287046'],
  };
  readonly formatHour = (date: Date): string => this.hourFormatter.format(date);

  ngOnInit(): void {
    this.route.queryParamMap.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(params => {
      this.selectedSensor = params.get('sensor');
      this.setRange(this.range);
    });
  }

  setRange(range: 'hour' | 'today'): void {
    this.range = range;
    this.graficasService.obtenerTemperaturas(range).subscribe(({ data }) => {
      this.allSeries = data.map(sensor => ({
        id: sensor.basicName,
        name: sensor.label,
        series: sensor.data.map(point => ({
          name: new Date(point.year, point.month - 1, point.day, point.hour, point.minute),
          value: point.temperature,
        })),
      }));
      const selected = this.allSeries.find(item => item.id === this.selectedSensor);
      this.selectedSensor = selected?.id ?? null;
      this.series = selected ? [selected] : this.allSeries;
    });
  }

  filter(sensor: string | null): void {
    void this.router.navigate([], { relativeTo: this.route, queryParams: { sensor } });
  }

  onSelect(event: string | { series?: string; name?: string }): void {
    const label = typeof event === 'string' ? event : event.series ?? event.name;
    const sensor = this.allSeries.find(item => item.name === label);
    if (sensor) this.filter(sensor.id);
  }
}

interface ChartSeries {
  id: string;
  name: string;
  series: { name: Date; value: number }[];
}
