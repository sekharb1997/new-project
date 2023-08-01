import {Component, EventEmitter, OnInit, Output} from '@angular/core';
import {FormBuilder, FormGroup, Validators} from "@angular/forms";
import {ProfileType} from "../../../../../../model/enum/ProfileType";
import {LookupCategory} from "models";
import {LookupService} from "../../../../../../common/src/lib";

@Component({
    selector: 'biometric-user-mapping-filter',
    templateUrl: './biometric-user-mapping-filter.component.html',
    styleUrls: ['./biometric-user-mapping-filter.component.scss']
})
export class BiometricUserMappingFilterComponent implements OnInit {

    profileTypeOptions: string[] = [ProfileType.Employee, ProfileType.Student];
    profileType: string = ProfileType.Student;
    employeeProfileType: string = ProfileType.Employee;
    studentProfileType: string = ProfileType.Student;
    departmentOptions: any[] = [];
    department: any;
    classroomId: any;
    @Output()
    reportClick: EventEmitter<Record<string, any>> = new EventEmitter();

    frmRequest: FormGroup;

    constructor(private formBuilder: FormBuilder, private lookupService: LookupService) {
        this.createForm();
    }

    ngOnInit() {
        this.getDepartmentOptions();
    }

    private getDepartmentOptions() {
        this.lookupService.lookup(LookupCategory.Department).subscribe((x) => {
            this.departmentOptions = x;
        });
    }

    private createForm() {
        this.frmRequest = this.formBuilder.group({
            profileType: [this.profileType, [Validators.required]],
            classroomId: [null],
            department: [this.department]
        });
    }

    classroomChangeEvent(item: number) {
        this.frmRequest.get("classroomId").setValue(item)
    }

    addSetup() {
        if (this.frmRequest.invalid) {
            return;
        }
        const formValue = this.frmRequest.value;
        this.reportClick.emit({
            classroomId: formValue.classroomId,
            profileType: formValue.profileType,
            department: formValue.department
        });
    }

}
