export class AttendanceStat {
    key: string;
    name: string;
    value: string | number;
    color: string;
}

export class StudentFeedBack {
    content: FeedBackContent[]
    empty: boolean;
    first: boolean;
    last: boolean;
    number: number;
    numberOfElements: number;
    pageable: any;
    size: number;
    sort: any;
    totalElements: number;
    totalPages: number;
}

export class FeedBackContent {
    category: string;
    feedBackGivenBy: string;
    feedbackGivenDate: string;
    feedbackId: number;
    message: string;
    readFlag: string;
    recordStatus: string;
    studentProfileId: number;
}

export class FeesStats {
    AmountPaid: number;
    DueAmount: number;
    FinalFeeAmount: number;
    OverDueAmount: number;
}

export class FeesStatsChart {
    value: number;
    name: string;
    legend: string;
}