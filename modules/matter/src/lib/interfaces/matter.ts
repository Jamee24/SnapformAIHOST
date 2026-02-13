import { Datetime } from "aws-sdk/clients/costoptimizationhub";
import { AttorneyAddress } from "../../../../models/matterModel";
import { double } from "aws-sdk/clients/iotfleetwise";

export interface IMatterFilter {
    stage?: Array<string>;
    stageId?: Array<string>;
    status?: Array<string>;
    statusId?: Array<string>;
    attorney?: string;
    name?: string;
}

export interface ILegalFormFilter {
    stage?: Array<string>;
    stageId?: Array<string>;
    status?: Array<string>;
    statusId?: Array<string>;
    attorney?: string;
    name?: string;
}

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
    title: string;
    shortName: string;
    newStatus: string;
}

export class OpeningSurvey10 {
    constructor() {
        this.estateOf = "";
        this.deceasedCaseNo = "";
        this.blankFormUrl = "";
        this.isVisible = true;
        this.status = true;
        this.matter = "";
    }

    blankFormUrl: string;
    status: boolean;
    isVisible: boolean;
    estateOf: string;
    deceasedCaseNo: string;
    matter: string;

}


export class decedentsKnowns {
    address: string;
    birthDateOfMinor: any;
    birthDateOfMinorString: string;
    name: string;
    relationsipToDecedent: string;
    status: boolean;
    constructor() {
        this.status = false;
        this.address = "";
        this.name = "";
        this.relationsipToDecedent = "";
        this.birthDateOfMinorString = "";
    }
}

export class OpeningSurvey30A {
    constructor() {
        this.isVisible = true;
        this.estateOf = '';
        this.deceasedCaseNo = '';
        this.status = false;
        this.blankFormUrl = "";
    }
    isVisible: boolean;
    status: boolean;
    estateOf: string;
    deceasedCaseNo: string;
    blankFormUrl: string;


}


export class OpeningSurvey40 {
    constructor() {
        this.isNoBond = false;
        this.isVisible = false;
        this.estateOf = '';
        this.deceasedCaseNo = '';
        this.streetAddress = '';
        this.city = '';
        this.country = '';
        this.postOffice = '';
        this.state = '';
        this.zipCode = '';
        this.applicantAsksToBeAppointed = '';
        this.decedentDidNotLeaveAWill = false;
        this.willHaveAdmittedToProbateInCourt = false;
        this.supplementalApplicationAtteched = false;
        this.personalProperty = '';
        this.annualRealPropertyRental = '';
        this.subTotal = '';
        this.realProperty = '';
        this.totalEstimatedEstate = '';
        this.applicantOwesTheEstate = '';
        this.estateOwesApplicant = '';
        this.noBondBeRequiredForWillRequest = false;
        this.trustCompanyDulyQualifiedInOhio = false;
        this.applicantIsDecedentsSurvivingSpouse = false;
        this.applicantOffersTheAttachedBond = false;
        this.applicantOffersTheAttachedBondInTheAmount = 0;
        this.attorneyPrintedName = '';
        this.attorneyAddress = '';
        this.attorneyCityWithZipCode = '';
        this.attorneyTelephoneNo = '';
        this.attorneyRegistrationNo = '';
        this.applicantPrintedName = '';
        this.applicantAddress = '';
        this.applicantCityWithZipCode = '';
        this.applicantTeleponeNo = '';
        this.status = false;
        this.waiverPersons = [];
        this.blankFormUrl = '';
    }

    isNoBond: boolean;
    isVisible: boolean;
    status: boolean;
    estateOf: string;
    deceasedCaseNo: string;
    decedentDiedOn: any;
    streetAddress: string;
    city: string;
    country: string;
    postOffice: string;
    state: string;
    zipCode: string;
    applicantAsksToBeAppointed: string;
    decedentDidNotLeaveAWill: boolean;
    willHaveAdmittedToProbateInCourt: boolean;
    supplementalApplicationAtteched: boolean;
    personalProperty: string;
    annualRealPropertyRental: string;
    subTotal: string;
    realProperty: string;
    totalEstimatedEstate: string;
    applicantOwesTheEstate: string;
    estateOwesApplicant: string;
    noBondBeRequiredForWillRequest: boolean;
    trustCompanyDulyQualifiedInOhio: boolean;
    applicantIsDecedentsSurvivingSpouse: boolean;
    applicantOffersTheAttachedBond: boolean
    applicantOffersTheAttachedBondInTheAmount?: number;
    attorneyPrintedName: string;
    attorneyAddress: string;
    attorneyCityWithZipCode: string;
    attorneyTelephoneNo: string;
    attorneyRegistrationNo: string;
    applicantPrintedName: string;
    applicantAddress: string;
    applicantCityWithZipCode: string;
    applicantTeleponeNo: string;
    waiverPersons: string[];
    blankFormUrl: string;
}


export class OpeningSurvey40A {
    constructor() {
        this.estateOf = '';
        this.deceasedCaseNo = '';
        this.status = false;
        this.isVisible = true;
        this.blankFormUrl = '';
    }
    isVisible: boolean;
    status: boolean;
    estateOf: string;
    deceasedCaseNo: string;
    blankFormUrl: string;
}



export class OpeningSurvey45 {
    constructor() {
        this.isVisible = true;
        this.estateOf = '';
        this.deceasedCaseNo = '';
        this.fiduciaryNameAndTitle = '';
        this.testate = false;
        this.inTestate = false;
        this.domicile = '';
        this.bondIsDispensedWithByTheWill = false;
        this.bondIsDispensedWithByLaw = false;
        this.hasExecutedAppropriateApprovedBond = false;
        this.status = false;
        this.blankFormUrl = '';
    }
    isVisible: boolean;
    status: boolean;
    estateOf: string;
    deceasedCaseNo: string;
    fiduciaryNameAndTitle: string;
    testate: boolean;
    inTestate: boolean;
    dateOfDeath: any;
    domicile: string;
    bondIsDispensedWithByTheWill: boolean;
    bondIsDispensedWithByLaw: boolean;
    hasExecutedAppropriateApprovedBond: boolean;
    blankFormUrl: string;
}


export class OpeningSurvey42 {
    constructor() {
        this.estateOf = "";
        this.deceasedCaseNo = "";
        this.blankFormUrl = "";
        this.isVisible = true;
        this.status = true;
        this.matter = "";
    }

    blankFormUrl: string;
    status: boolean;
    isVisible: boolean;
    estateOf: string;
    deceasedCaseNo: string;
    matter: string;
}


export class OpeningSurvey43A {

