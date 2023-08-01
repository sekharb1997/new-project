import { Component, EventEmitter, OnInit, Output, ViewChild } from "@angular/core";
import { FormBuilder, FormGroup } from '@angular/forms';
import { LookupService, MessageService } from 'projects/common/src/lib';
import { Exam, Subject, Category } from 'models';
import { AssessmentService } from '@academic-core';

@Component({
    selector: 'student-evaluation-setting-filter',
    templateUrl: "./student-evaluation.component.html",
    styleUrls: ["student-evaluation.component.scss"],
})
export class StudentEvaluationFilterComponent implements OnInit {

    @Output()
    reportClick: EventEmitter<Record<string, any>> = new EventEmitter();
    frmRequest: FormGroup;
    editable: boolean = false;
    examList: Exam[] = [];
    examinationFilled: number = 0;
    areaList: any[] = [
        { id: "Scholastic", value: "Scholastic" },
        { id: "Co-Scholastic", value: "CoScholastic" },
    ];
    subjectsList: Subject[] = [];
    skills: Category[] = [];
    error: string;

    constructor(private formBuilder: FormBuilder, private assessmentService: AssessmentService,
        private lookupService: LookupService,
        private messageService: MessageService,) {
        this.createForm();
    }



    ngOnInit() {
    }

    private createForm() {
        this.frmRequest = this.formBuilder.group({
            classroomId: [null],
            value: [""],
            examId: [null],
            examination: [null],
            area: [null],
            skills: [null],
            subject: [null],
        });
    }

    get classroomId() {
        return this.frmRequest.get("classroomId").value;
    }

    get value() {
        return this.frmRequest.get("value").value;
    }

    classroomChanged(item: number) {
        this.frmRequest.patchValue({
            classroomId: item,
            examId: null,
            examination: null,
            area: null,
            skills: null,
            subject: null
        });
        this.skills = [];
        this.examinationFilled = 0;
        if (this.value && this.value != 'Marks Entry') {
            this.getExamination();
        }
    }

    examinationChanged(item: any) {
        this.frmRequest.patchValue({
            examination: item,
            area: null,
            skills: null,
            subject: null
        });
        this.skills = [];
        let examinationFilled = 0;
        if (item.tests && item.tests.length) {
            examinationFilled = item.tests.length;
        } else if (item.exams && item.exams.length) {
            examinationFilled = item.exams.length;
        }
        this.examinationFilled = examinationFilled;
    }

    areaChangeEvent() {
        this.frmRequest.patchValue({
            skills: null,
            subject: null
        });
        this.skills = [];
        if (this.frmRequest.value.area === 'Scholastic') {
            this.getSubjects();
        } else if (this.frmRequest.value.area === 'CoScholastic') {
            this.getSkills();
        }
    }

    private getSubjects() {
        const data = {
            classroomId: this.frmRequest.value.classroomId,
            subjectId: this.frmRequest.value.subject,
            area: this.frmRequest.value.area,
        };
        this.assessmentService.getSubjectsByClassroomId(data).subscribe((res: Subject[]) => {
            this.subjectsList = res;
        }, error => {
            this.subjectsList = [];
            this.error = error;
            this.messageService.error(error?.error?.status,error?.error?.message, 'Error');
        });
    }

    subjectChangeEvent() {
        this.frmRequest.patchValue({
            skills: null
        });
        this.skills = [];
        if (this.frmRequest.value.subject) {
            this.getSkills();
        }
    }

    private getSkills() {
        const data = {
            classroomId: this.frmRequest.value.classroomId,
            subject: this.frmRequest.value.subject,
            area: this.frmRequest.value.area
        }
        this.lookupService.getSkills(data).subscribe((result: Category[]) => {
            this.skills = result;
        }, error => {
            this.skills = [];
        })
    }

    skillChanged(items: number[]) {
        this.frmRequest.patchValue({
            skills: items
        });
    }

    private getExamination() {
        this.lookupService.getExamination(this.frmRequest.value.classroomId).subscribe((result: Exam[]) => {
            this.examList = result;
        }, error => {
            this.examList = [];
            this.messageService.error(error?.error?.status,error?.error?.message, 'Error');
        })
    }

    classroomChangeEvent(item: number) {
        this.frmRequest.get("classroomId").setValue(item)
    }

    generateReport() {
        if (this.frmRequest.invalid) {
            return;
        }
        const formValue = this.frmRequest.value;
        this.reportClick.emit({
            value: formValue.value,
            classroomId: formValue.classroomId,
            examId: formValue.examId,
            //examination: formValue.examination,
            examinationString: formValue.examination ? JSON.stringify(formValue.examination) : undefined,
            area: formValue.area,
            skills: formValue.skills,
            subject: formValue.subject
        });
    }

    makeEditable() {
        this.editable = true;
    }

    makeDisabled() {
        this.editable = false;
    }

    filledTableChanged(length) {
    }

}
