import { notificationAlert } from "./enum/newNotification";
// import { NotificationType } from "./enum/notificationType";

export class Notfications {

    id: number;
    notificationType: string;
    receipent_party: string;
    dltTemplateId: string; 
    type: notificationAlert 
    templateName: string;
    messageBody: string;
    subject: string;
    milestoneId: any;

}