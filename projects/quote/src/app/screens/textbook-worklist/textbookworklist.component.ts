import { Component, OnInit } from '@angular/core';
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
    this.quoteService.getPendingTextBooksSchool().subscribe(res => {

      this.quoteService.getPendingTextBooks(Object.keys(res)).subscribe(res => {
        this.spinner.hide();
        if (res) {
          this.textbookworkData = res;
          this.total = this.textbookworkData.length;
        } else {
          this.textbookworkData = [];
        }
      }, err => {
        this.spinner.hide();
        this.textbookworkData = [];
      });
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

  deleteTextbook(modal, obj) {

    this.quoteService.updateTextBooksReject(obj.id).subscribe((res) => {
      this.submit();
      modal.fire();
    });
  }

  securityRights(group: string) {
    return this.roleService.securityRights(group);
  }

}
