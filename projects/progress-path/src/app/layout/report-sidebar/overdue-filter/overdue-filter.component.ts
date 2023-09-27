import { Component, OnInit, Output, EventEmitter } from '@angular/core';
import { FormGroup,FormControl,Validators } from '@angular/forms';
import { ProgressPathService } from '../../../core/service/progress-path.service';


@Component({
  selector: 'app-overdue-filter',
  templateUrl: './overdue-filter.component.html',
  styleUrls: ['./overdue-filter.component.scss']
})
export class OverdueFilterComponent implements OnInit {
  @Output() reportClick: EventEmitter<Record<string, any>> = new EventEmitter();

  departmentOptions: any[] = [];

  filterForm = new FormGroup({
    department: new FormControl(null, [Validators.required]),
  });


  constructor(public api: ProgressPathService) { }

  ngOnInit(): void {
    this.getAllDepartments()
  }

  viewSummaryReport(){
    if (this.filterForm.invalid) {
      return;
    }
    this.reportClick.emit(this.filterForm.value);
  }
  getAllDepartments(){
    this.api.getAllDepts().subscribe((res:any)=>{
     this.departmentOptions=res
    })
  }

}
