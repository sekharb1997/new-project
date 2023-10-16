import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { CopyExamSchedulePopupComponent } from './copy-exam-schedule-popup.component';

describe('CopyExamSchedulePopupComponent', () => {
  let component: CopyExamSchedulePopupComponent;
  let fixture: ComponentFixture<CopyExamSchedulePopupComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ CopyExamSchedulePopupComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(CopyExamSchedulePopupComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