    constructor() {
        this.isVisible = true;
        this.estateOf = '';
        this.deceasedCaseNo = '';
        this.applicationOf = '';
        this.personEntitledToAdminister = [];
        this.status = false;
        this.blankFormUrl = '';
    }
    isVisible: boolean;
    status: boolean;
    estateOf: string;
    deceasedCaseNo: string;
    applicationOf: string;
    personEntitledToAdminister: string[];
    blankFormUrl: string;
}

export class OpeningSurvey44 {

    constructor() {
        this.isVisible = true;
        this.estateOf = '';
        this.deceasedCaseNo = '';
        this.filledAnApplicationInCourt = '';
        this.personDetails = [];
        this.status = false;
        this.hearingOnApplicationTime = '';
        this.hearingOnApplicationDate = '';
        this.hearingOnApplicationAMPM = '';
        this.blankFormUrl = "";
    }
    isVisible: boolean;
    status: boolean;
    estateOf: string;
    deceasedCaseNo: string;
    filledAnApplicationInCourt: string;
    personDetails: PersonDetails[];
    hearingOnApplicationTime: string
    hearingOnApplicationDate: string
    hearingOnApplicationAMPM: string;
    blankFormUrl: string;
}


export class OpeningSurvey11A {
    constructor() {
        this.certificateTransferNo = '';
        this.deceasedCaseNo = '';
        this.estateOf = '';
        this.powerOfSaleConsentedIsGeneral = false;
        this.powerOfSaleConsentedIsLimited = false;
        this.transferPersonList = [];
    }
    certificateTransferNo: string;
    deceasedCaseNo: string;
    estateOf: string;
    powerOfSaleConsentedIsGeneral: boolean;
    powerOfSaleConsentedIsLimited: boolean;
    transferPersonList: string[];
}
export class OpeningSurvey1E {
    constructor() {
        this.status = true;
        this.applicantAddress = '';
        this.applicantCityState = '';
        this.applicantTelephoneNo = '';
        this.attorneyRegistrationNo = '';
        this.deceasedCaseNo = '';
        this.estateOf = '';
        this.toConsider = '';
        this.clientName = '';
        this.isVisible = true;
        this.blankFormUrl = '';

    }
    isVisible: boolean;
    status: boolean;
    applicantTelephoneNo: string;
    applicantCityState: string;
    applicantAddress: string;
    attorneyRegistrationNo: string;
    toConsider: string;
    estateOf: string;
    deceasedCaseNo: string;
    clientName: string;
    blankFormUrl: string;
}

export class OpeningSurvey1C {
    constructor() {
        this.isVisible = true;
        this.status = true;
        this.estateOf = '';
        this.deceasedCaseNo = '';
        this.attorneyName = '';
        this.attorneyAddress = '';
        this.blankFormUrl = '';
        this.eFilingToggle = false;
    }
    blankFormUrl: string;
    isVisible: boolean;
    status: boolean;
    estateOf: string;
    deceasedCaseNo: string;
    attorneyName: string;
    attorneyAddress: string;
    eFilingToggle: boolean;
}


export class OpeningSurvey30B {
    constructor() {
        this.estateOf = '';
        this.caseNo = '';
        this.status = true;
        this.isVisible = true;
        this.isAccountWithFinInstitution = false;
        this.isVehical = false;
        this.isPersonalProperty = false;
        this.isRealProperty = false;
        this.fiduciary = '';
        this.blankFormUrl = '';
    }
    status: boolean;
    isVisible: boolean;
    estateOf: string;
    caseNo: string;
    isAccountWithFinInstitution: boolean;
    isVehical: boolean;
    isPersonalProperty: boolean;
    isRealProperty: boolean;
    fiduciary: string;
    blankFormUrl: string;
}

export class OpeningSurvey24 {
    constructor() {
        this.estateOf = '';
        this.caseNo = '';
        this.status = true;
        this.isVisible = true;
        this.blankFormUrl = '';
    }
    status: boolean;
    isVisible: boolean;
    estateOf: string;
    caseNo: string;
    blankFormUrl: string;
}

export class OpeningSurvey22Checkbox {
    constructor() {
        this.receivingNoticeAsSpouse = false;
        this.receivingNoticeAsLegatee = false;
        this.receivingNoticeAsPerson = false;
    }
    receivingNoticeAsSpouse: boolean;
    receivingNoticeAsPerson: boolean;
    receivingNoticeAsLegatee: boolean;
}
export class OpeningSurvey22 {
    constructor() {
        this.isVisible = true;
        this.estateOf = '';
        this.deceasedCaseNo = '';
        this.to = new Array(new beneficiaryDetail());;
        this.receivingNoticeAsSpouse = false;
        this.receivingNoticeAsLegatee = false;
        this.receivingNoticeAsPerson = false;
        this.isFiduciary = false;
        this.applicationForAdmissionOfWill = false;
        this.applicationForReleaseFromAdministration = false;
        this.otherInterestedPerson = false;
        this.attorneyOfAnyOfAbove = false;
        this.attorneyRegistrationNo = '';
        this.printedName = '';
        this.address = '';
        this.cityStateZipCode = '';
        this.telephoneNo = '';
        this.status = false;
        this.too = '';
        this.waiversOfNoticeOfProbateOfWill = [];
        this.blankFormUrl = '';
    }
    waiversOfNoticeOfProbateOfWill: string[];
    isVisible: boolean;
    status: boolean;
    estateOf: string;
    deceasedCaseNo: string;
    too: string;
    to: beneficiaryDetail[];
    decedentDiedOn: any;
    willAdmittedOn: any;
    receivingNoticeAsSpouse: boolean;
    receivingNoticeAsPerson: boolean;
    receivingNoticeAsLegatee: boolean;
    filingOfCertificateDate: any;
    isFiduciary: boolean;
    applicationForAdmissionOfWill: boolean;
    applicationForReleaseFromAdministration: boolean;
    otherInterestedPerson: boolean;
    attorneyOfAnyOfAbove: boolean;
    attorneyRegistrationNo: string;
    printedName: string;
    address: string;
    cityStateZipCode: string;
    telephoneNo: string;
    blankFormUrl: string;
}

export class OpeningSurvey20 {
    constructor() {
        this.estateOf = "";
        this.deceasedCaseNo = "";
        this.blankFormUrl = "";
        this.isVisible = true;
        this.status = true;
        this.matter = "";
    }

    blankFormUrl: string;
    status: boolean;
    isVisible: boolean;
    estateOf: string;
    deceasedCaseNo: string;
    matter: string;
}

export class OpeningSurvey20P {
    constructor() {
        this.estateOf = "";
        this.deceasedCaseNo = "";
        this.blankFormUrl = "";
        this.isVisible = true;
        this.status = true;
        this.matter = "";
    }

