import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { FormGroup, FormControl } from '@angular/forms';
import { LookupCategory } from 'models';
import { BsDatepickerConfig } from 'ngx-bootstrap/datepicker';
import { DefaultDateOption, LookupService } from 'projects/common/src/lib';
import { ProfileType } from 'projects/model/enum/ProfileType';

@Component({
  selector: 'attendance-filter',
  templateUrl: './attendance-filter.component.html',
  styleUrls: ['./attendance-filter.component.scss']
})
export class AttendanceFilterComponent implements OnInit {

  @Input()
  profileType: ProfileType
  maxDate: Date = new Date();

  group = new FormGroup({
    profileType: new FormControl(null),
    dateRange: new FormControl(null),
    department: new FormControl(null),
    classroomId: new FormControl(null)
  });
  departmentOptions: any[] = [];

  bsConfig: Partial<BsDatepickerConfig> = {
    ...DefaultDateOption
  };

  @Output()
  reportClick: EventEmitter<Record<string, any>> = new EventEmitter();

  constructor(
    private lookupService: LookupService) { }

  ngOnInit() {
    this.group.patchValue({ profileType: this.profileType });
    if (this.profileType === ProfileType.Employee) {
      this.getDepartmentOptions();
    }
  }

  selectAllForDropdownItems(items: any[]) {
    let allSelect = items => {
      items.forEach(element => {
        element['selectedAllGroup'] = 'selectedAllGroup';
      });
    };

    allSelect(items);
  }

  classroomChanged(item: number) {
    this.group.patchValue({ classroomId: item });
  }

  private getDepartmentOptions() {
    this.lookupService.lookup(LookupCategory.Department).subscribe((x) => {
      this.departmentOptions = x;
      this.selectAllForDropdownItems(this.departmentOptions);
    });
  }

  generateReport() {
    if (this.group.invalid) {
      return;
    }
    this.reportClick.emit(this.group.value);
  }

}
