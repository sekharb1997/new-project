import { Component, OnInit } from '@angular/core';
import { FormControl, FormGroup } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { AttendanceService } from '@attendance-core';
import { LookupCategory } from 'models';
import * as moment from 'moment';
import { BsDatepickerConfig } from 'ngx-bootstrap/datepicker';
import { NgxSpinnerService } from 'ngx-spinner';
import { DefaultDateOption, ExcelExportService, LookupService, MessageService } from 'projects/common/src/lib';
import { Device } from 'projects/model/device';
import { ProfileType } from 'projects/model/enum/ProfileType';
import { DeviceService } from '../../../core/service/device.service';

@Component({
  selector: 'app-biometric-punch-report',
  templateUrl: './biometric-punch-report.component.html',
  styleUrls: ['./biometric-punch-report.component.scss']
})
export class BiometricPunchReportComponent implements OnInit {
  noData = false;
  profileTypeOptions: string[] = [ProfileType.Employee, ProfileType.Student];
  departmentList:any='';
  deviceIdList:any='';
  group = new FormGroup({
    profileType: new FormControl(ProfileType.Employee),
    classroomIdList: new FormControl(null),
    departmentList: new FormControl(null),
    deviceIdList: new FormControl(null),
    // startDate: new FormControl(null),
    // endDate: new FormControl(null)
    dateRange: new FormControl(null),
  });
  departmentOptions: any[] = [];
  bsConfig: Partial<BsDatepickerConfig> = {
    ...DefaultDateOption,
  };
  devices: Device[] = [];
  punchRecords: any[] = [];
  columnMetaInfo: any;
  selectedProfileType = ProfileType.Employee;
  maxDate: Date = new Date();
  
  constructor(
    private lookupService: LookupService,
    private attendanceService: AttendanceService,
    private deviceService: DeviceService,
    private exportService: ExcelExportService,
    private spinner: NgxSpinnerService,
    private messageService: MessageService,
    private activedRoute: ActivatedRoute
  ) { }

  ngOnInit(): void {
    this.getDevices();
    this.getDepartmentOptions();
    this.getQueryData();
  }

  selectAllForDropdownItems(items: any[]) {
    let allSelect = items => {
      items.forEach(element => {
        element['selectedAllGroup'] = 'selectedAllGroup';
      });
    };

    allSelect(items);
  }

  private getQueryData() {
    this.activedRoute.queryParams.subscribe(result => {
      if (result?.classroomIdList) {
        this.group.patchValue({ classroomIdList: result?.classroomIdList });
      }
      if (result?.departmentList) {
        this.group.patchValue({ departmentList: result?.departmentList });
      }
      if (result?.profileType) {
        this.group.patchValue({ profileType: result?.profileType });
      }
      if (Array.isArray(result?.deviceIdList)) {
        const devieIds = [];
        result?.deviceIdList.forEach(element => {
          devieIds.push(element);
        });
        console.log(devieIds.toString)
        this.group.patchValue({ deviceIdList: devieIds });
      }
      if (result?.dateRange) {
        const dateRange = [];
        for (let index = 0; index < result?.dateRange.length; index += 1) {
          dateRange[index] = new Date(result?.dateRange[index]);
        }
        this.group.patchValue({ dateRange });
      }
      this.filter();
    })
  }

  filter() {
    this.punchRecords = [];
    const data = { ...this.group.value };
    data.startDate = moment(this.group.value?.dateRange?.[0]).format('YYYY-MM-DD'),
    data.endDate =  moment(this.group.value?.dateRange?.[1]).format('YYYY-MM-DD'),
    this.selectedProfileType = data.profileType;
    if (this.selectedProfileType === ProfileType.Employee) {
      delete data.classroomIdList;
    } else if (this.selectedProfileType === ProfileType.Student) {
      delete data.departmentList;
    }
    this.spinner.show();
    this.attendanceService.getBiometricPunchReport(data).subscribe((response: any) => {
      this.punchRecords = response;
      this.spinner.hide();
    },
      error => {
        if(error.status == 406) {
          this.noData = true;
          this.spinner.hide();
        } else {
          this.punchRecords = [];
          this.spinner.hide();
        }
      });
  }

  classroomChangedMultiple(item) {
    this.group.patchValue({
      classroomIdList: item
    });
  }

  private getDepartmentOptions() {
    this.lookupService.lookup(LookupCategory.Department).subscribe((x) => {
      this.departmentOptions = x;
      this.selectAllForDropdownItems(this.departmentOptions);
    });
  }

  private getDevices() {
    this.spinner.show();
    this.deviceService.getDevices().subscribe((devices: Device[]) => {
      this.devices = devices;
      console.log("cs "+JSON.stringify(this.devices));
      this.selectAllForDropdownItems(this.devices);
      this.spinner.hide();
    },
      error => {
        this.devices = [];
        this.spinner.hide();
      });
  }

  download() {
    if (this.selectedProfileType === 'Student') {
      this.exportService.exportAsExcelFileUsingTableDOM('punch-table', "Student Punch report");
    } else if (this.selectedProfileType === 'Employee') {
      this.exportService.exportAsExcelFileUsingTableDOM('punch-table', "Employee Punch Report");
    }
  }

  setColumnConfig(column) {
    this.columnMetaInfo = column;
  }

}
