import { BrowserModule } from '@angular/platform-browser';
import { NgModule } from '@angular/core';

import { AppRoutingModule } from './app-routing.module';
import { AppComponent } from './app.component';
import { ValidateComponent } from './validate/validate.component';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { SweetAlert2Module } from '@sweetalert2/ngx-sweetalert2';
import { AppCommonModule, AppConfigModule, AuthInterceptor, ResponseInterceptor } from 'projects/common/src/public-api';
import { CoreModule, PublicAPI, APIConstant } from '@school-core';
import { HTTP_INTERCEPTORS } from '@angular/common/http';
import { ClassSectionCreationComponent } from './screens/class-section/class-section-creation/class-section-creation.component';

@NgModule({
  declarations: [
    AppComponent,
    ValidateComponent,
    ClassSectionCreationComponent
  ],
  imports: [
    BrowserModule,
    BrowserAnimationsModule,
    AppRoutingModule,
    SweetAlert2Module.forRoot(),
    AppCommonModule,
    CoreModule,
    AppConfigModule.forRoot({
      publicAPIs: PublicAPI,
      apiPath: APIConstant.basePath
    }),
  ],
  providers: [
    {
      provide: HTTP_INTERCEPTORS,
      useClass: AuthInterceptor,
      multi: true,
    },

    {
      provide: HTTP_INTERCEPTORS,
      useClass: ResponseInterceptor,
      multi: true,
    },
  ],
  bootstrap: [AppComponent]
})
export class AppModule { }
