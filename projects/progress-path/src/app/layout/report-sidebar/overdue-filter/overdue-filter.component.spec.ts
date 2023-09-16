import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { OverdueFilterComponent } from './overdue-filter.component';

describe('OverdueFilterComponent', () => {
  let component: OverdueFilterComponent;
  let fixture: ComponentFixture<OverdueFilterComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ OverdueFilterComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(OverdueFilterComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
