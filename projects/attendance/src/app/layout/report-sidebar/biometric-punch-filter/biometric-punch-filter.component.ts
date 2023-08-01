import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { FormBuilder, FormControl, FormGroup } from '@angular/forms';
import { LookupCategory } from 'models';
import { BsDatepickerConfig } from 'ngx-bootstrap/datepicker';
import { DefaultDateOption, LookupService } from 'projects/common/src/lib';
import { Device } from 'projects/model/device';
import { ProfileType } from 'projects/model/enum/ProfileType';
import { DeviceService } from '../../../core/service/device.service';

@Component({
  selector: 'app-biometric-punch-filter',
  templateUrl: './biometric-punch-filter.component.html',
  styleUrls: ['./biometric-punch-filter.component.scss']
})
export class BiometricPunchFilterComponent implements OnInit {

  profileTypeOptions: string[] = [ProfileType.Employee, ProfileType.Student];
  group = new FormGroup({
    profileType: new FormControl(ProfileType.Employee),
    classroomIdList: new FormControl(null),
    departmentList: new FormControl(null),
    deviceIdList: new FormControl(null),
    dateRange: new FormControl(null),
    // endDate: new FormControl(null)
  });
  departmentOptions: any[] = [];
  devices: Device[] = [];
  punchRecords: any[] = [];
  maxDate: Date = new Date();
  bsConfig: Partial<BsDatepickerConfig> = {
    ...DefaultDateOption
  };

  @Output()
  reportClick: EventEmitter<Record<string, any>> = new EventEmitter();

  constructor(
    private lookupService: LookupService,
    private deviceService: DeviceService) { }

  ngOnInit() {
    this.getDevices();
    this.getDepartmentOptions();
  }

  classroomChangedMultiple(item: number) {
    this.group.patchValue({ classroomIdList: item });
  }

  selectAllForDropdownItems(items: any[]) {
    let allSelect = items => {
      items.forEach(element => {
        element['selectedAllGroup'] = 'selectedAllGroup';
      });
    };

    allSelect(items);
  }

  generateReport() {
    if (this.group.invalid) {
      return;
    }
    this.reportClick.emit(this.group.value);
  }

  private getDepartmentOptions() {
    this.lookupService.lookup(LookupCategory.Department).subscribe((x) => {
      this.departmentOptions = x;
      this.selectAllForDropdownItems(this.departmentOptions);
    });
  }

  private getDevices() {
    this.deviceService.getDevices().subscribe((devices: Device[]) => {
      this.devices = devices;
      this.selectAllForDropdownItems(this.devices);
    },
      error => {
        this.devices = [];
      });
  }

}
