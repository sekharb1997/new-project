import { Routes, RouterModule } from '@angular/router';
import { NgModule } from '@angular/core';
import { ScreensComponent } from './screens.component';
import { AuthGuard } from 'projects/common/src/public-api';
import { DocumentTemplateSetupComponent } from './document-template-setup/list/list.component';

const routes: Routes = [
    {
        path: '',
        canActivate: [AuthGuard],
        component: ScreensComponent,
        children: [
            { path: "", redirectTo: "student-document", pathMatch: "full" },
            {
                path: "student-document",
                loadChildren: () => import("./student-document/student-document.module").then(m => m.StudentDocumentModule),
            },
            { path: 'document-template/list', component: DocumentTemplateSetupComponent },
        ],
    },
];

@NgModule({
    imports: [RouterModule.forChild(routes)],
    exports: [RouterModule],
})
export class ScreensRoutingModule { }

export const ScreensComponents = [ScreensComponent, DocumentTemplateSetupComponent];

export const ScreensEntryComponents = [];
