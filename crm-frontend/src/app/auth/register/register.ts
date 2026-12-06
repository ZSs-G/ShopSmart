
import { Component } from '@angular/core';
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

  constructor(
    private api: ApiService,
    private router: Router
  ) {}

  registrar() {
    if (
      !this.form.nombre.trim() ||
      !this.form.email.trim() ||
      !this.form.password ||
      !this.form.confirmarPassword
    ) {
      alert('Completa todos los campos.');
      return;
    }

    // Validar correo electrónico
    const formatoEmail = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

    if (!formatoEmail.test(this.form.email.trim())) {
      alert('Ingresa un correo electrónico válido. Ejemplo: usuario@gmail.com');
      return;
    }

    // Validar contraseña segura
    const formatoPassword =
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9\s]).{8,}$/;

    if (!formatoPassword.test(this.form.password)) {
      alert(
        'La contraseña debe cumplir estos requisitos:\n\n' +
        '• Mínimo 8 caracteres.\n' +
        '• Al menos una letra mayúscula.\n' +
        '• Al menos una letra minúscula.\n' +
        '• Al menos un número.\n' +
        '• Al menos un símbolo especial.'
      );
      return;
    }

    // Confirmar contraseña
    if (this.form.password !== this.form.confirmarPassword) {
      alert('Las contraseñas no coinciden.');
      return;
    }

    const datos = {
      nombre: this.form.nombre.trim(),
      email: this.form.email.trim().toLowerCase(),
      password: this.form.password
    };

    this.api.register(datos).subscribe({
      next: () => {
        alert('¡Cuenta creada correctamente! Ahora puedes iniciar sesión.');
        this.router.navigate(['/login']);
      },
      error: (err) => {
        console.error('Error al registrar usuario:', err);
        alert(
          err.error?.mensaje ||
          err.error?.msg ||
          'No se pudo crear la cuenta. Verifica los datos e inténtalo nuevamente.'
        );
      }
    });
  }
}
