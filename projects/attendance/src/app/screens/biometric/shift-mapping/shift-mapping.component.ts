import { Component, Input, OnInit } from '@angular/core';
import { ShiftMapping } from 'models';
import { BsModalRef, BsModalService } from 'ngx-bootstrap/modal';
import { NgxSpinnerService } from 'ngx-spinner';
import { MessageService } from 'projects/common/src/public-api';
import { Device } from 'projects/model/device';
import { DeviceService } from '../../../core/service/device.service';
import { ShiftMappingPopupComponent } from './shift-mapping-popup/shift-mapping-popup.component';

@Component({
  selector: 'app-shift-mapping',
  templateUrl: './shift-mapping.component.html',
  styleUrls: ['./shift-mapping.component.scss']
})
export class ShiftMappingComponent implements OnInit {

  @Input()
  get selectedDevice(): Device { return this._selectedDevice; }
  set selectedDevice(selectedDevice: Device) {
    this._selectedDevice = selectedDevice;
    // this.getBiometricShiftMapping();
  }
  private _selectedDevice = null;

  list: ShiftMapping[] = [];
  loading: boolean;
  shiftMappingModalRef: BsModalRef;

  constructor(
    private deviceService: DeviceService,
    private spinner: NgxSpinnerService,
    private modalService: BsModalService,
    private messageService: MessageService
  ) { }

  ngOnInit(): void {}

  private getBiometricShiftMapping() {
    this.startLoading();
    this.deviceService.getBiometricShiftMapping(this.selectedDevice['id']).subscribe(
      (result: ShiftMapping[]) => {
        this.list = result;
        this.endLoading();
      },
      (error) => {
        this.list = [];
        this.endLoading();
      }
    );
  }

  private startLoading() {
    this.loading = true;
    this.spinner.show();
  }

  private endLoading() {
    this.loading = false;
    this.spinner.hide();
  }

  assignShifts() {
    const initialState = {
      selectedShifts: this.list,
      device: this.selectedDevice
    };
    this.shiftMappingModalRef = this.modalService.show(ShiftMappingPopupComponent, { initialState, class: "modal-xl" });
    this.shiftMappingModalRef.content.onClose.subscribe((shiftMapping: ShiftMapping[]) => {
      // this.getBiometricShiftMapping();
    });
  }

}
