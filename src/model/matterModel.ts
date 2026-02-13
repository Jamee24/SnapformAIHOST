export class matterDetail {
    public matterName: string;
    public matterId: string;
    public status: string;
    public  judgeName: string;
    public  createdOn: any;
    public  matterType: string;
    public  isArchive: boolean;
    public  client: Person
    public  stageStatus: string;
    public  stage: string;
    public  uploadedOn: any;
    public  CourtName: string;
    public  Attorney2: Attorney;
    constructor() {
        this.matterName = '';
        this.matterId = '';
        this.status = '';
        this.judgeName = '';
        this.matterType = '';
        this.isArchive = false;
        this.client = new Person();
            this.stageStatus = '';
        this.stage = '';
        this.CourtName = '';
        this.Attorney2 = new Attorney()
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