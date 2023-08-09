import { NgModule } from '@angular/core';
import { HeaderBarComponent } from './header-bar/header-bar.component';
import { SharedModule } from '../shared/shared.module';
import { SettingSideBarComponent } from './setting-sidebar';
import { AccordionModule } from 'ngx-bootstrap/accordion';
import { ChapterSetupFilterComponent } from './setting-sidebar/chapter-setup-filter/chapter-setup-filter.component';

const shared = [HeaderBarComponent, SettingSideBarComponent, ChapterSetupFilterComponent];

@NgModule({
    declarations: [
        ...shared
    ],
    imports: [
        SharedModule,
        AccordionModule.forRoot(),
    ],
    exports: [
        ...shared
    ]
})
export class LayoutModule { }
