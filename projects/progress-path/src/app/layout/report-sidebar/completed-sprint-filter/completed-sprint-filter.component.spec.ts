import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { CompletedSprintFilterComponent } from './completed-sprint-filter.component';

describe('CompletedSprintFilterComponent', () => {
  let component: CompletedSprintFilterComponent;
  let fixture: ComponentFixture<CompletedSprintFilterComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ CompletedSprintFilterComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(CompletedSprintFilterComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
