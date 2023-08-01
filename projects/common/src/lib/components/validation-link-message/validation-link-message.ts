import { Component, Input } from '@angular/core';
import { FormControl } from '@angular/forms';
import { ValidationLinkService } from './validation-link-message-service';

@Component({
    selector: 'validation-link-message',
    template: `
        <div class="app-text-danger" [hidden]="!errorMessage" [innerHTML]="errorMessage"></div>
    `,
    styles: [`
        .app-text-danger{
            width: 100%;
            margin-top: 0.25rem;
        }
    `],
})
export class ValidationLinkMessage {

    @Input("control")
    control: FormControl;

    @Input("message")
    message: string;

    @Input("isFormSubmitted")
    formSubmitted: boolean;

    @Input("link")
    link: string;

    constructor() { }

    get errorMessage() {
        for (let propertyName in this.control?.errors) {
            if (this.control.errors.hasOwnProperty(propertyName) && (this.control.touched || this.formSubmitted)) {
                return ValidationLinkService.getValidatorErrorMessage(propertyName, this.control.errors[propertyName], this.message, this.link);
            }
        }
        return null;
    }
}

