import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { AssignmentWiseFilterComponent } from './assignment-wise-filter.component';

describe('AssignmentWiseFilterComponent', () => {
  let component: AssignmentWiseFilterComponent;
  let fixture: ComponentFixture<AssignmentWiseFilterComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ AssignmentWiseFilterComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(AssignmentWiseFilterComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
