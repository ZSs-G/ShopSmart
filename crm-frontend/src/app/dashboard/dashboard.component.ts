
import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { ApiService } from '../core/services/api';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.css'
})
export class DashboardComponent implements OnInit {

  // Usuario y permisos
usuario = JSON.parse(localStorage.getItem('usuario') || 'null');
esAdmin = this.usuario?.rol === 'admin';

// Mi perfil
mostrarFormularioPerfil = false;

datosPerfil = {
  nombre: this.usuario?.nombre || '',
  email: this.usuario?.email || '',
  password: ''
};

  // Usuarios
  users: any[] = [];
  mostrarFormulario: boolean = false;
  nuevoUsuario = { nombre: '', email: '', password: '' };
  usuarioEditando: any = null;
  datosEdicion = { nombre: '', email: '', password: '' };

  // Productos
  productos: any[] = [];
  mostrarFormularioProducto = false;
  productoEditando: string | null = null;

  nuevoProducto = {
    nombre: '',
    descripcion: '',
    precio: 0,
    stock: 0,
    categoria: '',
    imagen: ''
  };

  // Filtro de productos
categoriaFiltro: string = '';

// Reseñas dentro de cada producto
productoResenaExpandido: string | null = null;

  // Categorías
categorias: any[] = [];
mostrarFormularioCategoria = false;
categoriaEditando: string | null = null;

nuevaCategoria = {
  nombre: '',
  descripcion: ''
};

  // Carrito
  carrito: any[] = [];
  // Pedidos y pagos
pedidos: any[] = [];
metodoPago = 'tarjeta';
pagos: any[] = [];

  // RESEÑAS
  resenas: any[] = [];
  productoResenaId: string = '';
  nuevoComentarioResena: string = '';

  constructor(
    private api: ApiService,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
  this.loadProducts();
  this.carrito = JSON.parse(localStorage.getItem('carrito') || '[]');
  this.loadCategories();
  this.loadReviews();

  if (this.esAdmin) {
    this.loadUsers();
    this.loadOrders();
    this.loadPayments();
  } else {
    this.loadOrders();
  }
}

  // =========================
  // PRODUCTOS
  // =========================

  loadProducts(): void {
    this.api.getProducts().subscribe({
      next: (resp: any) => {
        this.productos = resp.productos || [];
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('Error al cargar productos:', err);
        alert('No se pudieron cargar los productos');
      }
    });
  }

  get productosFiltrados(): any[] {
  if (!this.categoriaFiltro) {
    return this.productos;
  }

  return this.productos.filter(
    producto => producto.categoria === this.categoriaFiltro
  );
}

  guardarProducto(): void {
    if (
      !this.nuevoProducto.nombre.trim() ||
      !this.nuevoProducto.descripcion.trim() ||
      !this.nuevoProducto.categoria.trim() ||
      this.nuevoProducto.precio <= 0 ||
      this.nuevoProducto.stock < 0
    ) {
      alert('Completa los campos correctamente. El precio debe ser mayor que cero.');
      return;
    }

    const peticion = this.productoEditando
      ? this.api.updateProduct(this.productoEditando, this.nuevoProducto)
      : this.api.createProduct(this.nuevoProducto);

    peticion.subscribe({
      next: () => {
        alert(this.productoEditando
          ? 'Producto actualizado correctamente'
          : 'Producto registrado correctamente');

        this.cancelarProducto();
        this.loadProducts();
      },
      error: (err) => {
        console.error('Error al guardar producto:', err);
        alert(err.error?.mensaje || 'No se pudo guardar el producto');
      }
    });
  }

  editarProducto(producto: any): void {
    this.productoEditando = producto._id;

    this.nuevoProducto = {
      nombre: producto.nombre,
      descripcion: producto.descripcion,
      precio: producto.precio,
      stock: producto.stock,
      categoria: producto.categoria,
      imagen: producto.imagen || ''
    };

    this.mostrarFormularioProducto = true;
  }

