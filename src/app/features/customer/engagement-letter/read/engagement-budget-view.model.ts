export interface EngagementBudgetView {
    title: string;
    dateText: string;
    introduction: string;
    servicesTitle: string;
    procedures: EngagementBudgetProcedure[];
    legalClause: string | null;
    validityNotice: string;
    preparedBy: string;
}

export interface EngagementBudgetProcedure {
    title: string;
    feeText: string;
    legalTasks: string[];
}
