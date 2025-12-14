import { Injectable } from '@angular/core';
import { DbService } from '../service/electron-db';

@Injectable({ providedIn: 'root' })
export class Productos {

  constructor(private db: DbService) { }

  getAll() {
    return this.db.query("SELECT * FROM productos ORDER BY id");
  }

  create(p: any) {
    return this.db.run(
      "INSERT INTO productos (articulo, compra, venta, disponibilidad, categoria) VALUES (?,?,?,?,?)",
      [p.articulo, p.compra, p.venta, p.disponibilidad ? 1:0, p.categoria]
    );
  }

  update(p: any) {
    return this.db.run(
      `UPDATE productos 
       SET articulo=?, compra=?, venta=?, disponibilidad=?, categoria=?
       WHERE id=?`,
      [p.articulo, p.compra, p.venta, p.disponibilidad ? 1:0, p.categoria, p.id]
    );
  }

  toggleDisponibilidad(id: number, value: boolean){
    return this.db.run(
      'UPDATE productos SET disponibilidad=? WHERE id=?',
      [value ? 1:0, id]
    );
  }

  delete(id: number) {
    return this.db.run("DELETE FROM productos WHERE id=?", [id]);
  }
}
