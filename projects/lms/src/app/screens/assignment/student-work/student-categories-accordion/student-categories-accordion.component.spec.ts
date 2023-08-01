import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { StudentCategoriesAccordionComponent } from './student-categories-accordion.component';

describe('StudentCategoriesAccordionComponent', () => {
  let component: StudentCategoriesAccordionComponent;
  let fixture: ComponentFixture<StudentCategoriesAccordionComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ StudentCategoriesAccordionComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(StudentCategoriesAccordionComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
