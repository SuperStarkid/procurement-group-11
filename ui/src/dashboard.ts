import {Component} from '@angular/core';
import {CommonModule} from '@angular/common';
import {RouterLink} from '@angular/router';
import {PageState} from './shared/page-state';

@Component({standalone:true,imports:[CommonModule,RouterLink],templateUrl:'./dashboard.html'})
export class Dashboard extends PageState {}
