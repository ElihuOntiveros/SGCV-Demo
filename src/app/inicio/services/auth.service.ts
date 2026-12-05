import { inject, Injectable } from '@angular/core';
import { of, throwError } from 'rxjs';
import { DemoState } from '../../demo-state';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly state = inject(DemoState);
  private readonly roles = [{ name: 'admin' }, { name: 'guardia' }];

  register(username: string, rol: string) {
    username = username.trim();
    if (!username || !this.roles.some(role => role.name === rol)) {
      return throwError(() => ({ error: { message: 'Escribe un nombre y selecciona un rol.' } }));
    }
    if (this.state.users.some(user => user.username === username)) {
      return throwError(() => ({ error: { message: 'Ese nombre ya existe.' } }));
    }
    this.state.users.push({ username, rol });
    this.state.saveUsers();
    return of({ username, rol });
  }

  consultarUsuarios() {
    return of({ usuarios: [...this.state.users] });
  }

  consultarRoles() {
    return of({ roles: this.roles });
  }
}
