import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { SprintsPlanningComponent } from './sprints-planning.component';

describe('SprintsPlanningComponent', () => {
  let component: SprintsPlanningComponent;
  let fixture: ComponentFixture<SprintsPlanningComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ SprintsPlanningComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(SprintsPlanningComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
