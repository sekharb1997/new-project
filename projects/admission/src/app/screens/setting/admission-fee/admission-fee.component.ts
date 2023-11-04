import { Component, OnInit } from '@angular/core';
import { AdmissionService } from '../../../core/service';
import { Subject } from 'rxjs';
import { NgxSpinnerService } from 'ngx-spinner';
import { ToastrService } from 'ngx-toastr';

@Component({
  selector: 'app-admission-fee',
  templateUrl: './admission-fee.component.html',
  styleUrls: ['./admission-fee.component.scss']
})
export class AdmissionFeeComponent implements OnInit {
  id: any;
  isEdit: boolean = true;
  appFeeSetup: any = {};
  isFeeHead = false;
  feeHeadId: any;
  feeHeadName: any;
  onClose: Subject<boolean> = new Subject();

  constructor(
    private admissionService: AdmissionService,
    private spinner: NgxSpinnerService,
    private toastr: ToastrService) { }

  ngOnInit(): void {
    this.getApplicationFeeSetting();
  }

  getApplicationFeeSetting() {
    if (this.id) {
      this.spinner.show();
      this.admissionService.getApplicationFeeSetting(this.id).subscribe(res => {
        this.spinner.hide();
        if (res) {
          this.appFeeSetup = res;
        } else {
          this.appFeeSetup = {};
        }
      }, err => {
        this.spinner.hide();
      })
    } else {
      this.appFeeSetup = {};
    }
  }

  headChangeEvent(event: any) {
    console.log(event);
    if (event?.parentValue) {
      this.feeHeadId = event?.parentValue;
      this.feeHeadName = event?.parent;
    } else {
      this.feeHeadId = null;
      this.feeHeadName = '';
    }

    if (event?.parentValue == null || event?.parentValue == '') {
      this.isFeeHead = true;
      return false;
    } else {
      this.isFeeHead = false;
    }
  }

  save(modal: any) {
    if(this.feeHeadId == null) {
      this.isFeeHead = true;
      return false;
    } else {
      this.isFeeHead = false;
    }
    const formData = {
      feeHeadId: this.feeHeadId,
      feeHeadName: this.feeHeadName,
      schoolCd: window.sessionStorage.getItem('orgCode'),
      recordStatus: 'CURRENT'
    };

    this.spinner.show();
    if (this.id) {
      formData['id'] = this.id;
      this.admissionService.updateApplicationFeeSetting(formData).subscribe((res) => {
        this.spinner.hide();
        modal.fire();
        this.isEdit = true;
      },
        error => {
          this.appFeeSetup = {};
          this.spinner.hide();
          this.toastr.error(error?.error?.message, 'Error');
        });
    } else {
      this.admissionService.addApplicationFeeSetting(formData).subscribe((res) => {
        this.spinner.hide();
        modal.fire();
        this.isEdit = true;
      },
        error => {
          this.appFeeSetup = {};
          this.spinner.hide();
          this.toastr.error(error?.error?.message, 'Error');
        });
    }
  }

  edit() {

  }

  cancel() {
    this.isEdit = false;
  }

  saveClose() {
    this.onClose.next(true);
  }

}
