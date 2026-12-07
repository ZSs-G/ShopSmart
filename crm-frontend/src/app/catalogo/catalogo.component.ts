
import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { ApiService } from '../core/services/api';

@Component({
  selector: 'app-catalogo',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './catalogo.component.html',
  styleUrl: './catalogo.component.css'
})
export class CatalogoComponent implements OnInit {

  productos: any[] = [];
  categorias: any[] = [];
  resenas: any[] = [];

  categoriaFiltro = '';
  productoResenaExpandido: string | null = null;

  cargando = true;
  errorCarga = false;

  constructor(
    private api: ApiService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.cargarCatalogo();
  }

  cargarCatalogo(): void {
    this.cargando = true;
    this.errorCarga = false;

    this.api.getProducts().subscribe({
      next: (resp: any) => {
        this.productos = resp.productos || [];
        this.cargando = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('Error al cargar productos:', err);
        this.cargando = false;
        this.errorCarga = true;
        this.cdr.detectChanges();
      }
    });

    this.api.getCategories().subscribe({
      next: (resp: any) => {
        this.categorias = resp.categorias || [];
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('Error al cargar categorías:', err);
      }
    });

    this.api.getReviews().subscribe({
      next: (resp: any) => {
        this.resenas = resp.resenas || [];
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('Error al cargar reseñas:', err);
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

  toggleResenas(productoId: string): void {
    this.productoResenaExpandido =
      this.productoResenaExpandido === productoId
        ? null
        : productoId;
  }

  resenasDeProducto(productoId: string): any[] {
    return this.resenas.filter(
      resena => resena.producto?._id === productoId
    );
  }
}
