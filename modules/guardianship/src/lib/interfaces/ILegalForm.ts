export interface ILegalForm {
    openingSurvey10: any;
    legalForm: ILegalFormData
}
export interface ILegalFormData {
    legalFormName: string;
    stage: string;
    graphQLFormName: string;
    component: string,
    blankFormUrl: string;
    isEmptyForm: boolean;
    title: string
}


export class legalFormStatus {
    constructor() {
        this.legalForms = new legalForm()
    }
    legalForms: legalForm
}


export class legalForm {
}