  eliminarProducto(id: string): void {
    if (!confirm('¿Seguro que deseas eliminar este producto?')) {
      return;
    }

    this.api.deleteProduct(id).subscribe({
      next: () => {
        alert('Producto eliminado correctamente');
        this.loadProducts();
      },
      error: (err) => {
        console.error('Error al eliminar producto:', err);
        alert(err.error?.mensaje || 'No se pudo eliminar el producto');
      }
    });
  }

  cancelarProducto(): void {
    this.productoEditando = null;
    this.mostrarFormularioProducto = false;

    this.nuevoProducto = {
      nombre: '',
      descripcion: '',
      precio: 0,
      stock: 0,
      categoria: '',
      imagen: ''
    };
  }


  // =========================
  // CATEGORÍAS
  // =========================

  loadCategories(): void {
    this.api.getCategories().subscribe({
      next: (resp: any) => {
        this.categorias = resp.categorias || [];
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('Error al cargar categorías:', err);
        alert('No se pudieron cargar las categorías');
      }
    });
  }

loadOrders(): void {
  console.log('Solicitando historial de pedidos...');

  this.api.getOrders().subscribe({
    next: (resp: any) => {
      console.log('Respuesta de pedidos:', resp);

      this.pedidos = resp.pedidos || [];

      console.log('Pedidos cargados:', this.pedidos);

      this.cdr.detectChanges();
    },
    error: (err) => {
      console.error('Error al cargar pedidos:', err);
      alert(err.error?.mensaje || 'No se pudo cargar el historial');
    }
  });
}

loadPayments(): void {
  this.api.getPayments().subscribe({
    next: (resp: any) => {
      this.pagos = resp.pagos || [];
      this.cdr.detectChanges();
    },
    error: (err) => {
      console.error('Error al cargar pagos:', err);
      alert('No se pudieron cargar los pagos');
    }
  });
}

finalizarCompra(): void {
  if (this.carrito.length === 0) {
    alert('Tu carrito está vacío.');
    return;
  }

  const datosPedido = {
    productos: this.carrito.map(item => ({
      producto: item.producto._id,
      cantidad: item.cantidad
    })),
    metodo: this.metodoPago
  };

  this.api.createOrder(datosPedido).subscribe({
    next: (resp: any) => {
      alert(
        '¡Compra realizada correctamente!\n' +
        'Total: $' + resp.pedido.total +
        '\nEl pago ha sido registrado.'
      );

      this.carrito = [];
      localStorage.removeItem('carrito');

      this.loadProducts();
      this.loadOrders();
      this.cdr.detectChanges();
    },
    error: (err) => {
      console.error('Error al realizar la compra:', err);

      alert(
        err.error?.mensaje ||
        'No se pudo completar la compra. Verifica el stock e inténtalo nuevamente.'
      );
    }
  });
}

  guardarCategoria(): void {
    if (!this.nuevaCategoria.nombre.trim()) {
      alert('El nombre de la categoría es obligatorio');
      return;
    }

    const datos = {
      nombre: this.nuevaCategoria.nombre.trim(),
      descripcion: this.nuevaCategoria.descripcion.trim()
    };

    const peticion = this.categoriaEditando
      ? this.api.updateCategory(this.categoriaEditando, datos)
      : this.api.createCategory(datos);

    peticion.subscribe({
      next: () => {
        alert(this.categoriaEditando
          ? 'Categoría actualizada correctamente'
          : 'Categoría creada correctamente');

        this.cancelarCategoria();
        this.loadCategories();
      },
      error: (err) => {
        console.error('Error al guardar categoría:', err);
        alert(err.error?.mensaje || 'No se pudo guardar la categoría');
      }
    });
  }

  editarCategoria(categoria: any): void {
    this.categoriaEditando = categoria._id;

    this.nuevaCategoria = {
      nombre: categoria.nombre,
      descripcion: categoria.descripcion || ''
    };

    this.mostrarFormularioCategoria = true;
  }

