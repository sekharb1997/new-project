import { Component, OnInit } from '@angular/core';
import { MessageService } from '@message-center-core';
import { Template } from 'models';
import { BsModalRef } from 'ngx-bootstrap/modal';
import { NgxSpinnerService } from 'ngx-spinner';
import { Subject } from 'rxjs';

@Component({
  selector: 'app-default-template',
  templateUrl: './default-template.component.html',
  styleUrls: ['./default-template.component.scss']
})
export class DefaultTemplateComponent implements OnInit {

  onClose: Subject<Template> = new Subject();
  selectedTemplate: Template;
  defaultTemplates: Template[] = [];
  selected: Template;

  constructor(
    private spinner: NgxSpinnerService,
    private messageService: MessageService,
    private bsModalRef: BsModalRef
  ) { }

  ngOnInit(): void {
    this.getDefaultTemplates();
  }

  close() {
    this.bsModalRef.hide();
  }

  saveClose() {
    if (this.selected?.body) {
      this.onClose.next(this.selected);
      this.bsModalRef.hide();
    }
  }

  getDefaultTemplates() {
    this.spinner.show();
    this.messageService.getDefaultTemplates(this.selectedTemplate?.type, this.selectedTemplate?.category).subscribe((result: Template[]) => {
        if (result && result.length > 0) {
            this.defaultTemplates = result;
        } else {
            this.defaultTemplates  = [];
        }
        this.spinner.hide();
    },
        error => {
          this.defaultTemplates  = [];
            this.spinner.hide();
        });
   }

   selectDefaultTemplate(template: Template) {
     this.selected = template;
   }

}
