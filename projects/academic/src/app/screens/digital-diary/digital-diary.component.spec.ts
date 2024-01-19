import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { DigitalDiaryComponent } from './digital-diary.component';

describe('DigitalDiaryComponent', () => {
  let component: DigitalDiaryComponent;
  let fixture: ComponentFixture<DigitalDiaryComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ DigitalDiaryComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(DigitalDiaryComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