    blankFormUrl: string;
    status: boolean;
    isVisible: boolean;
    estateOf: string;
    deceasedCaseNo: string;
    matter: string;
}

export class OpeningSurvey21 {

    constructor() {
        this.isVisible = true;
        this.estateOf = '';
        this.deceasedCaseNo = '';
        this.printName = [];
        this.status = false;
        this.blankFormUrl = '';
    }
    isVisible: boolean;
    status: boolean;
    estateOf: string;
    deceasedCaseNo: string;
    printName: string[];
    blankFormUrl: string;
}

export class InventorySurvey110A {
    constructor() {
        this.isVisible = true;
        this.certificateTransferNo = '';
        this.deceasedCaseNo = '';
        this.estateOf = '';
        this.powerOfSaleConsentedIsGeneral = '';
        this.powerOfSaleConsentedIsLimited = '';
        this.status = false;
        this.transferPersonList = [];
        this.blankFormUrl = '';
    }
    isVisible: boolean;
    status: boolean;
    certificateTransferNo: string;
    deceasedCaseNo: string;
    estateOf: string;
    powerOfSaleConsentedIsGeneral: string;
    powerOfSaleConsentedIsLimited: string;
    transferPersonList: string[];
    blankFormUrl: string;
}
export class OpeningSurvey23 {

    constructor() {
        this.isVisible = true;
        this.estateOf = '';
        this.deceasedCaseNo = '';
        this.estateOf = "";
        this.blankFormUrl = "";
        this.status = false;
    }
    isVisible: boolean;
    status: boolean;
    estateOf: string;
    deceasedCaseNo: string;
    blankFormUrl: string;
}

export class InventorySurvey60 {

    constructor() {
        this.isVisible = true;
        this.estateOf = '';
        this.deceasedCaseNo = '';
        this.automobileValueTransferedToSpouse = [];
        this.tangiblePersonalProperty = '';
        this.inTangiblePersonalProperty = '';
        this.realProperty = '';
        this.total = '';
        this.will = false;
        this.willNotBeFilled = false;
        this.fiduciaryIsAlsoTheSurvivingSpouse = false;
        this.fiduciary = '';
        this.status = false;
        this.waiverOfNoticeOfHearing = [];
        this.blankFormUrl = '';
    }
    waiverOfNoticeOfHearing: string[];
    isVisible: boolean;
    status: boolean;
    estateOf: string;
    deceasedCaseNo: string;
    tangiblePersonalProperty: string;
    inTangiblePersonalProperty: string;
    realProperty: string;
    automobileValueTransferedToSpouse: string[];
    total: string;
    will: boolean;
    willNotBeFilled: boolean;
    fiduciaryIsAlsoTheSurvivingSpouse: boolean;
    fiduciary: string;
    blankFormUrl: string;
}




export class InventorySurvey61 {
    constructor() {
        this.isVisible = true;
        this.estateOf = '';
        this.deceasedCaseNo = '';
        this.status = false;
        this.blankFormUrl = '';
    }
    isVisible: boolean;
    status: boolean;
    estateOf: string;
    deceasedCaseNo: string;
    assets: Assets[] = [];
    blankFormUrl: string;
}

export class SchedulePersonalPropertyForm {
    constructor() {
        this.item = '';
        this.salesMethod = '';
        this.price = '';
        this.payment = '';
    }
    item: string;
    salesMethod: string;
    price: string;
    payment: string;
}
export class InventorySurvey90 {
    constructor() {
        this.isVisible = true;
        this.estateOf = '';
        this.deceasedCaseNo = '';
        this.status = false;
        this.saleIsBeforeExpirationOfTime = false;
        this.survivingSpouseConsentsToSale = false;
        this.survivingSpouseDoesNotConsentsToSale = false;
        this.propertyIsNotPerishable = false;
        this.isFiduciaryFurtherStates = false;
        this.fiduciaryFurtherStatesInformation = '';
        this.fiduciary = '';
        this.blankFormUrl = '';
    }
    isVisible: boolean;
    status: boolean;
    estateOf: string;
    deceasedCaseNo: string;
    saleIsBeforeExpirationOfTime: boolean;
    survivingSpouseConsentsToSale: boolean;
    survivingSpouseDoesNotConsentsToSale: boolean;
    propertyIsNotPerishable: boolean;
    isFiduciaryFurtherStates: boolean;
    fiduciaryFurtherStatesInformation: string;
    fiduciary: string;
    schedulePersonalPropertyForms: SchedulePersonalPropertyForm[] = [];
    blankFormUrl: string;
}


export class Assets {
    constructor() {
        this.item = '';
        this.appraised = false;
        this.value = ''
        this.discription = '';
        this.totalLines = 0;
    }
    totalLines: number
    item: string;
    appraised: boolean;
    value: string;
    discription: string;
}

