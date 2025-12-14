import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class DbService {

  // SELECT → db.all()
  query(query: string, params: any[] = []) {
    return (window as any).api.queryDB(query, params);
  }

  // INSERT / UPDATE / DELETE → db.run()
  run(query: string, params: any[] = []) {
    return (window as any).api.runDB(query, params);
  }

  // Obtener todos los productos
  getProductos() {
    return this.query("SELECT * FROM productos ORDER BY id ASC");
  }

  // Crear un producto
  addProducto(nombre: string, precio: number) {
    return this.run(
      "INSERT INTO productos (nombre, precio) VALUES (?, ?)",
      [nombre, precio]
    );
  }

  // Editar producto
  updateProducto(id: number, nombre: string, precio: number) {
    return this.run(
      "UPDATE productos SET nombre = ?, precio = ? WHERE id = ?",
      [nombre, precio, id]
    );
  }

  // Eliminar producto
  deleteProducto(id: number) {
    return this.run(
      "DELETE FROM productos WHERE id = ?",
      [id]
    );
  }
}
