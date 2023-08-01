import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { AddEditExamPopupComponent } from './add-edit-exam-popup.component';

describe('AddEditExamPopupComponent', () => {
  let component: AddEditExamPopupComponent;
  let fixture: ComponentFixture<AddEditExamPopupComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ AddEditExamPopupComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(AddEditExamPopupComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
