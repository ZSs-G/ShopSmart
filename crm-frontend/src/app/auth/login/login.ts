import { Component, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { ApiService } from '../../core/services/api';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [FormsModule, RouterLink],
  templateUrl: './login.html',
  styleUrl: './login.css'
})
export class Login {
  form = {
    email: '',
    password: ''
  };

  cargando = signal(false);
  errorMsg = signal('');
  mostrarPassword = signal(false);
  registrado: boolean;

  constructor(
    private api: ApiService,
    private router: Router,
    route: ActivatedRoute
  ) {
    this.registrado = route.snapshot.queryParamMap.has('registrado');
  }

  login() {
    if (!this.form.email.trim() || !this.form.password) {
      this.errorMsg.set('Ingresa tu correo y tu contraseña.');
      return;
    }

    this.cargando.set(true);
    this.errorMsg.set('');

    this.api.login(this.form).subscribe({
      next: (res: any) => {
        localStorage.setItem('token', res.accessToken);
        localStorage.setItem('refreshToken', res.refreshToken);
        localStorage.setItem('usuario', JSON.stringify(res.usuario));

        this.router.navigate(['/dashboard']);
      },
      error: (err) => {
        console.error('Error al iniciar sesión:', err);
        this.cargando.set(false);
        this.errorMsg.set(
          err.error?.mensaje || err.error?.msg || 'No se pudo iniciar sesión.'
        );
      }
    });
  }
}