import { Component, OnInit, ViewChild } from '@angular/core';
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
  pendingPublishersSchool:any;
  department: any;
  pubworkData: any = [];
  total: number;
  modalRef: BsModalRef;
  searchStr: any;
  page=0;
  size=10;
  direction="DESC";
  orderBy="id";
  pageSizes = [10, 20, 50, 100];
  @ViewChild('aksharTable') table: any;

  constructor(
    private quoteService: QuoteService,
    private roleService: RoleService,
    private spinner: NgxSpinnerService,
    private toaster: ToastrService,
    private modalService: BsModalService,
    private router: Router,
    private activatedRoute: ActivatedRoute,
    private toastr: ToastrService
  ) { }


  ngOnInit(): void {
    this.submit();
  }

  setPage(pageInfo) {
    this.page = pageInfo.offset;
    this.getPendingPublishers();
  }

  selectedPageChange = (size) => {
    if(!size){size = this.pageSizes[0]}
    this.size = size;
    this.pubworkData = [];
    this.getPendingPublishers();
  }

  submit() {

    this.spinner.show();
    this.quoteService.getPendingPublishersSchool().subscribe(res => {
      this.pendingPublishersSchool = res;
      
      this.getPendingPublishers();
    }, err => {
      this.spinner.hide();
      this.pubworkData = [];
    });

  }

  getPendingPublishers(){
    const query ={
      page:this.page,
      size:this.size,
      direction:this.direction,
      orderBy:this.orderBy
    }

    this.quoteService.getPendingPublishers(query,Object.keys(this.pendingPublishersSchool)).subscribe((res:any) => {
      this.spinner.hide();
      if (res) {
        this.pubworkData = res.content;
        this.total = res.totalElements;
      } else {
        this.pubworkData = [];
      }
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

  deletePublisher( obj) {
    
    obj.status = "Rejected";

    this.quoteService.updatePublisherAcceptReject(obj).subscribe((res) => {
      this.submit();
      this.toastr.success('Request has been submitted successfully.','Success');
    });
  }

  securityRights(group: string) {
    return this.roleService.securityRights(group);
  }

}
