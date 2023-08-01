import { Injectable } from "@angular/core";
import { NotificationType, School } from "models";
import { CRUDService, BaseService, CommonUtility } from "projects/common/src/public-api";
import { Observable } from 'rxjs';
import { APIConstant } from "../constant";

@Injectable({
    providedIn: "root",
})
export class NotificationService extends CRUDService<any> {
    constructor(protected baseService: BaseService) {
        super(baseService, APIConstant.notificationReport + "/");
    }

    getNotificationReport(notificationType: String, fromDate: string, toDate: string): Observable<string[]> {
        let params = CommonUtility.convertObjectToParams({ notificationType, fromDate, toDate });
        return this.baseService.get<string[]>(`${APIConstant.notificationReport}?${params}`);
    }

    getNotificationsByMessageRef(messageRefId: string, status: string, size: number): Observable<string[]> {
        let params = CommonUtility.convertObjectToParams({ messageRefId, status, size, page: 0 });
        return this.baseService.get<string[]>(`${APIConstant.notifications}?${params}`);
    }

    getNotificationsByNotificationCategory(input:any): Observable<string[]> {
        let params = CommonUtility.convertObjectToParams(input);
        return this.baseService.get<string[]>(`${APIConstant.notificationCategory}?${params}`);
    }

    getSMSPackages(): Observable<any[]> {
        return this.baseService.get<any[]>(`${APIConstant.smsPackages}`);
    }

    getSchoolProfile(): Observable<School> {
        return this.baseService.get<School>(`${APIConstant.schoolProfile}`);
    }

    getRedirectProperties(requestBody: any): Observable<any> {
        return this.baseService.post<any>(`${APIConstant.redirectProperties}`, requestBody);
    }

    hitGateWay(data: any): Observable<void> {
        // data.MOBILE_NO = "9966956726";
        // data.ORDER_ID = "7891611048589096";
        // data.TXN_AMOUNT = "2260.00";
        // data.MERCHANT_KEY = "BC50nb";
        // data.PRODUCT_INFO = "{\"paymentParts\":[{\"merchantId\":\"4825050\",\"name\":\"AKTSD_2260.0_1611048589096\",\"description\":\"BULK_SMS\",\"commission\":\"0.00\",\"value\":\"2260.00\"}]}";
        // data.EMAIL = "ga@gmail.com";
        // data.CHECKSUMHASH = "7f9297f5b88cb09475b127899307b9c0b60250fbd2f1410c099476eeb7eee56a59d7ab804f2355ea71c61bed6edf48c7fe92c23fce8d41b090cd07fd09a99048";
        // data.URL = "https://test.payu.in/_payment";
        // data.CUST_NAME = "Greenwich Academy";
        // data.MERCHANT_ID = "4825049";
        var DEBUG = false;
        //create a form
        var form = document.createElement("form");
        form.setAttribute('method', "post");
        form.setAttribute('action', data.URL);

        //create input element
        var i = document.createElement("input");
        i.type = "hidden";
        i.name = "key";
        i.id = "key";
        i.value = data.MERCHANT_KEY;

        //create input
        var c = document.createElement("input");
        c.type = "hidden";
        c.id = "txnid";
        c.name = "txnid";
        c.value = data.ORDER_ID;

        //create input
        var d = document.createElement("input");
        d.type = "hidden";
        d.id = "productinfo";
        d.name = "productinfo";
        d.value = data.PRODUCT_INFO;

        //create input
        var g = document.createElement("input");
        g.type = "hidden";
        g.id = "firstname";
        g.name = "firstname";
        g.value = data.CUST_NAME;

        //create input
        var f = document.createElement("input");
        f.type = "hidden";
        f.id = "amount";
        f.name = "amount";
        f.value = data.TXN_AMOUNT;

        //create input
        var h = document.createElement("input");
        h.type = "hidden";
        h.id = "email";
        h.name = "email";
        h.value = data.EMAIL;

        //create input
        var j = document.createElement("input");
        j.type = "hidden";
        j.id = "phone";
        j.name = "phone";
        j.value = data.MOBILE_NO;

        //create input
        var e = document.createElement("input");
        e.type = "hidden";
        e.id = "surl";
        e.name = "surl";
        e.value = 'http://mc.schooladminportal.com/recharge-success';

        //create input
        var k = document.createElement("input");
        k.type = "hidden";
        k.id = "furl";
        k.name = "furl";
        k.value = 'http://mc.schooladminportal.com/recharge-failure';

        //create input
        var l = document.createElement("input");
        l.type = "hidden";
        l.id = "hash";
        l.name = "hash";
        l.value = data.CHECKSUMHASH;

        //create input
        var m = document.createElement("input");
        m.type = "hidden";
        m.id = "service_provider";
        m.name = "service_provider";
        m.value = "payu_paisa";

        //create input
        var n = document.createElement("input");
        n.type = "hidden";
        n.id = "udf1";
        n.name = "udf1";
        n.value = data.udf1;

        //create input
        var o = document.createElement("input");
        o.type = "hidden";
        o.id = "udf2";
        o.name = "udf2";
        o.value = data.udf2;

        var p = document.createElement("input");
        p.type = "hidden";
        p.id = "udf3";
        p.name = "udf3";
        p.value = "";

        var q = document.createElement("input");
        q.type = "hidden";
        q.id = "udf4";
        q.name = "udf4";
        q.value = "";

        var r = document.createElement("input");
        r.type = "hidden";
        r.id = "udf5";
        r.name = "udf5";
        r.value = "";


        //create a button
        var s = document.createElement("input");
        s.type = "submit";
        s.value = "Submit";

        // add all elements to the form
        form.appendChild(i);
        form.appendChild(c);
        form.appendChild(d);
        form.appendChild(e);
        form.appendChild(f);
        form.appendChild(g);
        form.appendChild(h);
        form.appendChild(j);
        form.appendChild(k);
        form.appendChild(l);
        form.appendChild(m);
        form.appendChild(n);
        form.appendChild(o);
        form.appendChild(p);
        form.appendChild(q);
        form.appendChild(r);
        form.appendChild(s);
        document.body.appendChild(form);

        if (DEBUG) {
            i.value = "oyYWVhd9";
            // a.value = "kz6f9iX2Kl";
        }

        form.submit();
        return;
    }

}