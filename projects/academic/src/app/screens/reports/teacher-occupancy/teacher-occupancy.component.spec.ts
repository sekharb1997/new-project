import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { TeacherOccupancyComponent } from './teacher-occupancy.component';

describe('TeacherOccupancyComponent', () => {
  let component: TeacherOccupancyComponent;
  let fixture: ComponentFixture<TeacherOccupancyComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ TeacherOccupancyComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(TeacherOccupancyComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
