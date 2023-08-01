import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { AssigneeFilterComponent } from './assignee-filter.component';

describe('AssigneeFilterComponent', () => {
  let component: AssigneeFilterComponent;
  let fixture: ComponentFixture<AssigneeFilterComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ AssigneeFilterComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(AssigneeFilterComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
