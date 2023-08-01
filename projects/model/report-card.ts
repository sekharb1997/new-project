export class ReportCardSetup {
    classroomId: number;
    reportCardSetupId: number;
    examType: string;
    templateName: string;
    displayName: string;
    recordStatus: string;
    headerLine1?: string;
    headerLine2?: string;
    headerLine3?: string;
}

export class TemplateData {
    id: number;
    temlateCode: string;
    displayName: string;
    notes: string;
}