  eliminarCategoria(id: string): void {
    if (!confirm('¿Seguro que deseas desactivar esta categoría?')) {
      return;
    }

    this.api.deleteCategory(id).subscribe({
      next: () => {
        alert('Categoría desactivada correctamente');
        this.loadCategories();
      },
      error: (err) => {
        console.error('Error al eliminar categoría:', err);
        alert(err.error?.mensaje || 'No se pudo eliminar la categoría');
      }
    });
  }

  cancelarCategoria(): void {
    this.categoriaEditando = null;
    this.mostrarFormularioCategoria = false;

    this.nuevaCategoria = {
      nombre: '',
      descripcion: ''
    };
  }


  // =========================
  // CARRITO
  // =========================

  agregarAlCarrito(producto: any): void {
    if (producto.stock <= 0) {
      alert('Este producto no tiene unidades disponibles');
      return;
    }

    const existente = this.carrito.find(
      item => item.producto._id === producto._id
    );

    if (existente) {
      if (existente.cantidad >= producto.stock) {
        alert('No hay más unidades disponibles');
        return;
      }

      existente.cantidad++;
    } else {
      this.carrito.push({
        producto: producto,
        cantidad: 1
      });
    }

    this.guardarCarrito();
    alert('Producto agregado al carrito');
  }

  quitarDelCarrito(id: string): void {
    this.carrito = this.carrito.filter(
      item => item.producto._id !== id
    );

    this.guardarCarrito();
  }

  guardarCarrito(): void {
    localStorage.setItem('carrito', JSON.stringify(this.carrito));
  }

  get totalCarrito(): number {
    return this.carrito.reduce(
      (total, item) => total + item.producto.precio * item.cantidad,
      0
    );
  }

  // =========================
  // USUARIOS
  // =========================

  loadUsers(): void {
    this.api.getUsers().subscribe({
      next: (resp: any) => {
        this.users = resp.usuarios || [];
        this.cdr.detectChanges();
      },
      error: (err) => console.error('Error al cargar usuarios:', err)
    });
  }

  crearUsuario(): void {
    this.api.createUser(this.nuevoUsuario).subscribe({
      next: () => {
        alert('Usuario registrado correctamente');
        this.nuevoUsuario = { nombre: '', email: '', password: '' };
        this.mostrarFormulario = false;
        this.loadUsers();
      },
      error: (err) => {
        alert(err.error?.mensaje || 'No se pudo registrar el usuario');
      }
    });
  }

  editarUsuario(user: any): void {
    this.usuarioEditando = user._id;
    this.datosEdicion = {
      nombre: user.nombre,
      email: user.email,
      password: ''
    };
  }

  guardarEdicion(): void {
    this.api.updateUser(this.usuarioEditando, this.datosEdicion).subscribe({
      next: () => {
        alert('Usuario actualizado correctamente');
        this.usuarioEditando = null;
        this.datosEdicion = { nombre: '', email: '', password: '' };
        this.loadUsers();
      },
      error: (err) => {
        alert(err.error?.mensaje || 'No se pudo actualizar el usuario');
      }
    });
  }

  eliminarUsuario(id: string): void {
    if (!confirm('¿Estás seguro de que deseas eliminar este usuario?')) {
      return;
    }

    this.api.deleteUser(id).subscribe({
      next: () => {
        alert('Usuario eliminado correctamente');
        this.loadUsers();
      },
      error: (err) => {
        alert(err.error?.mensaje || 'No se pudo eliminar el usuario');
      }
    });
  }

