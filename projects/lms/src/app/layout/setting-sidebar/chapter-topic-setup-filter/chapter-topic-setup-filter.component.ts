import {Component, EventEmitter, OnInit, Output} from '@angular/core';
import {FormBuilder, FormGroup, Validators} from "@angular/forms";
import {LookupService} from "../../../../../../common/src/lib/service";
import {AssessmentService} from "@academic-core";

@Component({
  selector: 'app-chapter-topic-setup-filter',
  templateUrl: './chapter-topic-setup-filter.component.html',
  styleUrls: ['./chapter-topic-setup-filter.component.scss']
})
export class ChapterTopicSetupFilterComponent implements OnInit {

    @Output() reportClick: EventEmitter<Record<string, any>> = new EventEmitter();
    frmRequest: FormGroup;
    academicYears: string[] = [];
    subjectsList: any[];

    constructor(private formBuilder: FormBuilder,
                private lookupService: LookupService,
                private assessmentService: AssessmentService) {
        this.createForm();
    }



    ngOnInit() {
        this.getAcademicData();
    }

    private createForm() {
        this.frmRequest = this.formBuilder.group({
            classroomId: [null, Validators.required],
            subjectId: [null, Validators.required]
        });
    }

    classroomChangeEvent(item: number) {
        this.frmRequest.get("classroomId").setValue(item);
        this.getSubjects();
    }

    generateReport() {
        if (this.frmRequest.invalid) {
            return;
        }
        const formValue = this.frmRequest.value;
        this.reportClick.emit({
            classroomId: formValue.classroomId,
            subjectId: formValue.subjectId
        });
    }


    private getAcademicData() {
        this.lookupService.getAcademicYears().subscribe(
            (result) => {
                this.academicYears = result;
            },
            (error) => {
                this.academicYears = [];
            }
        );
    }

    private getSubjects() {
        const data = {
            classroomId: this.frmRequest.value.classroomId,
        };
        this.assessmentService.getSubjectsByClassroomId(data).subscribe((res) => {
            if (res && res.length > 0) {
                this.subjectsList = res;
            } else {
                this.subjectsList = [];
            }
        }, err => {
            this.subjectsList = [];
        });
    }

}
