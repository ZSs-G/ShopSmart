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

    if (this.form.password.length < 8) {
      alert('La contraseña debe tener al menos 8 caracteres.');
      return;
    }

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
