import { NgModule } from '@angular/core';
import { HeaderBarComponent } from './header-bar/header-bar.component';
import { SharedModule } from '../shared/shared.module';
import { SettingsBarComponent } from './settings-bar/settings-bar.component';


const shared = [HeaderBarComponent,SettingsBarComponent];

@NgModule({
    declarations: [
        ...shared,
       
    ],
    imports: [
        SharedModule,
    ],
    exports: [
        ...shared
    ]
})
export class LayoutModule { }
