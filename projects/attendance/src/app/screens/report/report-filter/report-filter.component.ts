import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { FormControl, FormGroup } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { LookupCategory } from 'models';
import { BsDatepickerConfig } from 'ngx-bootstrap/datepicker';
import { DefaultDateOption, LookupService } from 'projects/common/src/public-api';
import { ProfileType } from 'projects/model/enum/ProfileType';

@Component({
  selector: 'app-report-filter',
  templateUrl: './report-filter.component.html',
  styleUrls: ['./report-filter.component.scss']
})
export class ReportFilterComponent implements OnInit {

  @Input() profileType: ProfileType

  group = new FormGroup({
    profileType: new FormControl(null),
    dateRange: new FormControl(null),
    department: new FormControl(null),
    classroomId: new FormControl(null)
  });
  departmentOptions: any[] = [];
  selectAll = false;
  selectedValues: any;

  bsConfig: Partial<BsDatepickerConfig> = {
    ...DefaultDateOption
  };
  maxDate: Date = new Date();

  @Output()
  change: EventEmitter<any> = new EventEmitter();

  @Output()
  download: EventEmitter<any> = new EventEmitter();

  constructor(
    private lookupService: LookupService,
    private activedRoute: ActivatedRoute
  ) { }

  ngOnInit() {
    this.getQueryData();
    if (this.profileType === ProfileType.Employee) {
      this.getDepartmentOptions();
    }
    this.group.patchValue({ profileType: this.profileType });
  }

  classroomChanged(item: number) {
    this.group.patchValue({ classroomId: item });
  }

  filterChanged() {
    this.change.emit(this.group.value);
  }

  selectAllForDropdownItems(items: any[]) {
    let allSelect = items => {
      items.forEach(element => {
        element['selectedAllGroup'] = 'selectedAllGroup';
      });
    };

    allSelect(items);
  }

  departmentChange() {
    this.group.get('dateRange').setValue(null);
  }

  downloadReport() {
    this.download.emit(this.group.value);
  }

  private getDepartmentOptions() {
    this.lookupService.lookup(LookupCategory.Department).subscribe((x) => {
      this.departmentOptions = x;
      this.selectAllForDropdownItems(this.departmentOptions);
    });
  }

  private getQueryData() {
    this.activedRoute.queryParams.subscribe(result => {
      if (result?.classroomId) {
        this.group.patchValue({ classroomId: result?.classroomId });
      }
      if (result?.dateRange) {
        const dateRange = [];
        for (let index = 0; index < result?.dateRange.length; index += 1) {
          dateRange[index] = new Date(result?.dateRange[index]);
        }
        this.group.patchValue({ dateRange });
      }
      if (result?.department) {
        this.group.patchValue({ department: result?.department });
      }
      this.filterChanged();
    })
  }

}
