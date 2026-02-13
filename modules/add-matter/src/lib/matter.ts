export interface IMatter {
    client?: IMatterClientDetail;
    matter?: IMatterMatterDetail;
}

export interface IMatterClientDetail {
    id?: string;
    fullName?: IFullName;
    email?: string;
    phoneNumber?: string;
    address?: IAddress;
}

export interface IMatterMatterDetail {
    matterName?: string;
    matterId?: number;
    courtName?: string;
    assignedAttorney?: string;
}

export interface IAddress {
    street?: string;
    city?: string;
    state?: string;
    zipCode?: string;
}
export class Address {
    streetAddress1?: string;
    city?: string;
    state?: string;
    zipCode?: string;
}




export interface IFullName {
    firstName?: string;
    middleName?: string;
    lastName?: string;
}


export interface IDialogData {
    type?: string;
    hasEdit?: boolean;
    title?: string;
    value?: any;
}

export class VehicleAssetTransferring {
    constructor() {
        this.entitlement = "";
        this.description = "";
        this.distributee = new Distributee();
    }
    entitlement?: string;
    description?: string;
    distributee: Distributee;
}

export class Distributee {

    constructor() {
        this.firstName = "";
        this.lastName = "";
        this.streetAddress = "";
        this.country = "";
        this.city = "";
        this.state = "";
        this.zipCode = "";
    }
    firstName: string;
    lastName: string;
    streetAddress: string;
    country: string;
    city: string;
    state: string;
    zipCode: string;
}