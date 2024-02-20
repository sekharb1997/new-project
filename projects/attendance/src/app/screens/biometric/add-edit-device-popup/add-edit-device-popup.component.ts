import { Component, OnInit } from '@angular/core';
import { FormControl, FormGroup } from '@angular/forms';
import { BsModalRef } from 'ngx-bootstrap/modal';
import { NgxSpinnerService } from 'ngx-spinner';
import { MessageService } from 'projects/common/src/public-api';
import { Device } from 'projects/model/device';
import { Subject } from 'rxjs';
import { DeviceService } from '../../../core/service/device.service';
import { ToastrService } from 'ngx-toastr';

@Component({
  selector: 'app-add-edit-device-popup',
  templateUrl: './add-edit-device-popup.component.html',
  styleUrls: ['./add-edit-device-popup.component.scss']
})
export class AddEditDevicePopupComponent implements OnInit {

  onClose: Subject<boolean> = new Subject();
  device: Device = new Device();

  deviceForm = new FormGroup({
    schoolCd: new FormControl(window.sessionStorage.getItem('orgCode')),
    deviceId: new FormControl(null),
    deviceModel: new FormControl(null),
    deviceLocation: new FormControl(null),
    id: new FormControl()
  });
  isFormSubmitted: boolean;
  error: string;

  constructor(
    private bsModalRef: BsModalRef,
    private deviceService: DeviceService,
    private spinner: NgxSpinnerService,
    private messageService: MessageService,
    private toastr: ToastrService) { }

  ngOnInit(): void {
    this.initializeDevice();
  }

  private initializeDevice() {
    if (this.device?.deviceId) {
      const device = Object.assign(this.device, {});
      this.deviceForm.patchValue(device);
    }
  }

  close() {
    this.bsModalRef.hide();
  }

  saveClose() {
    this.onClose.next(true);
    this.close();
  }

  save() {
    this.isFormSubmitted = true;
    if (this.deviceForm.invalid) {
      return;
    }
    const formValue = this.deviceForm.value;
    // formValue['deviceProfileId'] = this.device['id'];
    this.spinner.show();
    if (this.device?.deviceId) {
      this.updateDeviceSetup(formValue);
    } else {
      this.addDeviceSetup(formValue);
    }
  }

  private updateDeviceSetup(formValue) {
    this.deviceService.updateDeviceSetup(formValue).subscribe((device: Device) => {
      this.spinner.hide();
      this.toastr.success('Request has been submitted successfully.','Success');
    },
      error => {
        this.handleError(error);
        this.messageService.error(error?.error?.status,error?.error?.message, 'Error');
      });
  }

  private addDeviceSetup(formValue) {
    this.deviceService.addDeviceSetup(formValue).subscribe((device: Device) => {
      this.spinner.hide();
      this.toastr.success('Request has been submitted successfully.','Success');
    },
      error => {
        this.handleError(error);
        this.messageService.error(error?.error?.status,error?.error?.message, 'Error');
      });
  }

  private handleError(error) {
    this.spinner.hide();
    if (error.status === 400) {
      this.error = error.message;
    }
  }

}
