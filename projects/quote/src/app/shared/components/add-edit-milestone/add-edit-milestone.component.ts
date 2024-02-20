import { Component, OnInit } from '@angular/core';
import { FormGroup,FormControl, FormBuilder,Validators } from '@angular/forms';
import { Subject } from "rxjs";
import { BsModalRef } from "ngx-bootstrap/modal";
import { QuoteService } from '../../../core';
import { MileStone } from 'projects/model/milestone';
import { NgxSpinnerService } from "ngx-spinner";
import { DefaultDateOption, MessageService, ThemeHelpersService } from "projects/common/src/public-api";
import { ToastrService } from 'ngx-toastr';


@Component({
  selector: 'app-add-edit-milestone',
  templateUrl: './add-edit-milestone.component.html',
  styleUrls: ['./add-edit-milestone.component.scss']
})
export class AddEditMilestoneComponent implements OnInit {
  mileData: MileStone
  milestoneForm!: FormGroup
  defaultCourses:any;
  isEdit:boolean;
  isFormSubmitted: boolean;
  error: string;
  onClose: Subject<boolean> = new Subject();

  constructor(private bsModalRef: BsModalRef,
    private formBuilder: FormBuilder, 
    public quoteService: QuoteService,
    private spinner: NgxSpinnerService,
    public themeHelper: ThemeHelpersService,
    private toastr: ToastrService
    ) { }

  ngOnInit(): void {
    this.isEdit = this.mileData.id ? true : false;
    const mileStoneData: any = { ...this.mileData };
    this.milestone()
    this.setFormData()

  }

  private milestone(){
    this.milestoneForm = this.formBuilder.group({
      status: [null,[Validators.required]]
    })
  }
 
  private setFormData() {
    const mileData: any = { ...this.mileData };
    this.milestoneForm.controls['status'].setValue(mileData.status)
}

  close() {
    this.bsModalRef.hide();
}

saveClose() {
  this.onClose.next(true);
  this.bsModalRef.hide();
}

  save(){
    this.isFormSubmitted = true;
    if (this.milestoneForm.invalid) {
        return;
    }
    this.mileData.status= this.milestoneForm.value.status
    const classroomCall = this.isEdit ? this.quoteService.updateMileStone(this.mileData) : this.quoteService.postMileStone(this.milestoneForm.value);
    classroomCall.subscribe(
      () => {
          this.spinner.hide();
          this.toastr.success('Request has been submitted successfully.','Success');
          this.themeHelper.updateListener('updatedMile', this.mileData);
      },
      (error) => {
          this.spinner.hide();
          if (error.status === 400) {
              this.error = error?.error?.message;
          }
      }
  );
  }
}