export class legalForm {
    constructor() {
        this.openingSurvey10 = new OpeningSurvey10(),
            this.openingSurvey1E = new OpeningSurvey1E(),
            this.openingSurveyE1E = new OpeningSurvey1E(),
            this.openingSurvey30A = new OpeningSurvey30A(),
            this.openingSurvey40 = new OpeningSurvey40(),
            this.openingSurveyE40 = new OpeningSurvey40(),
            this.openingSurveyE40W = new OpeningSurvey40(),
            this.openingSurvey40A = new OpeningSurvey40A(),
            this.openingSurvey45 = new OpeningSurvey45(),
            this.openingSurvey45E = new OpeningSurvey45(),
            this.openingSurvey42 = new OpeningSurvey42(),
            this.openingSurvey43A = new OpeningSurvey43A(),
            this.openingSurvey44 = new OpeningSurvey44(),
            this.openingSurvey44E = new OpeningSurvey44(),
            this.openingSurvey22 = new OpeningSurvey22(),
            this.openingSurvey20 = new OpeningSurvey20(),
            this.openingSurveye20 = new OpeningSurvey20(),
            this.openingSurveye20w = new OpeningSurvey20(),
            this.openingSurvey21 = new OpeningSurvey21(),
            this.openingSurvey6b = new OpeningSurvey6b();
        this.inventorySurvey60 = new InventorySurvey60(),
            this.inventorySurvey61 = new InventorySurvey61(),
            this.openingSurvey23 = new OpeningSurvey23(),
            this.openingSurvey23E = new OpeningSurvey23(),
            this.openingSurvey63 = new InventorySurvey63(),
            this.inventorySurvey110A = new InventorySurvey110A(),
            this.inventorySurvey90 = new InventorySurvey90(),
            this.inventorySurvey110A = new InventorySurvey110A(),
            this.openingSurvey1C = new OpeningSurvey1C(),
            this.openingSurvey70 = new OpeningSurvey70(),
            this.openingSurvey70A = new OpeningSurvey70A(),
            this.inventorySurvey22R = new OpeningSurvey22R(),
            this.openingSurvey62 = new OpeningSurvey62(),
            this.openingSurvey71 = new OpeningSurvey71(),
            this.openingSurvey30B = new OpeningSurvey30B(),
            this.openingSurveyE30B = new OpeningSurvey30B(),
            this.openingSurveyE30BE = new OpeningSurvey30B(),
            this.openingSurvey24 = new OpeningSurvey24(),
            this.openingSurvey1V = new openingSurvey1V(),
            this.openingSurvey138 = new OpeningSurvey138(),
            this.openingSurveyE138 = new OpeningSurvey138(),
            this.openingSurveyE138E = new OpeningSurvey138(),
            this.openingSurvey1310 = new OpeningSurvey1310(),
            this.accountingSurvey130 = new AccountingSurvey130(),
            this.accountingSurvey1CC = new AccountingSurvey1CC()
        this.accountingSurvey139 = new AccountingSurvey139();
        this.accountingSurvey131 = new AccountingSurvey131();
        this.accountingSurvey137A = new AccountingSurvey137A();
        this.accountingSurvey135 = new AccountingSurvey135();
        this.accountingSurvey136A = new AccountingSurvey136A();
        this.accountingSurvey134 = new AccountingSurvey134();
        this.accountingSurvey130B = new AccountingSurvey130B();
        this.accountingSurvey132 = new AccountingSurvey132();
        this.accountingSurvey72 = new AccountingSurvey72();
        this.accountingSurvey1s = new AccountingSurvey1S();
        this.accountingSurvey1w = new AccountingSurvey1W();
        this.accountingSurvey1we = new AccountingSurvey1W();
        this.openingSurvey22R = new OpeningSurvey22R();
        this.assetTransfering90C = new AssetTransfering90C();
        this.assetTransferingE90C = new AssetTransfering90C();
        this.assetTransferingE90CE = new AssetTransfering90C();
        this.assetTransfering90 = new AssetTransfering90();
        this.assetTransferingE90 = new AssetTransfering90();
        this.assetTransferingE90E = new AssetTransfering90();
        this.assetTransfering91 = new AssetTransfering91();
        this.assetTransfering92 = new AssetTransfering92();
        this.assetTransfering92E = new AssetTransfering92();
        this.assetTransfering120 = new AssetTransfering120();
        this.assetTransferingE120 = new AssetTransfering120();
        this.assetTransferingE120E = new AssetTransfering120();
        this.assetTransfering121A = new AssetTransfering121A();
        this.assetTransfering121AE = new AssetTransfering121A();
        this.assetTransfering9B = new AssetTransfering9B();
        this.assetTransferingE9B = new AssetTransfering9B();
        this.assetTransferingE9BE = new AssetTransfering9B();
        this.assetTransfering100 = new AssetTransfering100();
        this.assetTransferingE100 = new AssetTransfering100();
        this.assetTransferingE100E = new AssetTransfering100();
        this.assetTransfering101 = new AssetTransfering101();
        this.assetTransfering101E = new AssetTransfering101();
        this.assetTransfering102 = new AssetTransfering102();
        this.assetTransfering102E = new AssetTransfering102();
        this.assetTransfering110B = new AssetTransfering110B();

        this.inventorySurvey60 = new InventorySurvey60();

        this.inventorySurveyE60E = new InventorySurvey60();
        this.inventorySurveyE60W = new InventorySurvey60();
        this.inventorySurveyE60E = new InventorySurvey60();
        this.inventorySurveyE60 = new InventorySurvey60();

        this.openingSurveyE6B = new OpeningSurvey6b();
        this.openingSurveyE6BE = new OpeningSurvey6b();

        this.openingSurveyE71 = new OpeningSurvey71();
        this.openingSurveyE71E = new OpeningSurvey71();

        this.inventorySurveyE110A = new InventorySurvey110A();
        this.inventorySurveyE110AE = new InventorySurvey110A();

        this.accountingSurveyE72 = new AccountingSurvey72();
        this.accountingSurveyE72e = new AccountingSurvey72();
        this.accountingSurvey72h = new AccountingSurvey72();

        this.assetTransfering120e = new AssetTransfering120();



        this.assetTransfering101E = new AssetTransfering101();

        this.openingSurveye20 = new OpeningSurvey20();

        this.openingSurveyE30AE = new OpeningSurvey30A();
        this.openingSurveyE30A = new OpeningSurvey30A();

        this.accountingSurveyE130 = new AccountingSurvey130();
        this.accountingSurveyE130E = new AccountingSurvey130();

        this.accountingSurveyE136A = new AccountingSurvey136A();
        this.accountingSurveyE136AE = new AccountingSurvey136A();
        this.openingSurvey20p = new OpeningSurvey20P();
    }
    openingSurvey6b: OpeningSurvey6b;
    openingSurveyE6B: OpeningSurvey6b;
    openingSurveyE6BE: OpeningSurvey6b;
    openingSurveyE71: OpeningSurvey71;
    openingSurveyE71E: OpeningSurvey71;

