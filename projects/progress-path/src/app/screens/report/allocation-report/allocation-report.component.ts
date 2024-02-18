import { Component, OnInit } from "@angular/core";
import { ProgressPathService } from "../../../core/service/progress-path.service";
import { FormBuilder, FormGroup, Validators } from "@angular/forms";
import { ActivatedRoute } from "@angular/router";
import { ExcelExportService, LookupService, CommonUtility } from 'projects/common/src/lib';

@Component({
    selector: "allocation-report",
    templateUrl: './allocation-report.component.html',
    styleUrls: ['./allocation-report.component.scss']
})
export class AllocationReportComponent implements OnInit {
    allDepartments: any = [];
    allocationForm: FormGroup;
    allSprints: any = [];
    allocationData: any = [];
    columnMetaInfo: any[] = [];

    constructor(private progressPathService: ProgressPathService,
        private formBuilder: FormBuilder,
        private activatedRoute: ActivatedRoute,
        private exportService: ExcelExportService) {
        this.createForm();
    }
    ngOnInit(): void {
        this.getDepartments();
        this.getQueryData();
    }

    private getQueryData() {
        this.activatedRoute.queryParams.subscribe(result => {
            this.setFormData(result);
        })
    }

    private setFormData(params) {
        this.getSprintsByDepartment(params.department);
        this.allocationForm.patchValue({
            department: params.department,
            sprintId: parseInt(params.sprintId.toString())
        });
        this.getAllocationReport();
    }

    getDepartments() {
        this.progressPathService.getDepartments().subscribe((response) => {
            this.allDepartments = response;
        });
    }

    createForm() {
        this.allocationForm = this.formBuilder.group({
            department: [null, Validators.required],
            sprintId: [null, Validators.required]
        })
    }

    getSprintsByDepartment(data: any) {
        this.resetSprint();
        this.progressPathService.getAllSprintsData(data).subscribe((res) => {
            this.allSprints = res;
        })
    }

    getAllocationReport() {
        this.allocationData = [];
        const object = this.allocationForm.value;
        const department = this.allocationForm.get('department').toString();
        this.progressPathService.getAllocationReport(object.sprintId, object.department).subscribe((response) => {
            this.allocationData = response;
        })
    }

    private resetSprint() {
        this.allSprints = [];
        this.allocationForm.get('sprintId').patchValue(null);
    }

    download() {
        const columnMetaInfo = [];
        if (this.allocationData?.length && this.allocationData[0]) {
            for (const property in this.allocationData[0]) {
                columnMetaInfo.push({
                    columnName: property,
                    displayName: property,
                    isVisible: true
                });
            }
        }
        debugger;
        const data = CommonUtility.exportExcelDataGenerator(this.allocationData, columnMetaInfo);
        this.exportService.exportAsExcelFile(data, "Allocation Report");
    }

}