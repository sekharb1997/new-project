import { NgModule } from '@angular/core';
import { HeaderBarComponent } from './header-bar/header-bar.component';
import { SharedModule } from '../shared/shared.module';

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
