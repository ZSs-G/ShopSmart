import { Component, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { ApiService } from '../../core/services/api';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [FormsModule, RouterLink],
  templateUrl: './register.html',
  styleUrl: './register.css'
})
export class Register {
  form = {
    nombre: '',
    email: '',
    password: '',
    confirmarPassword: ''
  };

  cargando = signal(false);
  errorMsg = signal('');
  mostrarPassword = signal(false);

  constructor(
    private api: ApiService,
    private router: Router
  ) {}

  // Requisitos de contraseña, evaluados en vivo
  get requisitos() {
    const p = this.form.password;
    return [
      { texto: 'Mínimo 8 caracteres', ok: p.length >= 8 },
      { texto: 'Una letra mayúscula', ok: /[A-Z]/.test(p) },
      { texto: 'Una letra minúscula', ok: /[a-z]/.test(p) },
      { texto: 'Un número', ok: /\d/.test(p) },
      { texto: 'Un símbolo especial', ok: /[^A-Za-z0-9\s]/.test(p) }
    ];
  }

  get coinciden(): boolean {
    return !!this.form.confirmarPassword &&
      this.form.password === this.form.confirmarPassword;
  }

  registrar() {
    this.errorMsg.set('');

    if (
      !this.form.nombre.trim() ||
      !this.form.email.trim() ||
      !this.form.password ||
      !this.form.confirmarPassword
    ) {
      this.errorMsg.set('Completa todos los campos.');
      return;
    }

    const formatoEmail = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
    if (!formatoEmail.test(this.form.email.trim())) {
      this.errorMsg.set('Ingresa un correo válido. Ejemplo: usuario@gmail.com');
      return;
    }

    if (!this.requisitos.every(r => r.ok)) {
      this.errorMsg.set('La contraseña no cumple todos los requisitos.');
      return;
    }

    if (this.form.password !== this.form.confirmarPassword) {
      this.errorMsg.set('Las contraseñas no coinciden.');
      return;
    }

    const datos = {
      nombre: this.form.nombre.trim(),
      email: this.form.email.trim().toLowerCase(),
      password: this.form.password
    };

    this.cargando.set(true);

    this.api.register(datos).subscribe({
      next: () => {
        this.router.navigate(['/login'], { queryParams: { registrado: 1 } });
      },
      error: (err) => {
        console.error('Error al registrar usuario:', err);
        this.cargando.set(false);
        this.errorMsg.set(
          err.error?.mensaje ||
          err.error?.msg ||
          'No se pudo crear la cuenta. Verifica los datos e inténtalo nuevamente.'
        );
      }
    });
  }
}