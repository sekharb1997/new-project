import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { StudentAssignmentCategoriesAccordionComponent } from './student-assignment-categories-accordion.component';

describe('StudentAssignmentCategoriesAccordionComponent', () => {
  let component: StudentAssignmentCategoriesAccordionComponent;
  let fixture: ComponentFixture<StudentAssignmentCategoriesAccordionComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ StudentAssignmentCategoriesAccordionComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(StudentAssignmentCategoriesAccordionComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
