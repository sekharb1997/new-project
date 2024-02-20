import { Component, OnInit } from '@angular/core';
import { AdmissionService } from '../../../core/service';
import { Subject } from 'rxjs';
import { NgxSpinnerService } from 'ngx-spinner';
import { ToastrService } from 'ngx-toastr';
import { LookupService } from 'projects/common/src/public-api';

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
  feeHeadList: any = [];
  onClose: Subject<boolean> = new Subject();

  constructor(
    private admissionService: AdmissionService,
    private spinner: NgxSpinnerService,
    private toastr: ToastrService,
    private lookupService: LookupService) { }

  ngOnInit(): void {
    this.getFeeHeadList();
    this.getApplicationFeeSetting();
  }

  getApplicationFeeSetting() {
    // if (this.id) {
      this.spinner.show();
      this.admissionService.getApplicationFeeSetting().subscribe(res => {
        this.spinner.hide();
        if (res) {
          this.appFeeSetup = res[0];
          this.feeHeadId = this.appFeeSetup.feeHeadId;
          this.id = this.appFeeSetup.id;
        } else {
          this.appFeeSetup = {};
        }
      }, err => {
        this.spinner.hide();
      })
    // } else {
    //   this.appFeeSetup = {};
    // }
  }

  getFeeHeadList() {
    this.lookupService.getFeeHeadsDropdown(null).subscribe(result => {
      if(result) {
        this.feeHeadList = result;
      }
    });
  }

  headChangeEvent(event: any) {
    if (event == null || event == '') {
      this.isFeeHead = true;
      return false;
    } else {
      this.isFeeHead = false;
    }
  }

  save() {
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
        this.toastr.success('Request has been submitted successfully.','Success');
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
        this.toastr.success('Request has been submitted successfully.','Success');
        this.isEdit = true;
      },
        error => {
          this.appFeeSetup = {};
          this.spinner.hide();
          this.toastr.error(error?.error?.message, 'Error');
        });
    }
  }

  cancel() {
    this.isEdit = false;
  }

  saveClose() {
    this.onClose.next(true);
  }

}
