import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { SinglePreviewComponent } from './single-preview.component';

describe('SinglePreviewComponent', () => {
    let component: SinglePreviewComponent;
    let fixture: ComponentFixture<SinglePreviewComponent>;

    beforeEach(async(() => {
        TestBed.configureTestingModule({
            declarations: [ SinglePreviewComponent ]
        })
        .compileComponents();
    }));

    beforeEach(() => {
        fixture = TestBed.createComponent(SinglePreviewComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
    });

    it('should be created', () => {
        expect(component).toBeTruthy();
    });
});