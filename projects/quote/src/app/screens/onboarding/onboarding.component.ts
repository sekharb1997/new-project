import { Component, OnInit } from '@angular/core';
import { NgxSpinnerService } from 'ngx-spinner';
import { RoleService } from 'projects/common/src/lib';
import _ from 'lodash';
import { CommonConstant, QuoteService } from '../../core';
import { ToastrService } from 'ngx-toastr';
import { BsModalRef, BsModalService } from 'ngx-bootstrap/modal';
import { AddEditOnBoardingComponent } from './add-edit/add-edit.component';

@Component({
  selector: 'app-onboarding',
  templateUrl: './onboarding.component.html',
  styleUrls: ['./onboarding.component.scss']
})
export class OnBoardingComponent implements OnInit {
  departmentOptions: any = [];
  department: any;
  onBoardingData: any = [];
  total: number;
  modalRef: BsModalRef;
  searchStr: any;

  constructor(
    private quoteService: QuoteService,
    private roleService: RoleService,
    private spinner: NgxSpinnerService,
    private toaster: ToastrService,
    private modalService: BsModalService) { }


  ngOnInit(): void {
    this.submit();
  }

  submit() {
    this.spinner.show();
    this.quoteService.getAllSchoolInfo().subscribe(res => {
      this.spinner.hide();
      if (res) {
        this.onBoardingData = res;
        console.log(this.onBoardingData)
        this.total = this.onBoardingData.length;
      } else {
        this.onBoardingData = [];
      }
    }, err => {
      this.spinner.hide();
      this.onBoardingData = [];
    });
  }

  addEditOnBoarding(rowIndex?: any) {
    this.modalRef = this.modalService.show(AddEditOnBoardingComponent, { class: "modal-lg" });
    this.modalRef.content.onClose.subscribe((result) => {
      if (result) {
        this.submit();
      }
    });
  }

  securityRights(group: string) {
    return this.roleService.securityRights(group);
  }

}
