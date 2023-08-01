import { NgModule } from '@angular/core';
import { SharedModule } from '../shared/shared.module';
import { HeaderBarComponent } from './header-bar/header-bar.component';

const shared = [HeaderBarComponent];

@NgModule({
    declarations: [
        ...shared
    ],
    imports: [
        SharedModule,
    ],
    exports: [
        ...shared
    ]
})
export class LayoutModule { }
