export enum CardStatus {
    BACKLOG = 'Backlog',
    SELECTED = 'Selected',
    IN_PROGRESS = 'InProgress',
    DONE = 'Done'
  }

  export enum CardProgress {
    NEW = 'New',
    In_Progress = 'InProgress',
    Dev_Completed = 'Dev_Completed',
    Finished = 'Finished',
    Ready_To_Testing = 'Ready_To_Testing'

  }
  
  export enum CardType {
    STORY = 'Story',
    TASK = 'Task',
    BUG = 'Bug'
  }
  
  export enum CardPriority {
    LOWEST = 'Lowest',
    LOW = 'Low',
    MEDIUM = 'Medium',
    HIGH = 'High',
    HIGHEST = 'Highest'
  }