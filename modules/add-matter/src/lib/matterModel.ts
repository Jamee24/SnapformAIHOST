import { Address, IAddress } from "./matter";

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
        this.client = new Person(),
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


export class AttorneyEditUpsertInput {
    id:string
    name: string;
    phoneNumber: string;
    registrationNo: string;
    siteId: string;
    address!: Address;
    isActive: boolean;
    isDelete: boolean;
    constructor() {
        this.id = '';
        this.name = '';
        this.phoneNumber = '';
        this.registrationNo = '';
        this.siteId = '';
        this.address = new Address();
        this.isActive = true;
        this.isDelete = false;
    }
}
export class MatterDataInput {
    attorneyId:string
    id:string
    matterId:string
    matterName:string

   
    constructor() {
        this.attorneyId = '';
        this.id = '';
        this.matterId = '';
        this.matterName = ''

    }
}


export class AttorneySelectedData {
    attorneyId:string
    attorneyName:string

    constructor() {
        this.attorneyId = '';
        this.attorneyName = ''

    }
}



export class AttorneyUpsertInput {
    name: string;
    phoneNumber:string;
    registrationNo:string;
    siteId:string;
    address!: Address;
    isActive: boolean;
    isDelete: boolean;
    constructor() {
        this.name = '';
        this.phoneNumber ='';
        this.registrationNo = '';
        this.siteId ='';
        this.address = new Address();
        this.isActive = false;
        this.isDelete = false;
    }
}

export class MatterIdModel {
    id: string;
    iid: string;
    matterId: string;
    constructor() {
        this.id = '';
        this.iid = '';
        this.matterId = '';
    }
}

export class MatterData {
    matterId: string;
    attorneyId: string;
    constructor() {
        this.matterId = '';
        this.attorneyId = '';
    }
}