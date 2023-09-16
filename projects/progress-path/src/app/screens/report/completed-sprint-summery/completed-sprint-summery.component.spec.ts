import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { CompletedSprintSummeryComponent } from './completed-sprint-summery.component';

describe('CompletedSprintSummeryComponent', () => {
  let component: CompletedSprintSummeryComponent;
  let fixture: ComponentFixture<CompletedSprintSummeryComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ CompletedSprintSummeryComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(CompletedSprintSummeryComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
