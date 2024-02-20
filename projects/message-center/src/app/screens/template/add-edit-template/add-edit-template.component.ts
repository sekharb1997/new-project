import { Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { Subject } from "rxjs";
import { Chapter, NotificationType, Shift, Template } from "models";
import { FormControl, FormGroup, Validators } from "@angular/forms";
import { BsModalRef, ModalOptions} from "ngx-bootstrap/modal";
import { LmsChaptersClassroomSubjectService } from "../../../../../../lms/src/app/core/service/lms-chapters-classroom-subject.service";
import { NgxSpinnerService } from "ngx-spinner";
import { AngularEditorConfig } from "@kolkov/angular-editor";
import { MessageService } from "@message-center-core";
import { ToastrService } from "ngx-toastr";
import {NguCarouselConfig} from "@ngu/carousel";

@Component({
  selector: 'app-add-edit-template',
  templateUrl: './add-edit-template.component.html',
  styleUrls: ['./add-edit-template.component.scss']
})
export class AddEditTemplateComponent implements OnInit {

    onClose: Subject<boolean> = new Subject();
    template: Template = new Template();
    classroomId: any;
    subjectId: any;
    editTemplate: Template;
    showNote = true;
    defaultTemplates: Template[] = [];
    messages: any[] = [];
    variables: string[] = [];
    showExisting: boolean = false;
    templateForm = new FormGroup({
        type: new FormControl('', Validators.required),
        category: new FormControl('', Validators.required),
        dltTempalteId: new FormControl(''),
        templateName: new FormControl('', Validators.required),
        subject: new FormControl(''),
        body: new FormControl('', Validators.required),
        defaultTemplates: new FormControl(''),
        selectedVariable: new FormControl(''),
    });
    type: String;
    public carouselTile: NguCarouselConfig = {
        grid: {xs: 1, sm: 1, md: 2, lg: 1, all: 0},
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
        grid: {xs: 1, sm: 1, md: 2, lg: 4, all: 0},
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

    isFormSubmitted: boolean;
    error: string;
    isEditable = true;
    readonly SMS = 'SMS';
    readonly EMAIL = 'EMAIL';
    readonly PUSH_MOBILE = 'PUSH_MOBILE';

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

    constructor(
        private bsModalRef: BsModalRef,
        private lmsChaptersClassroomSubjectService: LmsChaptersClassroomSubjectService,
        private spinner: NgxSpinnerService,
        private messageService: MessageService,
        public options: ModalOptions, private toastr: ToastrService) {

        const initialData: any = this.options.initialState;
        this.template = initialData?.templateData;
        if (this.template) {
            this.templateForm.patchValue(this.template);
            this.editTemplate = this.template;
        }
    }

    ngOnInit(): void {
        this.type = this.editTemplate['title'];
        if(this.type == "EMAIL" )
        {
            this.type = "Email";
        }
        if(this.type == "PUSH_MOBILE" )
        {
            this.type = "Mobile App Notification";
        }

        this.getDefaultTemplates();
        this.getTemplateVariables();
    }

    close() {
        this.bsModalRef.hide();
    }

    saveClose() {
        this.onClose.next(true);
        this.close();
    }

    save() {
        this.isFormSubmitted = true;
        if (this.templateForm.invalid) {
            return;
        }
        const formValue = this.templateForm.value;

        this.spinner.show();
        if (this.editTemplate?.id) {
            formValue.id = this?.editTemplate?.id;
            this.updateTemplate(formValue);
        } else {
            formValue.type = this.editTemplate.type;
            this.addTemplate(formValue);
        }
    }

    private updateTemplate(formValue) {
        this.messageService.updateTemplate(formValue).subscribe((template: Template) => {
                this.spinner.hide();
                this.toastr.success('Request has been submitted successfully.','Success');
            },
            error => {
                this.handleError(error);
            });
    }

    private addTemplate(formValue) {
        this.messageService.addTemplate(formValue).subscribe((template: Template) => {
                this.spinner.hide();
                this.toastr.success('Request has been submitted successfully.','Success');
            },
            error => {
                this.handleError(error);
            });
    }

    private handleError(error) {
        this.spinner.hide();
        if (error.status === 400) {
            this.error = error.message;
        } else if (error.status === 406) {
            this.toastr.error(error?.error?.message, 'Error');
        }
    }


    getDefaultTemplates() 
    {
        this.messageService.getDefaultTemplates(this.template?.type, this.template?.category).subscribe((result: Template[]) => {
            if (result && result.length > 0) {
                this.defaultTemplates = result;
                this.filterTemplates();
            } else {
                this.defaultTemplates  = [];
            }
        },
            error => {
              this.defaultTemplates  = [];
                this.spinner.hide();
            });
       } 
       
       filterTemplates()
       {
        this.defaultTemplates.forEach( template => {
                return this.messages.push(template);             
        });
       }

       itemClicked(event, item: any) {
        this.templateForm.get("dltTempalteId").setValue(item.dltTempalteId);
        this.templateForm.get("templateName").setValue(item.templateName);
        this.templateForm.get("subject").setValue(item.subject);
        this.templateForm.get("body").setValue(item.body);
    }

    getTemplateVariables() {
        this.spinner.show();
        this.messageService.getTemplateVariable(this.template?.category).subscribe((result: string[]) => {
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
        const selectedVariable = this.templateForm.get("selectedVariable").value;
        if (selectedVariable !== '') {
          const cursorPos = (<any>document.querySelectorAll('#body')[0]).selectionStart;
          var bodyContent = this.templateForm.get("body").value;
          const insertText = [bodyContent.slice(0, cursorPos), `\${${selectedVariable}}`, bodyContent.slice(cursorPos)].join('');
          this.templateForm.get("body").setValue(insertText);
          document.getElementById('body').focus();
        }
      }  
      
      onChange(isChecked: boolean) { 
        if (isChecked) {
          this.showExisting = true;
        } 
        else{
            this.showExisting = false;
        }
    }
    
}
