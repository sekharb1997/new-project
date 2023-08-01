import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { AssignmentStudentMappingPopupComponent } from './assignment-student-mapping-popup.component';

describe('AssignmentStudentMappingPopupComponent', () => {
  let component: AssignmentStudentMappingPopupComponent;
  let fixture: ComponentFixture<AssignmentStudentMappingPopupComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ AssignmentStudentMappingPopupComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(AssignmentStudentMappingPopupComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
