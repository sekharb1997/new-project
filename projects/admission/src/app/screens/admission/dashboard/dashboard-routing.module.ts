import { Routes, RouterModule } from "@angular/router";
import { NgModule } from "@angular/core";
import { AdmissionDashboardComponent } from "./dashboard.component";
import { AdmissionEnquiryDetailsComponent } from "./enquiry-details/enquiry-details.component";
import { ContactDetailsComponent } from "./contact-details/contact-details.component";
import { AdmissionNotesComponent } from './notes/notes.component';
import { AddEditNoteComponent } from "./notes/add-edit/add-edit.component";
import { AdmissionMakePaymentComponent } from "./make-payment/make-payment.component";
import { EnquirySingleHeadComponent } from "./enquiry-single-head/enquiry-single-head.component";

const routes: Routes = [
    {
        path: "",
        component: AdmissionDashboardComponent,
        children: [
            { path: "", redirectTo: "enquiry-details", pathMatch: "full" },
            { path: "notes", component: AdmissionNotesComponent },
            { path: "enquiry-details", component: AdmissionEnquiryDetailsComponent },
            { path: "contact-details", component: ContactDetailsComponent },
        ],
    },
];

@NgModule({
    imports: [RouterModule.forChild(routes)],
    exports: [RouterModule],
})
export class AdmissionDashboardRoutingModule { }

export const AdmissionDashboardRoutingComponents = [
    AdmissionDashboardComponent,
    AdmissionEnquiryDetailsComponent,
    AdmissionNotesComponent,
    ContactDetailsComponent
];


export const AdmissionDashboardEntryComponents = [AddEditNoteComponent, AdmissionMakePaymentComponent, EnquirySingleHeadComponent]