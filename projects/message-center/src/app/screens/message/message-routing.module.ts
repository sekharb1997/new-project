import { Routes, RouterModule } from "@angular/router";
import { NgModule } from "@angular/core";
import { MessageListComponent } from './list/list.component';
import { MessageComponent } from './message.component';

const routes: Routes = [
    {
        path: "",
        component: MessageComponent,
        children: [
            { path: "", redirectTo: "list", pathMatch: "full" },
            { path: "list", component: MessageListComponent }
        ],
    },
];

@NgModule({
    imports: [RouterModule.forChild(routes)],
    exports: [RouterModule],
})
export class MessageRoutingModule {}

export const MessageRoutingComponents = [
    MessageComponent, MessageListComponent
];
