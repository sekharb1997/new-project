import { Component, OnInit } from '@angular/core';
import { AttendanceService } from '@attendance-core';
import { SelectionType } from '@swimlane/ngx-datatable';
import { Shift, ShiftMapping } from 'models';
import { BsModalRef } from 'ngx-bootstrap/modal';
import { NgxSpinnerService } from 'ngx-spinner';
import { ToastrService } from 'ngx-toastr';
import { DeviceService } from 'projects/attendance/src/app/core/service/device.service';
import { MessageService } from 'projects/common/src/public-api';
import { Device } from 'projects/model/device';
import { ProfileType } from 'projects/model/enum/ProfileType';
import { Subject } from 'rxjs';

@Component({
  selector: 'app-shift-mapping-popup',
  templateUrl: './shift-mapping-popup.component.html',
  styleUrls: ['./shift-mapping-popup.component.scss']
})
export class ShiftMappingPopupComponent implements OnInit {

  onClose: Subject<ShiftMapping[]> = new Subject();
  error: string;
  device: Device;
  selectedShifts: ShiftMapping[] = [];
  loading: boolean;
  SelectionType = SelectionType;
  selected: Shift[] = [];
  nonEditableSelected: number[] = [];
  prevSelected: Shift[] = [];
  shifts: Shift[] = [];
  profileType: ProfileType  = ProfileType.Employee;

  constructor(
    private bsModalRef: BsModalRef,
    private deviceService: DeviceService,
    private attendanceService: AttendanceService,
    private spinner: NgxSpinnerService,
    private messageService: MessageService,
    private toastr: ToastrService) { }

  ngOnInit(): void {
    this.getShifts();
  }

  close() {
    this.onClose.next(this.selectedShifts);
    this.bsModalRef.hide();
  }

  onSelect(modal) {
    this.selected = modal.selected;
  }

  private handleShiftResponse() {
    this.selected = [];
    const mappedShiftIds = [];
    const selectedShiftIds: number[] = [];
    if (this.selectedShifts && Array.isArray(this.selectedShifts)) {
      this.selectedShifts.forEach(s => {
        mappedShiftIds.push(s?.shiftSetup?.shiftId);
      })
    }
    if (mappedShiftIds.length && this.shifts && Array.isArray(this.shifts)) {
      for (const shift of this.shifts) {
        if (mappedShiftIds.indexOf(shift?.shiftId) > -1) {
          this.selected.push(shift);
          selectedShiftIds.push(shift?.shiftId);
        }
      }
      for (const id of mappedShiftIds) {
        if (selectedShiftIds.indexOf(id) === -1) {
          this.nonEditableSelected.push(id);
        }
      }
    }
  }

  private getShifts() {
    this.spinner.show();
    this.attendanceService.getShifts(this.profileType).subscribe((shifts: Shift[]) => {
        this.shifts = shifts;
        this.handleShiftResponse();
        this.spinner.hide();
    },
    error => {
        this.shifts = [];
        this.handleShiftResponse();
        this.spinner.hide();
        this.messageService.error(error?.error?.status,error?.error?.message, 'Error');
    });
  }

  profileTypeChanged() {
    this.getShifts();
  }

  saveClose() {
     this.onClose.next(this.selectedShifts);
    this.bsModalRef.hide();
  }

  save() {
    this.spinner.show();
    const selectedShiftIds: number[] = this.nonEditableSelected;
    if (this.selected && Array.isArray(this.selected)) {
      for (const shift of this.selected) {
        selectedShiftIds.push(shift.shiftId);
      }
    }
    this.deviceService.updateShiftMappingSetup(this.device?.deviceProfileId, selectedShiftIds).subscribe((shiftMapping: ShiftMapping[]) => {
      this.spinner.hide();
      this.selectedShifts = shiftMapping;
      this.toastr.success('Request has been submitted successfully.','Success');
    },
      error => {
        this.spinner.hide();
        this.messageService.error(error?.error?.status,error?.error?.message, 'Error');
      });
  }

}
