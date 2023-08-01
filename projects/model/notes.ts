export class Notes {
    auditFields?: AuditFields;
    description: string;
    enquiryId: number;
    noteId?: number;
    nextFollowUpDate: string;
}

export class AuditFields {
    createdBy: string;
    createdTs: any;
    updatedBy: string;
    updatedTs: any;
}
