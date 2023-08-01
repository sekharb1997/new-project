import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { TeacherPopupComponent } from './teacher-popup.component';

describe('TeacherPopupComponent', () => {
  let component: TeacherPopupComponent;
  let fixture: ComponentFixture<TeacherPopupComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ TeacherPopupComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(TeacherPopupComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
