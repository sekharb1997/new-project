import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { StudentWorkMainComponent } from './student-work-main.component';

describe('StudentWorkMainComponent', () => {
  let component: StudentWorkMainComponent;
  let fixture: ComponentFixture<StudentWorkMainComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ StudentWorkMainComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(StudentWorkMainComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
