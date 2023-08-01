import { NgModule } from '@angular/core';
import { SecureRoutingModule, SecureComponents } from './secure-routing.module';
import { SharedModule } from '../shared';

@NgModule({
    declarations: [
        SecureComponents
    ],
    imports: [
        SecureRoutingModule,
        SharedModule,
    ],
})
export class SecureModule { }
