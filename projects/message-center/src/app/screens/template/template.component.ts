import { Component, OnInit } from '@angular/core';
import { MessageService } from '@message-center-core';
import { NgxSpinnerService } from 'ngx-spinner';
import { BsModalRef, BsModalService } from 'ngx-bootstrap/modal';
import { DefaultTemplateComponent } from './default-template/default-template.component';
import { ToastrService } from 'ngx-toastr';
import { ActivatedRoute } from '@angular/router';
import { NotificationType, Template } from 'models';
import { RoleService } from 'projects/common/src/lib';
import { AngularEditorConfig } from '@kolkov/angular-editor';
import { AddEditTemplateComponent } from "./add-edit-template/add-edit-template.component";

@Component({
  selector: 'app-template',
  templateUrl: './template.component.html',
  styleUrls: ['./template.component.scss']
})
export class TemplateComponent implements OnInit {
  showNote = true;
  templates: Template[] = [];
  categories: any[] = [];
  total: number;
  selectedTemplates: Template[] = [];
  selectedTemplate: Template;
  selectedCategory: any;
  originalTemplate: any;
  originalCategory: any;
  isEditable = false;
  variables: string[] = [];
  selectedVariable: string = '';
  selectTemplateModalRef: BsModalRef;
  notificationType: string = "SMS";
  category: string = '';
  readonly SMS = 'SMS';
  readonly EMAIL = 'EMAIL';
  readonly PUSH_MOBILE = 'PUSH_MOBILE';
  htmlContent = '';
  notificationTypes: { label: string; value: any }[] =[];
  otherExpenseIncomeModalRef: BsModalRef;
  categoryDisplayName: string;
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

    error: string;

  constructor(
    private spinner: NgxSpinnerService,
    private messageService: MessageService,
    private activedRoute: ActivatedRoute,
    private modalService: BsModalService,
    private toastr: ToastrService,
    private roleService: RoleService
  ) { }

  ngOnInit(): void {
    this.getCategories(true);
    const notifications = Object.keys(NotificationType)
          .map(label => (
            { label, value: NotificationType[label] }));
    notifications.forEach( type =>{
      if(type.label == "SMS" && this.securityRights("SMS_TEMPLATES_VIEW"))
      {
        this.notificationTypes.push({label:type.label, value: NotificationType[type.label] });
      }
      if(type.label == "EMAIL" && this.securityRights("EMAIL_TEMPLATES_VIEW"))
      {
        this.notificationTypes.push({label:type.label, value: NotificationType[type.label] });
      }
      if(type.label == "PUSH_MOBILE" && this.securityRights("PUSH_NOTIFICATION_TEMPLATES_VIEW"))
      {
        this.notificationTypes.push({label:type.label, value: NotificationType[type.label] });
      }
    });
    this.getQueryData();
  }

  categoryChanged(category) {
    this.category = category.fieldName;
    this.categoryDisplayName = category.displayValue;
    console.log('category : ' + JSON.stringify(category));
    this.originalCategory = category;
    this.selectedTemplate = category;
    this.selectedCategory = category;
    this.getTemplates();
    //this.getTemplateVariables();
  }

  handleNotificationTypeChange() {
    this.getTemplates();
  }

  copyTemplate(rowIndex: number) {
    let temp = this.selectedTemplates[rowIndex].body;
   // temp = temp.replace(/\${/g, '#').replace(/}/g, '#');

    this.variables.forEach(e => {
      temp = temp.replace(e, 'var');
    });

    var input = document.createElement('textarea');
    input.innerHTML = temp;
    document.body.appendChild(input);
    input.select();
    var result = document.execCommand('copy');
    document.body.removeChild(input);

    this.toastr.success('DLT Message Body is copied to clipboard');
  }

  getTemplates() {
    this.spinner.show();
    const searchData = {
        notificationType: this.notificationType,
        category: this.category
    };
    this.messageService.getAllTemplates(searchData).subscribe((result: Template[]) => {
      if (result && result.length > 0) {
        this.templates = result;
        this.selectedTemplate = this.templates[0];
        this.selectedTemplates = this.templates;
      } else {
        this.templates = [];
        this.selectedTemplates = [];
      }
      this.total = this.selectedTemplates.length;
      this.spinner.hide();
    },
      error => {
        this.templates = [];
        this.selectedTemplates = [];
        this.spinner.hide();
      });
  }

  getCategories(onInit: boolean) {
        this.spinner.show();
        this.messageService.getCategories().subscribe((result: any[]) => {
                if (result && result.length > 0) {
                    this.categories = result;
                    this.selectedCategory = this.categories[0];
                    this.category = this.selectedCategory.fieldName;
                    this.categoryDisplayName = this.selectedCategory.displayValue;
                    if (onInit) {
                        this.getTemplates();
                    }
                } else {
                    this.categories = [];
                }
                this.spinner.hide();
            },
            error => {
                this.categories = [];
                this.spinner.hide();
            });
    }

    editClick() {
      this.isEditable = true;
      this.config.editable = this.isEditable;
  }

  updateTemplate() {
    this.spinner.show();
    this.messageService.updateTemplate(this.selectedTemplate).subscribe((result: Template) => {
      if (result) {
        this.selectedTemplate = result;
        this.isEditable = false;
        this.config.editable = this.isEditable;
      }
      this.spinner.hide();
    },
      error => {
        this.spinner.hide();
      });
  }

