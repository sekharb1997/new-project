import { NgModule } from '@angular/core';
import { HttpClientModule } from '@angular/common/http';
import { ToastrModule } from 'ngx-toastr';

@NgModule({
    imports: [
        HttpClientModule,
        ToastrModule.forRoot({
            preventDuplicates: true,
        })
    ],
    providers: [
    ]
})
export class CoreModule { }
