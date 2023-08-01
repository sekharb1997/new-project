import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { ImportStudentFeePopupComponent } from './import-student-fee-popup.component';

describe('ImportStudentFeePopupComponent', () => {
  let component: ImportStudentFeePopupComponent;
  let fixture: ComponentFixture<ImportStudentFeePopupComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ ImportStudentFeePopupComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ImportStudentFeePopupComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
