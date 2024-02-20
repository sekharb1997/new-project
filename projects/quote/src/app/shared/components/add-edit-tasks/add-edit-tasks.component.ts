import { Component, OnInit } from '@angular/core';
import { BsModalRef, ModalOptions } from "ngx-bootstrap/modal";
import { FormGroup, FormBuilder, FormControl, Validators } from '@angular/forms';
import { mileTasks } from 'projects/model/mileTask';
import { QuoteService } from '../../../core/service/quote.service';
import { NgxSpinnerService } from "ngx-spinner";
import { DefaultDateOption, MessageService, ThemeHelpersService } from "projects/common/src/public-api";
import { Subject } from 'rxjs/internal/Subject';
import { ProgressPathService } from 'projects/progress-path/src/app/core/service/progress-path.service';
import { ToastrService } from 'ngx-toastr';

@Component({
  selector: 'app-add-edit-tasks',
  templateUrl: './add-edit-tasks.component.html',
  styleUrls: ['./add-edit-tasks.component.scss']
})
export class AddEditTasksComponent implements OnInit {
  mileTasks: mileTasks
  onClose: Subject<boolean> = new Subject();
  isEdit: boolean
  error: string
  milestoneId: any;
  taskForm: FormGroup
  groupByList: any;
  receipent = [{
    value: 'SCHOOL',
    label: 'SCHOOL'
  }, {
    value: 'PRONTED',
    label: 'PRONTED'
  },
  ];
  isFormSubmitted: boolean;
  departmentOptions: any = [];

  constructor(private bsModalRef: BsModalRef,
    private formBuilder: FormBuilder,
    private quoteService: QuoteService,
    private spinner: NgxSpinnerService,
    public themeHelper: ThemeHelpersService,
    private progressPathService: ProgressPathService,
    private toastr: ToastrService
  ) { }

  ngOnInit(): void {
    this.getDepartmentOptions();
    this.isEdit = this.mileTasks.id ? true : false;
    this.createForm()
    this.setFormData()
    console.log(this.milestoneId)
    console.log(this.mileTasks)
  }
  private createForm() {
    this.taskForm = this.formBuilder.group({
      title: [null, [Validators.required]],
      description: [null, [Validators.required]],
      departmentName: [null, [Validators.required]],
      responsibleParty: [null, [Validators.required]],
      deadlineInDays: [null, [Validators.required]],
    });
  }

  private setFormData() {
    this.taskForm.patchValue(this.mileTasks);

  }

  getDepartmentOptions() {
    this.progressPathService.getDepartments().subscribe((x) => {
      this.departmentOptions = x;
    });
  }

  close() {
    this.bsModalRef.hide();
  }

  variableChanged() {

  }

  //   save(){
  //    this.taskForm.value.milestoneId= this.milestoneId
  //    this.quoteService.addTask(this.taskForm.value).subscribe((res:any)=>{
  //     console.log(res)
  //    })

  // }

  save() {
    this.isFormSubmitted = true;
    if (this.taskForm.invalid) {
      return;
    }
    this.taskForm.value.milestoneId = this.milestoneId
    this.taskForm.value.id = this.mileTasks.id
    const classroomCall = this.isEdit ? this.quoteService.updateTask(this.taskForm.value) : this.quoteService.addTask(this.taskForm.value);
    classroomCall.subscribe(
      () => {
        this.spinner.hide();
        this.toastr.success('Request has been submitted successfully.','Success');
        this.themeHelper.updateListener('updategetTask', this.mileTasks);
        // if (this.isEdit) {
        //     console.log('in if');
        //     this.themeHelper.updateListener('update:class', this.mileTasks);
        // }
      },
      (error) => {
        this.spinner.hide();
        if (error.status === 400) {
          this.error = error?.error?.message;
        }
      }
    );
  }
  saveClose() {
    this.onClose.next(true);
    this.bsModalRef.hide();
  }

  onGroupChange(data: any) {

  }
}
