import { Component, OnInit } from '@angular/core';
import { NgxSpinnerService } from 'ngx-spinner';
import { RoleService } from 'projects/common/src/lib';
import _ from 'lodash';
import { ToastrService } from 'ngx-toastr';
import { BsModalRef, BsModalService } from 'ngx-bootstrap/modal';
import { ActivatedRoute, Router } from '@angular/router';
import { QuoteService } from '../../core';
import { AddEditOnBoardingComponent } from '../onboarding/add-edit/add-edit.component';

@Component({
  selector: 'app-publisherworklist',
  templateUrl: './publisherworklist.component.html',
  styleUrls: ['./publisherworklist.component.scss']
})
export class PublisherWorkListComponent implements OnInit {
  departmentOptions: any = [];
  department: any;
  pubworkData: any = [];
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
    
      this.spinner.show();
      this.quoteService.getPreferedPublishers(`Publisher`).subscribe(res => {
        this.spinner.hide();
        if (res) {
          this.pubworkData = res;
          console.log(this.pubworkData)
          this.total = this.pubworkData.length;
        } else {
          this.pubworkData = [];
        }
      }, err => {
        this.spinner.hide();
        this.pubworkData = [];
      });
    
  }

  addEditOnBoarding(rowIndex?: any) {
    let initialState;
    if (rowIndex !== undefined && rowIndex !== null) {
      const pubworkData = this.pubworkData[rowIndex];
      initialState = {
        pubworkData: { ...pubworkData }
      };
    } else {
      initialState = {
        pubworkData: null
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
