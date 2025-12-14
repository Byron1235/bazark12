import { Component, OnInit } from '@angular/core';
import { Productos } from '../service/productos';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-productos',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './productos.html',
  styleUrls: ['./productos.css']
})
export class ProductosComponent implements OnInit {

  // =========================
  // DATOS Y MODELOS
  // =========================
  editandoId: number | null = null;
  productoEditando: any = null;
  productos: any[] = [];
  filtrados: any[] = [];
  paginaActualProductos: any[] = [];

  categoriasFiltradas: string[] = []

  buscar: string = "";
  categoriaSeleccionada: string = "";
  categorias: string[] = [];

  nuevo: any = this.resetProducto();

  hojas: any[] = [];

  // PAGINACIÓN
  pagina: number = 1;
  porPagina: number = 20;
  totalPaginas: number = 1;
  saving: boolean = false;


  constructor(private ps: Productos) { }

  ngOnInit() {
    this.cargarProductos();
    this.generarHojas();
  }

  // =========================
  // PRODUCTO BASE
  // =========================

  resetProducto() {
    return {
      id: null,
      articulo: '',
      compra: 0,
      venta: 0,
      disponibilidad: 0,
      categoria: ''
    };
  }

  // =========================
  // CARGA DE PRODUCTOS
  // =========================
  cargarProductos() {
    this.ps.getAll().then((rows: any[]) => {

      console.log("ROWS:", rows);        // 👈 PRIMERA PRUEBA

      rows.forEach(r => {
        r._mostrarCompra = false;
        r._mostrarGanancia = false;
      });

      this.productos = rows;
      console.log("PRODUCTOS:", this.productos); // 👈 SEGUNDA PRUEBA

      this.filtrados = rows;

      this.extraerCategorias();           // ← se ejecuta aquí

      console.log("CATEGORIAS DESPUÉS:", this.categorias); // 👈 TERCERA PRUEBA

      this.actualizarPaginacion();
    });
  }


  extraerCategorias() {
    this.categorias = [
      ...new Set(
        this.productos
          .map(p => this.normalizar(p.categoria))
          .filter(Boolean)
      )
    ];
  }

  agregarProductoFinal() {

    const nuevaCat = this.normalizar(this.nuevo.categoria);
    const existe = this.categorias.some(c =>
      this.normalizar(c) === nuevaCat
    );



    if (!existe) {
      this.categorias.push(this.nuevo.categoria.trim());
    }

    this.nuevo.disponibilidad = this.nuevo.disponibilidad ? 1 : 0;

    this.ps.create(this.nuevo).then(() => {
      this.nuevo = this.resetProducto();
      this.cargarProductos();
    });
  }

  // =========================
  // AGREGAR
  // =========================
  async agregar() {

    const pass = await (window as any).auth.pedirPass();

    if (!pass) {
      alert('Operacion cancelada');
      return;
    } else if (pass !== '3290') {
      alert('Credencial incorrecta');
      return;
    }

    this.agregarProductoFinal();
  }

  // =========================
  // EDITAR
  // =========================
  async editar(p: any) {
    const pass = await (window as any).auth.pedirPass();

    if (!pass) {
      alert('Operacion cancelada');
      return;
    } else if (pass !== '3290') {
      alert('Credencial incorrecta');
      return;
    }

    this.editarFinal(p);
  }

  editarFinal(p: any) {
    this.editandoId = p.id;
    this.productoEditando = { ...p }; // copia del producto
  }

  actualizar() {
    this.productoEditando.disponibilidad = Number(this.productoEditando.disponibilidad);
    this.ps.update(this.productoEditando).then(() => {
      this.editandoId = null;        // salir de modo edición
      this.productoEditando = null;
      this.cargarProductos();
    });
  }

  cancelarEdicion() {
    this.editandoId = null;
    this.productoEditando = null;
  }

  // =========================
  // DISPONIBILIDAD
  // =========================
  cambiarDisponibilidad(p: any) {
    const nuevo = p.disponibilidad === 1 ? 0 : 1;

    this.ps.toggleDisponibilidad(p.id, nuevo === 1).then(() => {
      p.disponibilidad = nuevo;
    });
  }

  // =========================
  // ELIMINAR
  // =========================
  eliminar(id: number) {
    this.ps.delete(id).then(() => this.cargarProductos());
  }

  normalizar(text: string) {
    return (text || "")
      .normalize("NFD")                     // separa letras y tildes
      .replace(/[\u0300-\u036f]/g, "")      // elimina tildes
      .toLowerCase()                        // minúsculas
      .trim()                               // quita espacios al principio y final
      .replace(/\s+/g, " ");                // reemplaza múltiples espacios por uno
  }



  // =========================
  // FILTRO + CATEGORÍA
  // =========================
  filtrar() {
    const texto = this.normalizar(this.buscar);
    const categoria = this.normalizar(this.categoriaSeleccionada);

    this.filtrados = this.productos.filter(p => {

      const art = this.normalizar(p.articulo);
      const cat = this.normalizar(p.categoria);

      const coincideTexto =
        art.includes(texto) ||
        String(p.id).includes(texto);

      const coincideCategoria =
        !categoria || cat === categoria;

      return coincideTexto && coincideCategoria;
    });

    this.pagina = 1;
    this.actualizarPaginacion();
  }


  // Filtrar categorias de input de seleccion para formulario

  filtrarCategoriasInput() {
    const texto = this.normalizar(this.nuevo.categoria);

    if (!texto) {
      this.categoriasFiltradas = [];
      return;
    }

    this.categoriasFiltradas = this.categorias.filter(c =>
      this.normalizar(c).includes(texto)
    );
  }

  // =========================
  // PAGINACIÓN
  // =========================
  actualizarPaginacion() {
    this.totalPaginas = Math.ceil(this.filtrados.length / this.porPagina);

    const inicio = (this.pagina - 1) * this.porPagina;
    const fin = inicio + this.porPagina;

    this.paginaActualProductos = this.filtrados.slice(inicio, fin);
  }

  paginaAnterior() {
    if (this.pagina > 1) {
      this.pagina--;
      this.actualizarPaginacion();
    }
  }

  paginaSiguiente() {
    if (this.pagina < this.totalPaginas) {
      this.pagina++;
      this.actualizarPaginacion();
    }
  }
  irAPagina() {
    if (this.pagina >= 1 && this.pagina <= this.totalPaginas) {
      this.actualizarPaginacion();
    } else {
      // Opcional: corregir automáticamente si se pasa

      this.pagina = 1;
      this.actualizarPaginacion();
    }
  }


  // =========================
  // HOJAS (COSMÉTICO)
  // =========================
  generarHojas() {
    this.hojas = Array.from({ length: 20 }).map(() => ({
      left: Math.random() * 100,
      size: 20 + Math.random() * 40,
      duracion: 6 + Math.random() * 6,
      retraso: Math.random() * 5,
      offsetY: Math.random() * 100 - 50,
      opacidad: 0.15 + Math.random() * 0.35
    }));
  }

  // =========================
  // GANANCIA
  // =========================
  ganancia(p: any) {
    return p.venta - p.compra;
  }
}
