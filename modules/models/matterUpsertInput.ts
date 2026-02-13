export class MatterUpsertInput {
    matterName: string;
    matterId: string;
    status: string;
    createdOn: any;
    matterType: string;
    isArchive: boolean;
    courtId: string;
    attorneyId: string;
    clientFirstName: string;
    clientLastName: string;
    clientMiddleName: string;
    emailAddress: string;
    primaryPhoneNumber: string;
    streetAddress: string;
    city: string;
    state: string;
    country: string;
    zipCode: string;
    judgeId: string;
    stage: string;
    stageStatus: string;
    postOffice: string;
    county: string;
    signingAuthority: string;
    constructor() {
        this.county = "";
        this.postOffice = '';
        this.stage = '';
        this.stageStatus = '';
        this.judgeId = '';
        this.matterName = '';
        this.matterId = '';
        this.status = '';
        this.matterType = '';
        this.isArchive = false;
        this.courtId = '';
        this.attorneyId = '';

        this.clientFirstName = '';
        this.clientLastName = '';
        this.clientMiddleName = '';
        this.emailAddress = '';
        this.primaryPhoneNumber = '';
        this.streetAddress = '';
        this.city = '';
        this.state = '';
        this.country = '';
        this.zipCode = '';
        this.signingAuthority = '';
    }
}



export class MatterEditUpsertInput {
    id: string;
    matterName: string;
    matterId: string;
    status: string;
    createdOn: any;
    matterType: string;
    isArchive: boolean;
    courtId: string;
    attorneyId: string;
    clientFirstName: string;
    clientLastName: string;
    clientMiddleName: string;
    emailAddress: string;
    primaryPhoneNumber: string;
    streetAddress: string;
    city: string;
    state: string;
    country: string;
    zipCode: string;
    //judgeName: string;
    stage: string;
    stageStatus: string;
    dateOfDeath: any;
    dateOfBirth: any;
    caseNumber: string;
    county: string;
    judgeId: string;
    matterStreetAddress: string;
    matterState: string;
    matterCity: string;
    matterCountry: string;
    matterCounty: string;
    matterZipCode: string;
    openingSurveyFillingDate: string;
    inventorySurveyFillingDate: string;
    accountingSurveyFillingDate: string;
    matterPostalOffice: string;
    postalOffice: string;
    docketField: string;
    signingAuthority: string;
    eFilingToggle: boolean;
    constructor() {
        this.eFilingToggle = false;
        this.docketField = "";
        this.signingAuthority = "";
        this.postalOffice = "";
        this.accountingSurveyFillingDate = "";
        this.openingSurveyFillingDate = "";
        this.inventorySurveyFillingDate = "";
        this.stage = '';
        this.stageStatus = '';
        this.judgeId = '';
        this.county = '';
        this.caseNumber = '';
        this.status = '';
        this.stage = '';
        this.stageStatus = '';
        this.id = '';
        this.matterName = '';
        this.matterId = '';
        this.status = '';
        this.matterType = '';
        this.isArchive = false;
        this.courtId = '';
        this.attorneyId = '';

        this.clientFirstName = '';
        this.clientLastName = '';
        this.clientMiddleName = '';
        this.emailAddress = '';
        this.primaryPhoneNumber = '';
        this.streetAddress = '';
        this.city = '';
        this.state = '';
        this.country = '';
        this.zipCode = '';

        this.matterStreetAddress = '';
        this.matterCity = '';
        this.matterState = '';
        this.matterCountry = '';
        this.matterZipCode = '';
        this.matterCounty = '';
        this.matterPostalOffice = '';
    }
}

export class Person {

    firstName: string;
    lastName: string;
    middleName: string;
    suffix: string;
    title: string;
    emailAddress: string;
    primaryPhoneNumber: string;
    streetAddress: string;
    city: string;
    state: string
    country: string
    zipCode: string
    matterId: string;
    constructor() {
        this.firstName = '';
        this.lastName = '';
        this.middleName = '';
        this.suffix = '';
        this.title = '';
        this.emailAddress = '';
        this.primaryPhoneNumber = '';
        this.streetAddress = '';
        this.city = '';
        this.state = '';
        this.country = '';
        this.zipCode = '';
        this.matterId = "";

    }
}


export class Attorney {
    name: string;
    constructor() {
        this.name = '';
    }
}