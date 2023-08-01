import { Notes } from './notes';

export class Enquiry {
    aadharNbr: any
    academicYear: string;
    admittedClass: any;
    admittedDate: string;
    assignedDate: string;
    assignedTo: any;
    boardingType: string;
    campaignArea: string;
    channel: string;
    classroomId: any;
    contactDTO: any;
    dateOfBirth: string;
    dropDate: string;
    dropOutReason: string;
    enquiryDate: string;
    enquiryId: number;
    enquiryStatus: string;
    gender: string;
    leadSource: string;
    motherTongue: string;
    nextFollowUpDate: string;
    notesList: Notes[]
    parentAnualIncome: any
    previousSchool: string;
    referredBy: string;
    religion: string;
    studentFirstName: string;
    studentLastName: string;
    studentProfileId: any
}

export class Stats {
    key: string;
    status: string;
    count: number;
}
