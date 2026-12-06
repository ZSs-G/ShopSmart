
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class ApiService {

  private API_URL = environment.apiUrl;

  constructor(private http: HttpClient) {}

  // ===== USERS =====

  // Consultar usuarios
  getUsers(): Observable<any> {
    return this.http.get(`${this.API_URL}/usuarios`);
  }

  // Crear usuario
  createUser(data: any): Observable<any> {
    return this.http.post(`${this.API_URL}/usuarios`, data);
  }

  // Actualizar usuario
  updateUser(id: string, data: any): Observable<any> {
    return this.http.put(`${this.API_URL}/usuarios/${id}`, data);
  }

  // Eliminar usuario
  deleteUser(id: string): Observable<any> {
    return this.http.delete(`${this.API_URL}/usuarios/${id}`);
  }

  // ===== AUTH =====

  // Iniciar sesión
  login(data: any): Observable<any> {
    return this.http.post(`${this.API_URL}/auth/login`, data);
  }

  // Registrar usuario
  register(data: any): Observable<any> {
  return this.http.post(`${this.API_URL}/auth/register`, data);
 }


  // ===== PRODUCTOS =====

  // Consultar catálogo
  getProducts(): Observable<any> {
    return this.http.get(`${this.API_URL}/productos`);
  }

  // Crear producto (administrador)
  createProduct(data: any): Observable<any> {
    return this.http.post(`${this.API_URL}/productos`, data);
  }

  // Actualizar producto (administrador)
  updateProduct(id: string, data: any): Observable<any> {
    return this.http.put(`${this.API_URL}/productos/${id}`, data);
  }

  // Eliminar producto (administrador)
  deleteProduct(id: string): Observable<any> {
    return this.http.delete(`${this.API_URL}/productos/${id}`);
  }


  // ===== CATEGORÍAS =====

  getCategories(): Observable<any> {
    return this.http.get(`${this.API_URL}/categorias`);
  }

  createCategory(data: any): Observable<any> {
    return this.http.post(`${this.API_URL}/categorias`, data);
  }

  updateCategory(id: string, data: any): Observable<any> {
    return this.http.put(`${this.API_URL}/categorias/${id}`, data);
  }

  deleteCategory(id: string): Observable<any> {
    return this.http.delete(`${this.API_URL}/categorias/${id}`);
  }

  // PEDIDOS
createOrder(data: any) {
  return this.http.post(`${this.API_URL}/pedidos`, data);
}

getOrders() {
  return this.http.get(`${this.API_URL}/pedidos`);
}

// PAGOS
getPayments() {
  return this.http.get(`${this.API_URL}/pedidos/pagos`);
}

  // =========================
  // RESEÑAS
  // =========================

  getReviews() {
    return this.http.get(`${this.API_URL}/resenas`);
  }

  createReview(data: any) {
    return this.http.post(`${this.API_URL}/resenas`, data);
  }

  deleteReview(id: string) {
    return this.http.delete(`${this.API_URL}/resenas/${id}`);
  }

}
