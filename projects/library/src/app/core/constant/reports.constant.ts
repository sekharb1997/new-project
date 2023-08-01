import { TransactionStatus } from './common.constant';

export class ReportType {
    text: string;
    path: string;
    queryParams?: { [key: string]: string };
}

export const Reports: Record<string, ReportType[]> = {
    'Book Reports': [{
        text: "All Book",
        path: 'book',
    }, {
        text: "By Category",
        path: 'book',
        queryParams: { filter: "category" }
    }, {
        text: "By Author",
        path: 'book',
        queryParams: { filter: "author" }
    }, {
        text: "All Subject",
        path: 'book',
        queryParams: { filter: "subject" }
    }],
    'Member Reports': [{
        text: "All Member",
        path: 'member',
    }, {
        text: "Employee Reports",
        path: 'member',
        queryParams: { filter: "Employee" }
    }, {
        text: "Student Reports",
        path: 'member',
        queryParams: { filter: "Student" }
    }],
    'Subscription Reports': [{
        text: 'All Subscription',
        path: 'subscription'
    }, {
        text: 'Expiring Soon',
        path: 'subscription-expiring-soon'
    }, {
        text: 'By Status',
        path: 'subscription',
        queryParams: { filter: "status" }
    }],
    'Transaction Reports': [{
        text: 'View All Transactions',
        path: 'transactions'
    }, {
        text: 'All Issued Books',
        path: 'transactions',
        queryParams: { status: TransactionStatus.Issued }
    }, {
        text: 'Overdue Books',
        path: 'transactions',
        queryParams: { status: TransactionStatus.Overdue }
    }, {
        text: 'Due Today',
        path: 'books-due-today'
    }],
    'Waiting List Report': [{
        text: 'All Waiting List',
        path: 'waiting-list'
    }]
};