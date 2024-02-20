import { Component, OnInit, ViewChild } from '@angular/core';
import { NgxSpinnerService } from 'ngx-spinner';
import { RoleService } from 'projects/common/src/lib';
import _ from 'lodash';
import { ToastrService } from 'ngx-toastr';
import { BsModalRef, BsModalService } from 'ngx-bootstrap/modal';
import { ActivatedRoute, Router } from '@angular/router';
import { QuoteService } from '../../core';
import { ApproveTextbookComponent } from './approve-textbook/approve-textbook.component';
//import { AddEditOnBoardingComponent } from '../onboarding/add-edit/add-edit.component';

@Component({
  selector: 'app-textbookworklist',
  templateUrl: './textbookworklist.component.html',
  styleUrls: ['./textbookworklist.component.scss']
})
export class TextbookworkListComponent implements OnInit {

  textbookworkData: any = [];
  pendingTextBooks: any;
  total: number;
  modalRef: BsModalRef;
  searchStr: any;
  page = 0;
  size = 10;
  direction = "DESC";
  orderBy = "id";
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
    this.getPendingTextBooks();
  }

  selectedPageChange = (size) => {
    if(!size){size = this.pageSizes[0]}
    this.size = size;
    this.textbookworkData = [];
    this.getPendingTextBooks();
  }

  submit() {

    this.spinner.show();
    this.quoteService.getPendingTextBooksSchool().subscribe(res => {
      this.pendingTextBooks = res;
      this.getPendingTextBooks();
    }, err => {
      this.spinner.hide();
      this.textbookworkData = [];
    });

  }

  getPendingTextBooks() {
    const query ={
      page:this.page,
      size:this.size,
      direction:this.direction,
      orderBy:this.orderBy
    }
    this.quoteService.getPendingTextBooks(query,Object.keys(this.pendingTextBooks)).subscribe((res:any) => {
      this.spinner.hide();
      if (res) {
        this.textbookworkData = res.content;
        this.total = res.totalElements;
      } else {
        this.textbookworkData = [];
      }
    }, err => {
      this.spinner.hide();
      this.textbookworkData = [];
    });
  }

  approveTextbook(obj) {

    const initialState = {
      textbookData: obj
    };

    this.modalRef = this.modalService.show(ApproveTextbookComponent, { initialState, class: "modal-lg" });
    this.modalRef.content.onClose.subscribe((result) => {
      if (result) {
        this.submit();
      }
    });
  }

  deleteTextbook( obj) {

    this.quoteService.updateTextBooksReject(obj.id).subscribe((res) => {
      this.submit();
      this.toastr.success('Request has been submitted successfully.','Success');
    });
  }

  securityRights(group: string) {
    return this.roleService.securityRights(group);
  }

}
