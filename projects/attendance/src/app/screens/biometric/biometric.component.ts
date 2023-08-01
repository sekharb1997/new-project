import { Component, OnInit } from '@angular/core';
import { BsModalRef, BsModalService } from 'ngx-bootstrap/modal';
import { NgxSpinnerService } from 'ngx-spinner';
import { MessageService } from 'projects/common/src/public-api';
import { Device } from 'projects/model/device';
import { DeviceService } from '../../core/service/device.service';
import { AddEditDevicePopupComponent } from './add-edit-device-popup/add-edit-device-popup.component';
import { RoleService } from 'projects/common/src/lib';
@Component({
  selector: 'app-biometric',
  templateUrl: './biometric.component.html',
  styleUrls: ['./biometric.component.scss']
})
export class BiometricComponent implements OnInit {

  selectedDevice: Device = null;
  devices: Device[] = [];
  deviceModalRef: BsModalRef;

  constructor(
      private deviceService: DeviceService,
      private modalService: BsModalService,
      private spinner: NgxSpinnerService,
      private messageService: MessageService,
      private roleService: RoleService) { }

  ngOnInit() {
      this.getDevices();
  }

  private getDevices() {
      this.spinner.show();
      this.deviceService.getDevices().subscribe((devices: Device[]) => {
          this.devices = devices;
          this.spinner.hide();
      },
      error => {
          this.devices = [];
          this.spinner.hide();
          this.messageService.error(error?.error?.status,error?.error?.message, 'Error');
      });
  }

  actionButton(event) {
      event.stopPropagation();
  }

  selectDevice(device) {
      this.selectedDevice = device;
      console.log(this.selectedDevice)
  }

  addDevice() {
      this.addEditDevice({});
  }

  edit(device) {
      const initialState = {
        device
      };
      this.addEditDevice(initialState);
  }

  private addEditDevice(initialState) {
      this.deviceModalRef = this.modalService.show(AddEditDevicePopupComponent, { initialState, class: "modal-lg" });
      this.deviceModalRef.content.onClose.subscribe(result => {
          if (result) {
              this.getDevices();
          }
      });
  }

  securityRights(group: string) {
    return this.roleService.securityRights(group);
  }
}
