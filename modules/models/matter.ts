export class matter {
    id: string;
    iid: string;
    matterName: string;
    matterId: string;
    status: string;
    judgeName: string;
    createdOn: any;
    matterType: string;
    isArchive: boolean;
    client: Person
    stageStatus: string;
    stage: string;
    uploadedOn: any;
    dateOfDeath: any;
    CourtName: string;
    Attorney2: Attorney;
    caseNumber: string;
    county: string;
    courtId: string;
    attorneyId: string;
    judgeId: string;
    eFilingToggle: boolean;
    constructor() {
        this.judgeId = '';
        this.id = "";
        this.iid = "";
        this.matterName = '';
        this.matterId = '';
        this.status = '';
        this.judgeName = '';
        this.matterType = '';
        this.isArchive = false;
        this.client = new Person(),
            this.stageStatus = '';
        this.stage = '';
        this.CourtName = '';
        this.Attorney2 = new Attorney;
        this.caseNumber = '';
        this.eFilingToggle = false;
        this.county = '';
        this.courtId = '';
        this.attorneyId = '';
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

export class TenantUsersLogsUpsertInput {
    constructor() {
        this.id = "";
        this.loginDate = "";
        this.loginUserName = "";
        this.loginEmail = "";
        this.tenantId = "";
        this.tenantName = "";
        this.ipAddress = "";
        this.browser = "";
        this.timeZone = "";
        this.platForm = "";
        this.os = "";
        this.location = "";
        this.browserVersion = "";
        this.address = "";
    }
    id: string;
    loginDate: string;
    loginEmail: string;
    loginUserName: string;
    tenantId: string;
    tenantName: string;
    ipAddress: string;
    browser: string;
    timeZone: string;
    platForm: string;
    os: string;
    location: string;
    browserVersion: string;
    address: string;
}


export class TenantUserLogsEditUpsertInput {
    constructor() {
        this.id = "";
        this.lastLoginDate = "";
        this.loginDate = "";
        this.loginUserName = "";
        this.loginEmail = "";
        this.tenantId = "";
        this.tenantName = "";
        this.lastLoginDate = "";
        this.ipAddress = "";
        this.browser = "";
        this.timeZone = "";
        this.platForm = "";
        this.os = "";
        this.browserVersion = "";
        this.location = "";
        this.address = "";
    }
    id: string;
    lastLoginDate: string;
    loginDate: string;
    loginEmail: string;
    loginUserName: string;
    tenantId: string;
    tenantName: string;
    ipAddress: string;
    browser: string;
    timeZone: string;
    platForm: string;
    os: string;
    location: string;
    browserVersion: string;
    address: string;
}