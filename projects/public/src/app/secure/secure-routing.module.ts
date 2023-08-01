import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { AppsComponent } from './apps/apps.component';
import { HeaderBarComponent } from './layout';
import { SecureComponent } from './secure.component';

const routes: Routes = [{
    path: '',
    component: SecureComponent,
    children: [
        { path: '', pathMatch: 'full', redirectTo: 'apps' },
        { path: 'apps', component: AppsComponent }
    ]
}];

@NgModule({
    imports: [RouterModule.forChild(routes)],
    exports: [RouterModule]
})
export class SecureRoutingModule { }

export const SecureComponents = [
    SecureComponent, AppsComponent, HeaderBarComponent
]
