import { Component, OnInit } from '@angular/core';
import { NgxSpinnerService } from 'ngx-spinner';
import { RoleService } from 'projects/common/src/lib';
import _ from 'lodash';
import { ToastrService } from 'ngx-toastr';
import { BsModalRef, BsModalService } from 'ngx-bootstrap/modal';
import { ActivatedRoute, Router } from '@angular/router';
import { QuoteService } from '../../../core';
import { AddEditOnBoardingComponent } from '../add-edit/add-edit.component';

@Component({
  selector: 'app-onboardinglist',
  templateUrl: './list.component.html',
  styleUrls: ['./list.component.scss']
})
export class OnBoardingListComponent implements OnInit {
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
    private modalService: BsModalService,
    private router: Router,
    private activatedRoute: ActivatedRoute
    ) { }


  ngOnInit(): void {
    this.submit();
  }

  submit() {
    if(this.searchStr) {
      this.spinner.show();
      this.quoteService.getAllSchoolInfoByName(this.searchStr).subscribe(res => {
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
    } else {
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
  }

  addEditOnBoarding(rowIndex?: any) {
    let initialState;
    if (rowIndex !== undefined && rowIndex !== null) {
      const onBoardingData = this.onBoardingData[rowIndex];
      initialState = {
        onBoardingData: { ...onBoardingData }
      };
    } else {
      initialState = {
        onBoardingData: null
      };
    }
    this.modalRef = this.modalService.show(AddEditOnBoardingComponent, { initialState, class: "modal-lg" });
    this.modalRef.content.onClose.subscribe((result) => {
      if (result) {
        this.submit();
      }
    });
  }

  onSelect({ selected }) {
    this.goToDashboard(selected[0]);
  }

  goToDashboard(item: any) {
    this.router.navigate(["..", "school-dashboard"], {
      relativeTo: this.activatedRoute,
      queryParams: { id: item.schoolCd }
    });
  }

  securityRights(group: string) {
    return this.roleService.securityRights(group);
  }

}