  guardarPerfil(): void {
  const nombre = this.datosPerfil.nombre.trim();
  const email = this.datosPerfil.email.trim().toLowerCase();
  const password = this.datosPerfil.password;

  // Validar nombre
  if (!nombre) {
    alert('El nombre es obligatorio.');
    return;
  }

  // Validar correo
  const formatoEmail = /^[^\s@]+@[^\s@]+\.com$/i;

  if (!formatoEmail.test(email)) {
    alert('Ingresa un correo válido que termine en .com.');
    return;
  }

  // Validar contraseña solamente si desea cambiarla
  if (password) {
    const formatoPassword =
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,}$/;

    if (!formatoPassword.test(password)) {
      alert(
        'La contraseña debe tener al menos 8 caracteres, ' +
        'una mayúscula, una minúscula, un número y un símbolo.'
      );
      return;
    }
  }

  const datosActualizados: any = {
    nombre,
    email
  };

  // No enviar contraseña si el campo está vacío
  if (password) {
    datosActualizados.password = password;
  }

  this.api.updateUser(this.usuario.id, datosActualizados).subscribe({
    next: (resp: any) => {
      // Actualizar los datos guardados en el navegador
      this.usuario = resp.usuario || {
        ...this.usuario,
        nombre,
        email
      };

      localStorage.setItem('usuario', JSON.stringify(this.usuario));

      this.datosPerfil = {
        nombre: this.usuario.nombre,
        email: this.usuario.email,
        password: ''
      };

      this.mostrarFormularioPerfil = false;

      alert('Tu perfil se actualizó correctamente.');
      this.cdr.detectChanges();
    },
    error: (err) => {
      console.error('Error al actualizar el perfil:', err);
      alert(err.error?.mensaje || 'No se pudo actualizar tu perfil.');
    }
  });
}

  cerrarSesion(): void {
  localStorage.removeItem('token');
  localStorage.removeItem('refreshToken');
  localStorage.removeItem('usuario');
  localStorage.removeItem('carrito');

  this.router.navigate(['/catalogo']);
}

    // =========================
  // RESEÑAS
  // =========================

  loadReviews(): void {
  console.log('Consultando reseñas...');

  this.api.getReviews().subscribe({
    next: (resp: any) => {
      console.log('Respuesta del servidor:', resp);

      this.resenas = resp.resenas || [];

      console.log('Reseñas cargadas:', this.resenas);

      this.cdr.detectChanges();
    },
    error: (err) => {
      console.error('Error al cargar reseñas:', err);
      alert(err.error?.mensaje || 'No se pudieron cargar las reseñas');
    }
  });
}

toggleResenas(productoId: string): void {
  this.productoResenaExpandido =
    this.productoResenaExpandido === productoId
      ? null
      : productoId;

  this.nuevoComentarioResena = '';
}

resenasDeProducto(productoId: string): any[] {
  return this.resenas.filter(
    resena => resena.producto?._id === productoId
  );
}

  publicarResena(productoId: string): void {
  const comentario = this.nuevoComentarioResena.trim();

  if (!comentario) {
    alert('Escribe un comentario antes de publicar.');
    return;
  }

  if (comentario.length < 3 || comentario.length > 500) {
    alert('El comentario debe tener entre 3 y 500 caracteres.');
    return;
  }

  this.api.createReview({
    producto: productoId,
    comentario: comentario
  }).subscribe({
    next: (resp: any) => {
      alert(resp.mensaje || 'Reseña publicada correctamente.');

      this.nuevoComentarioResena = '';
      this.loadReviews();
    },
    error: (error: any) => {
      alert(
        error.error?.mensaje ||
        'No se pudo publicar la reseña. Recuerda que debes haber comprado el producto.'
      );
    }
  });
}

  eliminarResena(id: string) {
    if (!confirm('¿Estás seguro de eliminar esta reseña?')) {
      return;
    }

    this.api.deleteReview(id).subscribe({
      next: () => {
        alert('Reseña eliminada correctamente.');
        this.loadReviews();
      },
      error: (error: any) => {
        alert(error.error?.msg || 'No se pudo eliminar la reseña.');
      }
    });
  }

}