  getTemplateVariables() {
    this.spinner.show();
    this.messageService.getTemplateVariable(this.selectedTemplate?.category).subscribe((result: string[]) => {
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

  onCancel() {
    this.isEditable = false;
    this.messageService.getTemplates(this.notificationType).subscribe((result: Template[]) => {
      if (result && result.length > 0) {
        this.templates = result;
        const temp = this.templates.filter(item => item['id'] == this.originalTemplate['id']);
        if (temp && temp.length > 0) {
          this.selectedTemplate = temp[0];
        }
      } else {
        this.templates = [];
      }
      this.spinner.hide();
    },
      error => {
        this.templates = [];
        this.spinner.hide();
      });
  }

    deleteTemplate(rowIndex: number, row: any) {
        this.messageService.deleteTemplate(row.id).subscribe(() => {
            this.toastr.success('Request has been submitted successfully.','Success');
            this.selectedTemplates.splice(rowIndex, 1);
        });
    }

    editTemplate(rowIndex?: number, templateId?: number) {
        let initialState;
        if (rowIndex !== undefined && rowIndex !== null) {
            const templatesData = this.selectedTemplates[rowIndex];
            initialState = {
                templateData: { ...templatesData,categoryDisplayName: this.categoryDisplayName, title:this.notificationType },
            };
        } else {
            const templatesData = {
                type: this.notificationType,
                category: this.category,
                categoryDisplayName: this.categoryDisplayName,
                title:this.notificationType };
            initialState = {
                templateData: { ...templatesData },
            };
        }
        this.otherExpenseIncomeModalRef = this.modalService.show(AddEditTemplateComponent, { initialState, class: "modal-lg" });
        this.otherExpenseIncomeModalRef.content.onClose.subscribe((result) => {
            if (result) {
                if (this.notificationType != null) {
                    const searchParams = {
                        notificationType: this.notificationType,
                        category: this.category
                    };

                    this.spinner.show();
                    const searchData = {
                        notificationType: this.notificationType,
                        category: this.category
                    };
                    this.messageService.getAllTemplates(searchData).subscribe((res) => {
                        this.spinner.hide();
                        console.log('res' + JSON.stringify(res));
                        this.selectedTemplates = res;
                        this.total = res.length;
                        /*if (responseLength === (this.selectedPageSize ?? 10)) {
                            this.pageSizes = [10, 20, 50, 100];
                            this.selectedPageSize = responseLength;
                        } else {
                            this.pageSizes = [10, 20, 50, 100, responseLength];
                            this.selectedPageSize = responseLength;
                        }*/
                    }, err => {
                        this.handleError(err);
                    });
                }
            }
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

    variableChanged() {
    if (this.selectedVariable !== '') {
      const cursorPos = (<any>document.querySelectorAll('#selectedTemplateBody')[0]).selectionStart;
      const insertText = [this.selectedTemplate?.body.slice(0, cursorPos), `\${${this.selectedVariable}}`, this.selectedTemplate?.body.slice(cursorPos)].join('');
      this.selectedTemplate.body = insertText;
      document.getElementById('selectedTemplateBody').focus();
    }
  }

  selectDefaultTemplate() {
    const initialState = {
      selectedTemplate: this.selectedTemplate
    };
    this.selectTemplateModalRef = this.modalService.show(DefaultTemplateComponent, { initialState, class: "modal-xl" });
    this.selectTemplateModalRef.content.onClose.subscribe((response: any) => {
      if (response?.body) {
        this.selectedTemplate.body = response?.body
      }
    });
  }

  securityRightsForEdit(selectedNotificationType: string) {
      let group = 'SMS_TEMPLATES_EDIT';
      if (selectedNotificationType === this.SMS) {
          group = 'SMS_TEMPLATES_EDIT';
      } else if (selectedNotificationType === this.EMAIL) {
          group = 'EMAIL_TEMPLATES_EDIT';
      } else if (selectedNotificationType === this.PUSH_MOBILE) {
          group = 'PUSH_NOTIFICATION_TEMPLATES_EDIT';
      }
      return this.roleService.securityRights(group);
  }

  securityRightsForDelete(selectedNotificationType: string) {
    let group = 'SMS_TEMPLATES_DELETE';
    if (selectedNotificationType === this.SMS) {
        group = 'SMS_TEMPLATES_DELETE';
    } else if (selectedNotificationType === this.EMAIL) {
        group = 'EMAIL_TEMPLATES_DELETE';
    } else if (selectedNotificationType === this.PUSH_MOBILE) {
        group = 'PUSH_NOTIFICATION_TEMPLATES_DELETE';
    }
    return this.roleService.securityRights(group);
}

securityRightsForAdd(selectedNotificationType: string) {
  let group = 'SMS_TEMPLATES_ADD';
  if (selectedNotificationType === this.SMS) {
      group = 'SMS_TEMPLATES_ADD';
  } else if (selectedNotificationType === this.EMAIL) {
      group = 'EMAIL_TEMPLATES_ADD';
  } else if (selectedNotificationType === this.PUSH_MOBILE) {
      group = 'PUSH_NOTIFICATION_TEMPLATES_ADD';
  }
  return this.roleService.securityRights(group);
}

securityRights(role: string) {
  return this.roleService.securityRights(role);
}
  private getQueryData() {
    this.activedRoute.queryParams.subscribe(result => {
        this.setData(result);
    });
}

  private setData(params){
    console.log('params '+JSON.stringify(params));
    this.notificationType = params?.notificationType;
    if(params?.notificationType == 'Email')
    {
      this.notificationType = "EMAIL";
    }  
    if(params?.notificationType == 'Mobile App Notification')
    {
      this.notificationType = "PUSH_MOBILE";
    } 
    
  }

}
