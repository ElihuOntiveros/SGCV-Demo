import { Component, DestroyRef, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { Subject, switchMap, take, timer } from 'rxjs';
import { ButtonModule } from 'primeng/button';

type Flow = 'reading' | 'command';

@Component({
  selector: 'app-flujo',
  standalone: true,
  imports: [RouterLink, ButtonModule],
  templateUrl: './flujo.component.html',
  styleUrl: './flujo.component.css',
})
export class FlujoComponent {
  private readonly runs = new Subject<Flow>();
  flow: Flow | null = null;
  step = -1;

  readonly diagrams = {
    reading: [
      { name: 'Sensor de temperatura', icon: 'pi-sun', detail: 'Ejemplo: 25.40 °C en tomates' },
      { name: 'ESP32', icon: 'pi-microchip', link: 'OneWire', detail: 'Lee el sensor y arma el lote JSON' },
      { name: 'Node.js', icon: 'pi-server', link: 'WebSocket', detail: 'Recibe las mediciones' },
      { name: 'Angular', icon: 'pi-desktop', link: 'WebSocket', detail: 'Actualiza la tarjeta en vivo' },
    ],
    command: [
      { name: 'Angular', icon: 'pi-desktop', detail: 'El usuario cambia el interruptor' },
      { name: 'Express', icon: 'pi-server', link: 'HTTP POST', detail: 'Recibe el ID de la salida' },
      { name: 'ESP32', icon: 'pi-microchip', link: 'HTTP GET', detail: 'Ejecuta /turno?id=1' },
      { name: 'Ventilador', icon: 'pi-cog', link: 'GPIO 17', detail: 'La salida digital cambia de estado' },
    ],
  };

  get nodes() {
    return this.diagrams[this.flow ?? 'reading'];
  }

  constructor() {
    const destroyRef = inject(DestroyRef);
    this.runs.pipe(
      switchMap(flow => timer(0, 900).pipe(take(this.diagrams[flow].length))),
      takeUntilDestroyed(destroyRef),
    ).subscribe(step => { this.step = step; });
  }

  play(flow: Flow): void {
    this.flow = flow;
    this.step = -1;
    this.runs.next(flow);
  }
}
