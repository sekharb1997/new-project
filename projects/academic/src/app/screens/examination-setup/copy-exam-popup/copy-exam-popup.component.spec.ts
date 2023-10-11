import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { CopyExamPopupComponent } from './copy-exam-popup.component';

describe('CopyExamPopupComponent', () => {
  let component: CopyExamPopupComponent;
  let fixture: ComponentFixture<CopyExamPopupComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ CopyExamPopupComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(CopyExamPopupComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
