import { Component } from '@angular/core';
import { BsModalRef } from 'ngx-bootstrap/modal';

@Component({
  selector: 'app-progress-preview',
  templateUrl: './progress-preview.component.html',
  styleUrls: ['./progress-preview.component.scss']
})
export class ProgressPreviewComponent {
  previewUrl: any;
  defaultPreview = 'No Preview Available';
  templateName: string;

  constructor(private bsModalRef: BsModalRef) { }

  close() {
    this.bsModalRef.hide();
  }
}
