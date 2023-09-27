import { Component, EventEmitter, OnInit, Output } from "@angular/core";
import { FormBuilder, FormGroup, Validators } from "@angular/forms";
import { ProgressPathService } from "../../../core/service/progress-path.service";

@Component({
    selector: 'allocation-report-filter',
    templateUrl: './allocation-report-filter.component.html',
    styleUrls: ['./allocation-report-filter.component.scss']
  })
export class AllocationReportFilterComponent implements OnInit
{
    @Output()reportClick: EventEmitter<Record<string, any>> = new EventEmitter();
    allocationForm: FormGroup;
    allDepartments: any =[];
    allSprints:any = [];
    constructor(private progressPathService : ProgressPathService,
        private formBuilder : FormBuilder)
    {
        this.createForm();
    }
    
    ngOnInit(): void {
        this.getDepartments();
    }

    getDepartments()
    {
        this.progressPathService.getDepartments().subscribe((response) => {
            this.allDepartments = response;
        });
    }

    createForm()
    {
        this.allocationForm = this.formBuilder.group({
            department : [null,Validators.required],
            sprintId : [null,Validators.required]
        })
    }
    sendData(data:any){
        this.progressPathService.getAllSprintsData(data).subscribe((res) => {
            this.allSprints = res;
        })

      }

    
    getAllocationReport()
    {
        if (this.allocationForm.invalid) {
            return;
          }
          this.reportClick.emit(this.allocationForm.value);
    }
}
    
        
    
