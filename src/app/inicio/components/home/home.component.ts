import { Component } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { ButtonModule } from 'primeng/button';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { RegisterComponent } from '../register/register.component';
import { DemoState } from '../../../demo-state';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, RouterLink, ButtonModule, MatDialogModule],
  templateUrl: './home.component.html',
  styleUrl: './home.component.css',
})
export class HomeComponent {
  constructor(private router: Router, private dialog: MatDialog, private demo: DemoState) {}

  async restablecerDemo(): Promise<void> {
    const result = await Swal.fire({
      title: '¿Restablecer la demo?',
      text: 'Se borrarán las ediciones locales y se restaurarán los datos de ejemplo.',
      showCancelButton: true,
      confirmButtonText: 'Restablecer',
      cancelButtonText: 'Cancelar',
    });
    if (result.isConfirmed) {
      this.demo.reset();
      await Swal.fire({ icon: 'success', title: 'Demo restablecida' });
    }
  }

  salir(): void {
    this.router.navigateByUrl('/');
  }

  sensores(): void {
    this.router.navigateByUrl('/sensores');
  }

  graficas(): void {
    this.router.navigateByUrl('/graficas');
  }

  ventilacion(): void {
    this.router.navigateByUrl('/ventilacion');
  }

  public abrirFormulario() {
    this.dialog.open(RegisterComponent, {
      width: '90vw',
      maxWidth: 'none',
    });
  }
}
