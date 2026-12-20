import {Component,Input,Output,EventEmitter} from '@angular/core';
@Component({selector:'confirm-delete',standalone:true,template:`
<div class="alert alert-danger">Delete this record permanently?
<button class="btn btn-danger" (click)="answer.emit(true)">Delete</button>
<button class="btn" (click)="answer.emit(false)">Keep</button></div>`})
export class Confirm {@Output() answer=new EventEmitter<boolean>()}
