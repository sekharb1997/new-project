import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { AddEditDocumentTemplateComponent } from './add-edit-document-template.component';

describe('AddEditDocumentTemplateComponent', () => {
  let component: AddEditDocumentTemplateComponent;
  let fixture: ComponentFixture<AddEditDocumentTemplateComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ AddEditDocumentTemplateComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(AddEditDocumentTemplateComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
