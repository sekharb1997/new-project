import { Component, OnInit } from '@angular/core';
import { FormGroup, FormBuilder, FormControl, Validators } from '@angular/forms';
import { AngularEditorConfig } from "@kolkov/angular-editor";
import { Chapter, NotificationType, Shift, Template } from "models";
import { NguCarouselConfig } from "@ngu/carousel";
import { BsModalRef, ModalOptions } from "ngx-bootstrap/modal";
import { MileStone } from 'projects/model/milestone';
import { QuoteService } from '../../../core/service/quote.service';
import { Notfications } from 'projects/model/notifications';
import { NgxSpinnerService } from "ngx-spinner";
import { DefaultDateOption, ThemeHelpersService } from "projects/common/src/public-api";
import { Subject } from 'rxjs/internal/Subject';
import { MessageService } from "@message-center-core";
import { ToastrService } from 'ngx-toastr';

@Component({
  selector: 'app-add-edit-notification',
  templateUrl: './add-edit-notification.component.html',
  styleUrls: ['./add-edit-notification.component.scss']
})
export class AddEditNotificationComponent implements OnInit {
  onClose: Subject<boolean> = new Subject();
  isFormSubmitted: boolean;
  error: string;
  isEditable = true;
  milestoneId: any;
  notificationForm: FormGroup
  mileNotification: Notfications
  isEdit: boolean
  stoneId: any;
  config: AngularEditorConfig = {
    editable: this.isEditable,
    spellcheck: true,
    height: '15rem',
    minHeight: '5rem',
    placeholder: 'Enter text here...',
    translate: 'no',
    defaultParagraphSeparator: 'p',
    defaultFontName: 'Arial',
    toolbarHiddenButtons: [
      ['bold']
    ],
    customClasses: [
      {
        name: "titleText",
        class: "titleText",
        tag: "h1",
      }
    ]
  };

  groupByList = [{
    value: 'SMS',
    label: 'SMS'
  }, {
    value: 'EMAIL',
    label: 'EMAIL'
  },
  {
    value: 'Whatsapp',
    label: 'Whatsapp'
  }
  ];

  receipent = ["SCHOOL","PRONTED"];
  displayField: boolean = false

  public carouselTile: NguCarouselConfig = {
    grid: { xs: 1, sm: 1, md: 2, lg: 1, all: 0 },
    slide: 1,
    speed: 250,
    point: {
      visible: true
    },
    load: 2,
    velocity: 0,
    touch: true,
    easing: 'cubic-bezier(0, 0, 0.2, 1)'
  };
  public carouselTileLine: NguCarouselConfig = {
    grid: { xs: 1, sm: 1, md: 2, lg: 4, all: 0 },
    slide: 1,
    speed: 250,
    point: {
      visible: true
    },
    load: 1,
    velocity: 0,
    touch: true,
    easing: 'cubic-bezier(0, 0, 0.2, 1)'
  };
  variables: string[] = [];

  constructor(private bsModalRef: BsModalRef,
    private quoteService: QuoteService,
    private formBuilder: FormBuilder,
    private spinner: NgxSpinnerService,
    public themeHelper: ThemeHelpersService,
    private messageService: MessageService,
    private toastr: ToastrService
  ) {
    this.createForm()
  }

  ngOnInit(): void {
    this.isEdit = this.mileNotification.milestoneId ? true : false;
    console.log(this.isEdit)
    this.setFormData()
    this.getTemplateVariables();

  }

  private createForm() {
    this.notificationForm = this.formBuilder.group({
      // type: new FormControl('', Validators.required),
      notificationType: new FormControl(null, Validators.required),
      recepientType: new FormControl(null, Validators.required),
      dltTemplateId: new FormControl('', Validators.required),
      templateName: new FormControl('', Validators.required),
      messageBody: new FormControl('', Validators.required),
      body: new FormControl('', Validators.required),
      subject: new FormControl('', Validators.required),
      selectedVariable: new FormControl('')
    });
  }

  private setFormData() {
    this.notificationForm.patchValue(this.mileNotification);
    console.log(this.mileNotification);
    //this.notificationForm.get('receipent_party').setValue(this.mileNotification['responsibleParty']);

  }

  getTemplateVariables() {
    this.spinner.show();
    this.messageService.getTemplateVariable('OS_MILESTONE_DEFAULT_NOTIFICATIONS').subscribe((result: string[]) => {
      if (result && result.length > 0) {
        this.variables = result;
      } else {
        this.variables = [];
      }
      this.spinner.hide();
    },
      error => {
        this.variables = [];
        this.spinner.hide();
      });
  }

  variableChanged() {
    const selectedVariable = this.notificationForm.get("selectedVariable").value;
    if (selectedVariable !== '') {
      const cursorPos = (<any>document.querySelectorAll('#body')[0]).selectionStart;
      var bodyContent = this.notificationForm.get("body").value;
      const insertText = [bodyContent.slice(0, cursorPos), `\${${selectedVariable}}`, bodyContent.slice(cursorPos)].join('');
      this.notificationForm.get("body").setValue(insertText);
      document.getElementById('body').focus();
    }
  }

  onGroupChange(data: any) {
    // if(data.label==='SMS'){
    //   this.displayField=!this.displayField
    // }
  }

  close() {
    this.bsModalRef.hide();
  }

  saveClose() {
    this.onClose.next(true);
    this.bsModalRef.hide();
  }

  save() {
    this.isFormSubmitted = true;
    this.notificationForm.value.milestoneId = this.milestoneId
    this.notificationForm.value.id = this.mileNotification.id
    const classroomCall = this.isEdit ? this.quoteService.updateNotification(this.notificationForm.value) : this.quoteService.addNotification(this.notificationForm.value);
    classroomCall.subscribe(
      () => {
        this.spinner.hide();
        this.toastr.success('Request has been submitted successfully.','Success');
        this.themeHelper.updateListener('updategetList', this.mileNotification);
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
