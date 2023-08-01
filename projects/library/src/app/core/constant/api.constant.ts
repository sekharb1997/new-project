import { environment } from "../../../environments/environment";

const apiPath = environment.apiPath;

export const APIConstant = {
    basePath: apiPath,

    // Member
    memberSearch: `${apiPath}/members/smartSearch`,
    members: `${apiPath}/members/`,

    memberActiveCount: `${apiPath}/members/count`,

    // Transactions
    transactions: `${apiPath}/transactions/`,
    bookissue: `${apiPath}/transactions/issue`,
    transactionsCount: `${apiPath}/transactions/count`,

    // Subscriptions
    subscriptions: `${apiPath}/subscriptions/`,
    subscriptionsReportByStatus: `${apiPath}/subscriptions/reports/countByStatus`,

    // Waiting List
    waitinglist: `${apiPath}/waitingList/`,

    // Punchdata
    punchDataVisitorReport: `${apiPath}/punchdata/visitorReport`,

    // Books
    bookSearch: `${apiPath}/books/smartSearch`,
    books: `${apiPath}/books/`,
    bookCount: `${apiPath}/books/count`,

    // Purchases
    purchases: `${apiPath}/purchases/`,

    // reports
    membersReport: `${apiPath}/members/reports`,
    booksReport: `${apiPath}/books/reports`,
    transactionsReport: `${apiPath}/transactions/reports`,
    transactionsByDueDateReport: `${apiPath}/transactions/reports/byDueDate`,
    subscriptionsByStatusReport: `${apiPath}/subscriptions/reports/byStatus`,
    subscriptionsExpiringSoonReport: `${apiPath}/subscriptions/reports/expiringOnOrBefore`,
}


export const PublicAPI = [];