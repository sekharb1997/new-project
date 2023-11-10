import { Component, OnInit } from '@angular/core';
import { NgxSpinnerService } from 'ngx-spinner';
import { RoleService } from 'projects/common/src/lib';
import _ from 'lodash';
import { ToastrService } from 'ngx-toastr';
import { BsModalRef, BsModalService } from 'ngx-bootstrap/modal';
import { ActivatedRoute, Router } from '@angular/router';
import { QuoteService } from '../../core';
import { ApprovePublisherComponent } from './approve-publisher/approve-publisher.component';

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
    this.quoteService.getPendingPublishersSchool().subscribe(res => {

      this.quoteService.getPendingPublishers(Object.keys(res)).subscribe(res => {
        this.spinner.hide();
        if (res) {
          this.pubworkData = res;
          this.total = this.pubworkData.length;
        } else {
          this.pubworkData = [];
        }
      }, err => {
        this.spinner.hide();
        this.pubworkData = [];
      });
    }, err => {
      this.spinner.hide();
      this.pubworkData = [];
    });

  }

  approvePublisher(obj){

    const initialState = {
      pubData : obj
    };

    this.modalRef = this.modalService.show(ApprovePublisherComponent, { initialState, class: "modal-lg" });
    this.modalRef.content.onClose.subscribe((result) => {
      if (result) {
        this.submit();
      }
    });
  }

  deletePublisher(modal, obj) {
    
    obj.status = "Rejected";

    this.quoteService.updatePublisherAcceptReject(obj).subscribe((res) => {
      this.submit();
      modal.fire();
    });
  }

  securityRights(group: string) {
    return this.roleService.securityRights(group);
  }

}