    accountingSurvey134: AccountingSurvey134;
    accountingSurvey136A: AccountingSurvey136A;
    accountingSurveyE136A: AccountingSurvey136A;
    accountingSurveyE136AE: AccountingSurvey136A;
    accountingSurvey137A: AccountingSurvey137A;
    accountingSurvey1CC: AccountingSurvey1CC
    accountingSurvey130: AccountingSurvey130;
    accountingSurveyE130: AccountingSurvey130;
    accountingSurveyE130E: AccountingSurvey130;
    accountingSurvey1s: AccountingSurvey1S;
    accountingSurvey1w: AccountingSurvey1W;
    accountingSurvey1we: AccountingSurvey1W;
    accountingSurvey72: AccountingSurvey72;
    accountingSurveyE72: AccountingSurvey72;
    accountingSurveyE72e: AccountingSurvey72;
    accountingSurvey72h: AccountingSurvey72;
    openingSurvey1V: openingSurvey1V;
    openingSurvey24: OpeningSurvey24;
    openingSurvey1E: OpeningSurvey1E;
    openingSurveyE1E: OpeningSurvey1E;
    openingSurvey10: OpeningSurvey10;
    openingSurvey30B: OpeningSurvey30B;
    openingSurveyE30B: OpeningSurvey30B;
    openingSurveyE30BE: OpeningSurvey30B;
    openingSurvey30A: OpeningSurvey30A;
    openingSurveyE30AE: OpeningSurvey30A;
    openingSurveyE30A: OpeningSurvey30A;
    openingSurvey40: OpeningSurvey40;
    openingSurveyE40: OpeningSurvey40;
    openingSurveyE40W: OpeningSurvey40;
    openingSurvey40A: OpeningSurvey40A;
    openingSurvey45: OpeningSurvey45;
    openingSurvey45E: OpeningSurvey45;
    openingSurvey42: OpeningSurvey42;
    openingSurvey43A: OpeningSurvey43A;
    openingSurvey44: OpeningSurvey44;
    openingSurvey44E: OpeningSurvey44;
    openingSurvey22: OpeningSurvey22;
    openingSurvey20: OpeningSurvey20;
    openingSurveye20: OpeningSurvey20;
    openingSurveye20w: OpeningSurvey20;
    openingSurvey20p: OpeningSurvey20P;
    openingSurvey21: OpeningSurvey21;
    openingSurvey23: OpeningSurvey23;
    openingSurvey23E: OpeningSurvey23;
    openingSurvey1C: OpeningSurvey1C;
    inventorySurvey22R: OpeningSurvey22R;
    inventorySurvey110A: InventorySurvey110A;
    openingSurvey63: InventorySurvey63;
    openingSurvey70: OpeningSurvey70;
    openingSurvey70A: OpeningSurvey70A;
    openingSurvey71: OpeningSurvey71;
    inventorySurvey60: InventorySurvey60;
    inventorySurveyE60: InventorySurvey60;
    inventorySurveyE60W: InventorySurvey60;
    inventorySurveyE60E: InventorySurvey60;
    inventorySurvey61: InventorySurvey61;
    openingSurvey62: OpeningSurvey62;
    inventorySurvey90: InventorySurvey90;
    openingSurvey138: OpeningSurvey138;
    openingSurveyE138: OpeningSurvey138;
    openingSurveyE138E: OpeningSurvey138;
    openingSurvey1310: OpeningSurvey1310;
    accountingSurvey131: AccountingSurvey131;
    accountingSurvey139: AccountingSurvey139;
    accountingSurvey135: AccountingSurvey135;
    accountingSurvey130B: AccountingSurvey130B;
    accountingSurvey132: AccountingSurvey132
    openingSurvey22R: OpeningSurvey22R;
    assetTransfering90C: AssetTransfering90C;
    assetTransferingE90C: AssetTransfering90C;
    assetTransferingE90CE: AssetTransfering90C;
    assetTransfering90: AssetTransfering90;
    assetTransferingE90: AssetTransfering90;
    assetTransferingE90E: AssetTransfering90;
    assetTransfering91: AssetTransfering91;
    assetTransfering92: AssetTransfering92;
    assetTransfering92E: AssetTransfering92;
    assetTransfering120: AssetTransfering120;
    assetTransferingE120: AssetTransfering120;
    assetTransferingE120E: AssetTransfering120;
    assetTransfering120e: AssetTransfering120;
    assetTransfering121A: AssetTransfering121A;
    assetTransfering121AE: AssetTransfering121A;
    assetTransfering9B: AssetTransfering9B;
    assetTransferingE9B: AssetTransfering9B;
    assetTransferingE9BE: AssetTransfering9B;
    assetTransfering100: AssetTransfering100;
    assetTransferingE100: AssetTransfering100;
    assetTransferingE100E: AssetTransfering100;
    assetTransfering101: AssetTransfering101;
    assetTransfering101E: AssetTransfering101;
    assetTransfering102: AssetTransfering102;
    assetTransfering102E: AssetTransfering102;
    assetTransfering110B: AssetTransfering110B;

    inventorySurveyE110A: InventorySurvey110A;
    inventorySurveyE110AE: InventorySurvey110A;
}

export class openingSurvey1V {
    constructor() {
        this.estateOf = "";
        this.deceasedCaseNo = "";
        this.status = true;
        this.isVisible = true;
        this.blankFormUrl = '';
    }
    isVisible: boolean;
    status: boolean;
    estateOf: string;
    deceasedCaseNo: string;
    blankFormUrl: string;
}

export class OpeningSurvey6b {
    constructor() {
        this.blankFormUrl = "";
        this.filledFormUrl = "";
        this.status = true;
        this.isVisible = true;
    }
    blankFormUrl: string
    filledFormUrl: string
    isVisible: boolean
    status: boolean
}
export class legalFormStatus {
    constructor() {
        this.legalForms = new legalForm()
    }
    legalForms: legalForm
}
export class PersonDetails {
    constructor() {
        this.name = '',
            this.address = '';
        this.cityStateZipCode = '';
    }
    name: string
    address: string;
    cityStateZipCode: string;
}

