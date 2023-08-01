import { Component, EventEmitter, OnInit, Output } from "@angular/core";
import { FormBuilder, FormGroup } from "@angular/forms";
import { CommonUtility, MessageService } from "projects/common/src/public-api";

@Component({
    selector: "communication-setup-filter",
    templateUrl: "./communication-setup-filter.component.html",
    styleUrls: ["communication-setup-filter.component.scss"],
})
export class CommunicationSetupFilterComponent implements OnInit {
   
    filterForm : FormGroup;
    

    @Output()
    reportClick: EventEmitter<Record<string, any>> = new EventEmitter();

    constructor(private toaster: MessageService,private formBuilder: FormBuilder,) { 
        this.createForm();
    }

    ngOnInit() {
    }

    private createForm()
    {
        this.filterForm =  this.formBuilder.group({
            subcriptionType: [null],
        });
    }
   
    submit() {
        if (this.filterForm.value['subcriptionType'] == null || this.filterForm.value['subcriptionType'] == '') {
            this.toaster.error(400, "Error", "Please select filter");
            return;
        }
        const data = {
            "subcriptionType" : this.filterForm.value['subcriptionType']
        };
        this.reportClick.emit(data);
    }
}
