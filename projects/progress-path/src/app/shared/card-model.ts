import { CardStatus, CardType, CardPriority, CardProgress } from "./card-status";

export class JLane {
  id: CardStatus;
  title: string;
  issues: JIssue[];
}

export interface JIssue {
  id: string;
  user:string;
  title: string;
  status: CardStatus;
  type: CardType;
  priority: CardPriority;
}

export interface Task {
  id:CardProgress,
  taskId: number;
  schoolCd: string;
  title: string;
  description: string;
  responsibleTeam: string | null;
  assignedTo: string;
  // ... other properties ...
}

export const MOCK_LANES: JLane[] = [
  {
    id: CardStatus.BACKLOG,
    title: "Backlog",
    issues: [
      {
        id: "0001",
        user:"Deep",
        priority: CardPriority.MEDIUM,
        status: CardStatus.BACKLOG,
        title: "School bags order for Akshar",
        type: CardType.STORY
      },
      {
        id: "0002",
        user:"Deep",
        priority: CardPriority.MEDIUM,
        status: CardStatus.BACKLOG,
        title: "Uniform order for Oxford",
        type: CardType.STORY
      }
    ]
  },
  {
    id: CardStatus.SELECTED,
    title: "Selected",
    issues: [
      {
        id: "0003",
        user:"Deep",
        priority: CardPriority.MEDIUM,
        status: CardStatus.SELECTED,
        title: "Shoes order for stAnns",
        type: CardType.STORY
      }
    ]
  },
  {
    id: CardStatus.IN_PROGRESS,
    title: "In Progress",
    issues: [
      {
        id: "0004",
        user:"Raj",
        priority: CardPriority.MEDIUM,
        status: CardStatus.IN_PROGRESS,
        title: "Food box order for Trinity",
        type: CardType.STORY
      }
    ]
  },
  {
    id: CardStatus.DONE,
    title: "Done",
    issues: [
      {
        id: "0005",
        user:"Raj",
        priority: CardPriority.MEDIUM,
        status: CardStatus.DONE,
        title: "Materials pickup for Akshara",
        type: CardType.STORY
      }
    ]
  }
];