export class OpeningSurvey22R {
    constructor() {
        this.estateOf = "";
        this.deceasedCaseNo = "";
        this.status = true;
        this.isVisible = true;
        this.blankFormUrl = '';
    }
    isVisible: boolean;
    status: boolean;
    estateOf: string;
    deceasedCaseNo: string;
    blankFormUrl: string;
}
export class AssetTransfering90C {
    constructor() {
        this.estateOf = "";
        this.deceasedCaseNo = "";
        this.status = true;
        this.isVisible = true;
        this.blankFormUrl = '';
    }
    isVisible: boolean;
    status: boolean;
    estateOf: string;
    deceasedCaseNo: string;
    blankFormUrl: string;
}
export class AssetTransfering90 {
    constructor() {
        this.estateOf = "";
        this.deceasedCaseNo = "";
        this.status = true;
        this.isVisible = true;
        this.blankFormUrl = '';
    }
    isVisible: boolean;
    status: boolean;
    estateOf: string;
    deceasedCaseNo: string;
    blankFormUrl: string;
}
export class AssetTransfering91 {
    constructor() {
        this.estateOf = "";
        this.deceasedCaseNo = "";
        this.status = true;
        this.isVisible = true;
        this.blankFormUrl = '';
    }
    isVisible: boolean;
    status: boolean;
    estateOf: string;
    deceasedCaseNo: string;
    blankFormUrl: string;
}
export class AssetTransfering92 {
    constructor() {
        this.estateOf = "";
        this.deceasedCaseNo = "";
        this.status = true;
        this.isVisible = true;
        this.blankFormUrl = '';
    }
    isVisible: boolean;
    status: boolean;
    estateOf: string;
    deceasedCaseNo: string;
    blankFormUrl: string;
}
export class AssetTransfering120 {
    constructor() {
        this.estateOf = "";
        this.deceasedCaseNo = "";
        this.status = true;
        this.isVisible = true;
        this.blankFormUrl = '';
    }
    isVisible: boolean;
    status: boolean;
    estateOf: string;
    deceasedCaseNo: string;
    blankFormUrl: string;
}
export class AssetTransfering121A {
    constructor() {
        this.estateOf = "";
        this.deceasedCaseNo = "";
        this.status = true;
        this.isVisible = true;
        this.blankFormUrl = '';
    }
    isVisible: boolean;
    status: boolean;
    estateOf: string;
    deceasedCaseNo: string;
    blankFormUrl: string;
}
export class AssetTransfering9B {
    constructor() {
        this.estateOf = "";
        this.deceasedCaseNo = "";
        this.status = true;
        this.isVisible = true;
        this.blankFormUrl = '';
    }
    isVisible: boolean;
    status: boolean;
    estateOf: string;
    deceasedCaseNo: string;
    blankFormUrl: string;
}
export class AssetTransfering100 {
    constructor() {
        this.estateOf = "";
        this.deceasedCaseNo = "";
        this.status = true;
        this.isVisible = true;
        this.blankFormUrl = '';
    }
    isVisible: boolean;
    status: boolean;
    estateOf: string;
    deceasedCaseNo: string;
    blankFormUrl: string;
}
export class AssetTransfering101 {
    constructor() {
        this.estateOf = "";
        this.deceasedCaseNo = "";
        this.status = true;
        this.isVisible = true;
        this.blankFormUrl = '';
    }
    isVisible: boolean;
    status: boolean;
    estateOf: string;
    deceasedCaseNo: string;
    blankFormUrl: string;
}
export class AssetTransfering102 {
    constructor() {
        this.estateOf = "";
        this.deceasedCaseNo = "";
        this.status = true;
        this.isVisible = true;
        this.blankFormUrl = '';
    }
    isVisible: boolean;
    status: boolean;
    estateOf: string;
    deceasedCaseNo: string;
    blankFormUrl: string;
}
export class AssetTransfering110B {
    constructor() {
        this.estateOf = "";
        this.deceasedCaseNo = "";
        this.status = true;
        this.isVisible = true;
        this.blankFormUrl = '';
    }
    isVisible: boolean;
    status: boolean;
    estateOf: string;
    deceasedCaseNo: string;
    blankFormUrl: string;
}

export class OpeningSurvey62 {
    constructor() {
        this.estateOf = "";
        this.caseNo = "";
        this.status = false;
        this.beneficiaries = [];
        this.isVisible = true;
        this.blankFormUrl = '';
    }
    isVisible: boolean;
    estateOf: string;
    caseNo: string;
    status: boolean;
    beneficiaries: string[];
    blankFormUrl: string;
}

export class OpeningSurvey70 {
    constructor() {
        this.isVisible = true;
        this.estateOf = "";
        this.deceasedCaseNo = "";
        this.clientName = "";
        this.clientAddress = "";
        this.clientCityStateZip = "";
        this.clientPhoneNo = "";
        this.status = false;
        this.hearingOnApplicationDate = "";
        this.hearingOnApplicationTime = "";
        this.hearingOnApplicationMonth = "";
        this.hearingOnApplicationYear = "";
        this.blankFormUrl = "";
    }
    isVisible: boolean;
    hearingOnApplicationYear: string;
    hearingOnApplicationMonth: string;
    hearingOnApplicationTime: string;
    hearingOnApplicationDate: string;
    estateOf: string;
    deceasedCaseNo: string;
    clientName: string;
    clientAddress: string;
    clientCityStateZip: string;
    clientPhoneNo: string;
    status: boolean;
    blankFormUrl: string;
}


export class OpeningSurvey70A {
    constructor() {
        this.isVisible = true;
        this.estateOf = "";
        this.deceasedCaseNo = "";
        this.decedentName = "";
        this.decedentAddress = "";
        this.dateOfDeath = "";
        this.ssn = "";
        this.printName = "";
        this.address = "";
        this.cityStateZip = "";
        this.telephoneNo = "";
        this.status = "";
        this.age = 0;
        this.blankFormUrl = '';
    }
    isVisible: boolean;
    age: number;
    estateOf: string;
    deceasedCaseNo: string;
    decedentName: string;
    decedentAddress: string;
    dateOfDeath: any;
    dateOfBirth: any;
    ssn: string;
    printName: string;
    address: string;
    cityStateZip: string;
    telephoneNo: string;
    status: string;
    blankFormUrl: string;
}

export class LowestVehicals {
    constructor() {
        this.make = '';
        this.year = '';
        this.model = '';
        this.value = '';
        this.stringValue = '';
    }
    year: string;
    make: string;
    model: string;
    value: string;
    stringValue: string;
}
export class OpeningSurvey71 {
    constructor() {
        this.isVisible = true;
        this.estateOf = "";
        this.deceasedCaseNo = "";
        this.survivingSpouseNoMinorChild = false;
        this.noSurvivingSpouseOneMinorChild = false;
        this.sumOfTwentyFive = false;
        this.sumOfForty = false;
        this.status = false;
        this.lowestVehicals = [];
        this.blankFormUrl = '';
    }
    lowestVehicals: LowestVehicals[]
    isVisible: boolean;
    estateOf: string
    deceasedCaseNo: string
    survivingSpouseNoMinorChild: boolean
    noSurvivingSpouseOneMinorChild: boolean
    sumOfTwentyFive: boolean
    sumOfForty: boolean
    status: boolean
    blankFormUrl: string;
}


export class InventorySurvey63 {

    constructor() {
        this.isVisible = true;
        this.estateOf = "";
        this.caseNo = "";
        this.beneficiaries = [];
        this.status = "";
        this.courtAddress = new AttorneyAddress();
        this.hearingOnAssetApplicationTime = "";
        this.hearingOnAssetApplicationAMPM = "";
        this.blankFormUrl = '';
    }
    isVisible: boolean;
    estateOf: string;
    caseNo: string;
    beneficiaries: string[];
    status: string;
    courtAddress: AttorneyAddress;
    hearingOnAssetApplicationTime: string
    hearingOnAssetApplicationDate: any
    hearingOnAssetApplicationAMPM: string;
    blankFormUrl: string;
}

export class OpeningSurvey138 {
    constructor() {
        this.estateOf = "";
        this.deceasedCaseNo = "";
        this.extendEstateAdministrationSixMonth = "";
        this.accountOfTermination = false;
        this.finalAccountOfTermination = false;
        this.applicationIsDenied = false;
        this.decedentProvideHeir = false;
        this.status = false;
        this.isVisible = true;
        this.blankFormUrl = "";
    }
    estateOf: string;
    deceasedCaseNo: string;
    extendEstateAdministrationSixMonth: string;
    accountOfTermination: boolean;
    finalAccountOfTermination: boolean;
    applicationIsDenied: boolean;
    decedentProvideHeir: boolean;
    status: boolean;
    isVisible: boolean
    blankFormUrl: string;
}

