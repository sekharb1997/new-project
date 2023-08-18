import { Component, OnInit } from "@angular/core";
import { BsModalRef } from "ngx-bootstrap/modal";
import { Subject } from "rxjs";
import { FormGroup, FormBuilder, Validators } from "@angular/forms";
import { SchoolSubject } from "models";
import { SubjectSetupService } from "@academic-core";

@Component({
    templateUrl: "./quick-setup-popup.component.html",
    styleUrls: ["quick-setup-popup.component.scss"],
})
export class SubjectQuickSetupComponent implements OnInit {

    subjectSetup: any = {};
    onClose: Subject<boolean> = new Subject();
    frmSubjectSetup: FormGroup;
    isFormSubmitted: boolean;

    error: string;
    isEditMode: boolean;
    nextDisplayOrder: number;
    additionalSubjects: any = [];
    selectedSubjects:any

    constructor(
        private formBuilder: FormBuilder,
        private bsModalRef: BsModalRef,
        private subjectSetupService: SubjectSetupService,
    ) {
        
    }

    ngOnInit(): void {
        const request = {boardName : 'CBSE'};
        this.subjectSetupService.getDefaultSubjects(request).subscribe((response) => {
            this.additionalSubjects = response;
            console.log( this.additionalSubjects)
        });
        
        console.log(this.selectedSubjects)

    }


    close() {
        this.bsModalRef.hide();
    }

    save(modal)
    {
        
    }

}