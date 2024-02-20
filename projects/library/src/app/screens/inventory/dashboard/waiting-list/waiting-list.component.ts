import { Component, OnInit, Input, EventEmitter, Output } from '@angular/core';
import { WaitingList } from 'models';
import { WaitingListService } from '@library-core';
import { WaitingListPopupComponent } from '../../waiting-list-popup/waiting-list-popup.component';
import { BsModalRef, BsModalService } from 'ngx-bootstrap/modal';
import { ExcelExportService } from 'projects/common/src/public-api';
import { ToastrService } from 'ngx-toastr';

@Component({
    selector: 'book-dashboard-waiting-list',
    templateUrl: './waiting-list.component.html',
    styleUrls: ['waiting-list.component.scss']
})

export class BookDashboardWatingListComponent implements OnInit {

    @Input()
    bookId: number;

    @Output()
    updateWaitingList: EventEmitter<void> = new EventEmitter();

    waitingListData: WaitingList[];
    loading: boolean;

    waitingListBsRef: BsModalRef;

    constructor(private waitinglistService: WaitingListService, private modalService: BsModalService,
        private excelExportService: ExcelExportService,private toastr: ToastrService) {
    }

    ngOnInit() {
        this.getWaitingListData();
    }

    getWaitingListData() {
        this.loading = true;
        this.waitinglistService.bookWise(this.bookId).subscribe(x => {
            this.waitingListData = x.map((item, index) => {
                const t = item;
                t.index = index;
                return t;
            });
            this.loading = false;
        }, () => {
            this.loading = false;
        })
    }

    deleteWaitingList(item: WaitingList) {
        this.waitinglistService.remove(item.id).subscribe(() => {
            this.toastr.success('Request has been submitted successfully.','Success');
            this.getWaitingListData();
            this.updateWaitingList.emit();
        })
    }

    download() {
        const data: any[] = this.waitingListData.map(x => {
            const temp = {
                "Sr No": x.index + 1,
                "Memerbship ID": x.member.membershipId,
                "Name": `${x.member.firstName} ${x.member.lastName}`,
                "Department / Class": x.member.designation ? x.member.designation :
                    `${x.member.department} ${x.member.degree} ${x.member.className} ${x.member.section}`,
                "Entry Date": x.entryDate,
                "Fulfilment Date": x.fulfilledDate,
            };
            return temp;
        })
        this.excelExportService.exportAsExcelFile(data, "Book Waiting List");
    }

    editWaitingList(item: WaitingList) {
        const initialState = {
            bookId: this.bookId,
            waitingList: item,
        };
        this.waitingListBsRef = this.modalService.show(WaitingListPopupComponent, { initialState });
        this.waitingListBsRef.content.onClose.subscribe(result => {
            if (result) {
                this.getWaitingListData();
                this.updateWaitingList.emit();
            }
        })
    }

}