export class OpeningSurvey1310 {
    constructor() {
        this.estateOf = "";
        this.deceasedCaseNo = "";
        this.commencedProceedingContesting = false;
        this.filedElectionAgainstWill = false;
        this.executorIsParty = false;
        this.estateIsInsolvent = false;
        this.decedentProvideHeir = false;
        this.status = false;
        this.isVisible = true;
        this.blankFormUrl = "";
    }
    estateOf: string;
    deceasedCaseNo: string;
    commencedProceedingContesting: boolean;
    filedElectionAgainstWill: boolean;
    executorIsParty: boolean;
    estateIsInsolvent: boolean;
    decedentProvideHeir: boolean;
    status: boolean;
    isVisible: boolean
    blankFormUrl: string
}

export class beneficiaryDetail {
    constructor() {
        this.name = '';
        this.address = '';
    }
    name: string;
    address: string;
}

export class FamilyTreeNode {
    constructor() {
        this.matterName = "";
        this.spouseName = "";
        this.memberDetails = [];
    }
    matterName: string;
    spouseName: string;
    memberDetails: MemberDetail[];
}

export class MemberDetail {
    constructor() {
        this.name = "";
        this.relationship = "";
        this.isMinor = false;
        this.isDeceased = false;
        this.phoneNo = "";
        this.gender = "";
        this.isChildrenVisible = false;
        this.MemberDetails = [];
        this.Custodian = new Custodian()
    }
    name: string;
    relationship: string;
    isMinor: boolean;
    isDeceased: boolean;
    phoneNo: string;
    gender: string;
    isChildrenVisible: boolean;
    MemberDetails: MemberDetail[];
    Custodian: Custodian
}


export class ExhibitModel {
    constructor() {
        this.allowanceForSupport = "";
        this.beginingAmount = "";
        this.remainingBalance = "";
        this.receiptModel = new ReceiptListModel();
        this.accountTypeData = new AccountTypeData();
    }
    allowanceForSupport?: string;
    beginingAmount?: string;
    remainingBalance?: string;
    receiptModel: ReceiptListModel;
    accountTypeData: AccountTypeData
}

export class AccountTypeData {
    constructor() {
        this.type = "";
        this.startDate = "";
        this.endDate = "";
    }
    type: string;
    startDate: string;
    endDate: string;
}
export class ReceiptListModel {
    constructor() {
        this.personalPropertyNotSold = [];
        this.proceedFromSalePersonalProperty = [];
        this.realPropertyNotSold = [];
        this.proceedFromSaleRealProperty = [];
        this.totalIncomeList = [];
        this.realPropertyTransferred = [];
        this.otherDistributionToBeneficiary = [];
        this.otherDistribursements = [];
        this.newlyDiscoveredIncome = [];
        this.otherReceipts = [];
        this.fiduciaryFees = [];
        this.attorneyFees = [];
        this.administativeExpenses = [];
        this.debtClaimsAgainstEstate = [];
        this.ohioFederalEstateTaxes = [];
        this.personalPropertyDistributedInKind = [];
    }
    otherDistribursements: Receipt[];
    otherDistributionToBeneficiary: Receipt[];
    realPropertyTransferred: Receipt[];
    personalPropertyNotSold: Receipt[];
    proceedFromSalePersonalProperty: Receipt[];
    realPropertyNotSold: Receipt[];
    proceedFromSaleRealProperty: Receipt[];
    totalIncomeList: Receipt[];
    otherReceipts: Receipt[];
    newlyDiscoveredIncome: Receipt[];
    fiduciaryFees: Receipt[];
    attorneyFees: Receipt[];
    administativeExpenses: Receipt[];
    debtClaimsAgainstEstate: Receipt[];
    ohioFederalEstateTaxes: Receipt[];
    personalPropertyDistributedInKind: Receipt[];
}
export class Receipt {
    constructor() {
        this.description = "";
        this.amount = "0";
        this.category = "";
        this.subTotal = "0";
        this.total = "0";

    }
    category?: string;
    date?: string;
    description?: string;
    amount?: string;
    subTotal?: string;
    total?: string;
}
export class DisburseMentsModel {
    constructor() {
        this.description = "";
        this.amount = "0";
        this.category = "";
        this.subTotal = "0";
        this.total = "0";
    }
    category?: string;
    date?: string;
    description?: string;
    amount?: string;
    subTotal?: string;
    total?: string;
}
export class Custodian {
    constructor() {
        this.custodianName = "";
        this.phoneNumber = "";
        this.childrenName = "";
        this.streetAddress1 = "";
        this.city = "";
        this.country = "";
        this.postOffice = "";
        this.zipCode = "";
        this.state = "";
    }
    custodianName: string;
    phoneNumber: string;
    childrenName: string;
    streetAddress1: string;
    city: string;
    country: string;
    postOffice: string;
    state: string;
    zipCode: string;

}


export class AccountingSurvey130 {
    constructor() {
        this.estateOf = '';
        this.deceasedCaseNo = '';
        this.status = true;
        this.isVisible = true;
        this.isPartialAccount = true;
        this.isFinalAccount = true;
        this.isAccountOfDistribution = true;
        this.isFinalAndDistributiveAccount = true;
        this.isSupplementalFinalAccount = true;
        this.previouslyFiledAccountDetails = [];
        this.blankFormUrl = "";
    }
    status: boolean;
    isVisible: boolean;
    estateOf: string;
    deceasedCaseNo: string;
    isPartialAccount?: boolean;
    isFinalAndDistributiveAccount?: boolean;
    isSupplementalFinalAccount?: boolean;
    isAccountOfDistribution?: boolean;
    isFinalAccount?: boolean;
    periodOfAccountIsFrom?: string;
    periodOfAccountIsTo?: string;
    notSoldPersonalProperty?: string;
    proceedForSalePersonalProperty?: string;
    notSoldRealProperty?: string;
    proceedForSaleRealProperty?: string;
    income?: string;
    otherReceipts?: string;
    totalReceipts?: string;
    fiduciaryFeesThisPeriod?: string;
    attorneyFeesThisPeriod?: string;
    otherAdminCostAndExpenses?: string;
    debtsAndClaimsAgainstEstate?: string;
    ohioAndFederalEstateTaxes?: string;
    personalPropertyDistributedInKind?: string;
    realPropertyTransferred?: string;
    otherDistributionsToBeneficiaries?: string;
    otherDisbursements?: string;
    totalDisbursements?: string;
    balanceRemainingToFiduciary?: string;
    hasReviewedTheFiduciary?: double;
    previouslyFiledAccountDetails: PreviouslyFiledAccountDetail[];
    blankFormUrl: string;
}


