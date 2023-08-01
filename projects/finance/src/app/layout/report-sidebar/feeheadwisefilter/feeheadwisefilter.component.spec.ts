import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { FeeheadwisefilterComponent } from './feeheadwisefilter.component';

describe('FeeheadwisefilterComponent', () => {
  let component: FeeheadwisefilterComponent;
  let fixture: ComponentFixture<FeeheadwisefilterComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ FeeheadwisefilterComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(FeeheadwisefilterComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
