import { Component, OnInit } from '@angular/core';
import { DestinationType } from 'models';
import { BsModalRef } from 'ngx-bootstrap/modal';
import { CopyTo } from 'projects/model/enum/CopyTo';
import { Subject } from 'rxjs';

@Component({
  selector: 'app-copy-fee-setup',
  templateUrl: './copy-fee-setup.component.html',
  styleUrls: ['./copy-fee-setup.component.scss']
})
export class CopyFeeSetupComponent implements OnInit {

  copyTo: CopyTo = CopyTo.ToAllStudent;
  onClose: Subject<CopyTo> = new Subject();

  constructor(
    private bsModalRef: BsModalRef
  ) { }

  ngOnInit(): void { }

  close() {
    this.bsModalRef.hide();
  }

  saveClose() {
    this.onClose.next(this.copyTo);
    this.close();
  }

}
