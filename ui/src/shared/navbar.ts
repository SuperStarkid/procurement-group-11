import {Component} from '@angular/core';
import {CommonModule} from '@angular/common';
import {RouterLink,RouterLinkActive} from '@angular/router';
import {modules} from '../catalog';

@Component({selector:'desk-navbar',standalone:true,imports:[CommonModule,RouterLink,RouterLinkActive],template:`
<nav><strong>Foundry</strong><a routerLink="/" routerLinkActive="active" [routerLinkActiveOptions]="{exact:true}">Dashboard</a>
<a *ngFor="let m of modules" [routerLink]="'/'+m.path" routerLinkActive="active">{{m.name}}s</a></nav>
`})
export class Navbar { modules=modules; }
