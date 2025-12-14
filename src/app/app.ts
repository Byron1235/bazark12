import { Component, OnInit } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { CommonModule } from '@angular/common';
import { ProductosComponent } from './productos/productos';

@Component({
  selector: 'app-root',
  imports:[RouterOutlet, ProductosComponent, CommonModule],
  templateUrl: './app.html',
})
export class App implements OnInit {


  constructor() {}

  ngOnInit() {}

}
