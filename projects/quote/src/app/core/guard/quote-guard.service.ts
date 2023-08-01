import { Injectable } from '@angular/core';
import { Router, CanActivate } from '@angular/router';
import { Catergory } from '../constant';
import { QuoteService } from '../service';

@Injectable({
  providedIn: "root"
})
export class QuotationGuard implements CanActivate {
  publishers: any = [];

  constructor(private router: Router, private quoteService: QuoteService) { }

  canActivate() {

    const promise = this.quoteService.getPreferencesByCategory(Catergory.Publisher).toPromise();
    promise.then((data: any[]) => {

      if (data && data.length) {
        this.router.navigateByUrl('/dashboard');
        return;
      }
    }, (error) => {

      return true;
    })
    
    return true;
  }
}
