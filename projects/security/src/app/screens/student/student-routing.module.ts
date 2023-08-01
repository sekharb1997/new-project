import { Routes, RouterModule } from '@angular/router';
import { NgModule } from '@angular/core';
import { StudentComponent } from './student.component';
import { StudentListComponent } from './list/list.component';
import { StudentSearchBoxComponent } from './search-box/search-box.component';
import { SecurityRoleComponent } from './security-role/security-role.component';
import { AddRolePopupComponent } from './security-role/add-role-popup/add-role-popup.component';
import { RoleConfigurationComponent } from './security-role/role-configuration/role-configuration.component';

const routes: Routes = [
    {
        path: '',
        component: StudentComponent,
        children: [
            { path: '', redirectTo: 'list', pathMatch: 'full' },
            { path: 'list', component: StudentListComponent },
            { path: 'security-role', component: SecurityRoleComponent },
        ],
    },
];

@NgModule({
    imports: [RouterModule.forChild(routes)],
    exports: [RouterModule],
})
export class StudentRoutingModule { }

export const StudentRoutingComponents = [
    StudentComponent,
    StudentListComponent,
    StudentSearchBoxComponent,
    SecurityRoleComponent,
    AddRolePopupComponent,
    RoleConfigurationComponent
];

export const StudentEntryComponents = [StudentSearchBoxComponent];
