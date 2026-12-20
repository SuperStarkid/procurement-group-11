import 'zone.js';
import {provideZoneChangeDetection,Component} from '@angular/core';
import {bootstrapApplication} from '@angular/platform-browser';
import {provideHttpClient} from '@angular/common/http';
import {RouterOutlet,provideRouter} from '@angular/router';
import {Navbar} from './shared/navbar';
import {routes} from './routes';

@Component({selector:'desk-root',standalone:true,imports:[Navbar,RouterOutlet],
 template:'<desk-navbar/><main><small>OPERATIONS &nbsp; / &nbsp; PROCUREMENT</small><router-outlet/></main>'})
class Shell {}
bootstrapApplication(Shell,{providers:[provideZoneChangeDetection(),provideHttpClient(),provideRouter(routes)]});