export class AccountingSurvey1CC {
    constructor() {
        this.blankFormUrl = "";
        this.filledFormUrl = "";
        this.status = true;
        this.isVisible = true;
    }
    blankFormUrl: string
    filledFormUrl: string
    isVisible: boolean
    status: boolean
}
export class PreviouslyFiledAccountDetail {

    constructor() {
        this.accountingPerid = "";
    }
    accountingPerid?: string;
    fiduciaryFee?: string;
    attorneyFee?: string;
    dateFiled?: string;
}


export class AccountingSurvey131 {

    constructor() {
        this.blankFormUrl = "";
        this.filledFormUrl = "";
        this.status = true;
        this.isVisible = true;
    }
    blankFormUrl: string
    filledFormUrl: string
    isVisible: boolean
    status: boolean
}

export class ReceiptsAndDisbursement {
    constructor() {
        this.item = "";
        this.valueAndAmount = "";
    }
    item: string;
    valueAndAmount: string;
}

export class AccountingSurvey139 {
    constructor() {
        this.estateOf = "";
        this.deceasedCaseNo = "";
        this.beneficiaryWhoseUnknownAddress = [];
        this.blankFormUrl = "";
    }
    estateOf: string;
    deceasedCaseNo: string;
    status?: boolean;
    isVisible?: boolean;
    beneficiaryWhoseUnknownAddress: string[];

    accountType?: string;
    accountServedDate?: string;
    beneficiaryOfSpecificBequest?: string;
    blankFormUrl: string;
}

export class AccountingSurvey136A {
    constructor() {
        this.blankFormUrl = "";
        this.filledFormUrl = "";
        this.status = true;
        this.isVisible = true;
    }
    blankFormUrl: string
    filledFormUrl: string
    isVisible: boolean
    status: boolean
}

export class AccountingSurvey137A {
    constructor() {
        this.estateOf = "";
        this.deceasedCaseNo = "";
        this.beneficiaries = [];
        this.blankFormUrl = "";
    }
    estateOf: string;
    deceasedCaseNo: string;
    status?: boolean;
    isVisible?: boolean;
    beneficiaries: string[];
    blankFormUrl: string;
}

export class AccountingSurvey135 {
    constructor() {
        this.blankFormUrl = "";
        this.filledFormUrl = "";
        this.status = true;
        this.isVisible = true;
    }
    blankFormUrl: string
    filledFormUrl: string
    isVisible: boolean
    status: boolean
}


export class AccountingSurvey134 {

    constructor() {
        this.blankFormUrl = "";
        this.filledFormUrl = "";
        this.status = true;
        this.isVisible = true;
    }
    blankFormUrl: string
    filledFormUrl: string
    isVisible: boolean
    status: boolean
}


export class AccountingSurvey130B {
    constructor() {
        this.blankFormUrl = "";
        this.filledFormUrl = "";
        this.status = true;
        this.isVisible = true;
    }
    blankFormUrl: string
    filledFormUrl: string
    isVisible: boolean
    status: boolean
}

export class AccountingSurvey132 {
    constructor() {
        this.estateOf = '';
        this.deceasedCaseNo = '';
        this.status = true;
        this.isVisible = true;
        this.tangiblePersonalProperty = "";
        this.inTangiblePersonalProperty = "";
        this.totalPersonalProperty = "";
        this.realEstate = "";
        this.totalPersonalProperty = "";
        this.statementOfEstates = [];
        this.totalRemainAssets = "";
        this.blankFormUrl = "";
    }
    status: boolean;
    isVisible: boolean;
    estateOf: string;
    deceasedCaseNo: string;
    noPersonalProperty?: boolean;
    haveAssetsInMyPossesion?: boolean;
    tangiblePersonalProperty: string;
    inTangiblePersonalProperty: string;
    totalPersonalProperty: string;
    realEstate: string;
    totalRemainAssets: string;
    statementOfEstates: ItemizedStatementOfEstate[];
    blankFormUrl: string;
}


export class AccountingSurvey72 {

    constructor() {
        this.name = "";
        this.address = "";
        this.dateOfBirth = "";
        this.parentAddress = "";
        this.parentName = "";
        this.parentDateOfBirth = "";
        this.status = true;
        this.isVisible = true;
        this.blankFormUrl = "";
    }
    blankFormUrl: string;
    status: boolean;
    isVisible: boolean;
    name: string;
    address: string;
    dateOfBirth: string;
    parentName: string;
    parentAddress: string;
    parentDateOfBirth: string;
}


export class DistributionInKindUserInterview {
    constructor() {
        this.noticeOfHearingPersons = new Array(new NoticeOfHearingPerson());
    }
    areDebtsPaidOrSecured!: boolean;
    areAssetsSufficientForDebts!: boolean;
    allInterestedPersonsConsented!: boolean;
    allInterestedPersonsNotConsented!: boolean;
    consents: any;
    satisfyAllowanceForSupport!: boolean;
    includeSurvivingSpouse!: boolean;
    includeMinorChildren!: boolean;
    consentBySurvivingSpouse!: boolean;;
    specificMonetaryShareDue!: boolean;;
    propertyValueDistributedToSpouse!: string;
    probateAssetsPreviouslyReceived!: string;
    remainingSpecificMonetaryShare!: string;
    noticeOfHearingPersons!: NoticeOfHearingPerson[]
    hearingDate!: string;
    hearingTime!: string;
}

export class NoticeOfHearingPerson {
    name!: string;
    streetAddress!: string;
    city!: string;
    state!: string;
    zip!: string;
    relationship!: string;
    county!: string;
}
export class AccountingSurvey1S {

    constructor() {
        this.estateOf = "";
        this.deceasedCaseNo = "";
        this.blankFormUrl = "";
        this.isVisible = true;
        this.status = true;
        this.matter = "";
    }

    blankFormUrl: string;
    status: boolean;
    isVisible: boolean;
    estateOf: string;
    deceasedCaseNo: string;
    matter: string;
}
export class AccountingSurvey1W {

    constructor() {
        this.estateOf = "";
        this.deceasedCaseNo = "";
        this.blankFormUrl = "";
        this.isVisible = true;
        this.status = true;
        this.matter = "";
    }

    blankFormUrl: string;
    status: boolean;
    isVisible: boolean;
    estateOf: string;
    deceasedCaseNo: string;
    matter: string;
}

export class ItemizedStatementOfEstate {
    constructor() {
        this.item = "",
            this.value = ""
    }
    item: string;
    value: string;
}
