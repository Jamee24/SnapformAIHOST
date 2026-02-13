export class matterDetails {
    postOffice: string;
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
    dateOfBirth: any;
    courtName: string;
    Attorney2: Attorney;
    caseNumber: string;
    county: string;
    courtId: string;
    attorneyId: string;
    judgeId: string;
    emailAdress: string;
    primaryPhoneNumber: string;
    attorneyName: string;
    attorneyAdress: AttorneyAddress
    tenantId: string;
    attoneyRegistrationNo: string;
    attoneyPhoneNo: string;
    courtAddress: AttorneyAddress;
    openingSurvey: ISurveyModel
    matterStreetAddress: string;
    matterCity: string;
    matterState: string;
    matterCountry: string;
    matterZipCode: string;
    matterCounty: string;
    matterPostalOffice: string;
    inventorySurvey: IInventorySurveyModel;
    s3Bucket: IS3BucketModel;
    openingSurveyFillingDate: string;
    inventorySurveyFillingDate: string;
    accountingSurveyFillingDate: string;
    accountingSurvey: AccountingSurvey;
    docketField: string;
    signingAuthority: string;
    eFilingToggle: boolean;
    constructor() {
        this.eFilingToggle = false;
        this.docketField = "";
        this.signingAuthority = "";
        this.matterPostalOffice = "";
        this.postOffice = "";
        this.accountingSurveyFillingDate = "";
        this.inventorySurveyFillingDate = "";
        this.openingSurveyFillingDate = "";
        this.s3Bucket = new IS3BucketModel();
        this.inventorySurvey = new IInventorySurveyModel();
        this.dateOfBirth = "";
        this.matterStreetAddress = '';
        this.matterCity = '';
        this.matterState = '';
        this.matterCountry = '';
        this.matterZipCode = '';
        this.matterCounty = '';
        this.openingSurvey = new ISurveyModel();
        this.attoneyRegistrationNo = '';
        this.attoneyPhoneNo = '';
        this.tenantId = '';
        this.attorneyName = '';
        this.judgeId = '';
        this.primaryPhoneNumber = '';
        this.emailAdress = '';
        this.id = "";
        this.iid = "";
        this.matterName = '';
        this.matterId = '';
        this.status = '';
        this.judgeName = '';
        this.matterType = '';
        this.isArchive = false;
        this.client = new Person();
        this.stageStatus = '';
        this.stage = '';
        this.courtName = '';
        this.Attorney2 = new Attorney;
        this.caseNumber = '';
        this.county = '';
        this.courtId = '';
        this.attorneyId = '';
        this.attorneyAdress = new AttorneyAddress();
        this.courtAddress = new AttorneyAddress();
        this.county = "";
        this.accountingSurvey = new AccountingSurvey()
    }
}

export class AttorneyAddress {
    streetAddress1: string;
    streetAddress2: string;
    city: string;
    state: string;
    country: string;
    zipCode: string;
    constructor() {
        this.country = '';
        this.state = '';
        this.streetAddress1 = '';
        this.streetAddress2 = '';
        this.zipCode = '';
        this.city = '';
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
    county: string;
    postalOffice: string;
    constructor() {
        this.postalOffice = "";
        this.county = "";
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

export class AttachmentListUpsertInput {
    constructor() {
        this.documentKey = '';
        this.documentList = [];
    }
    documentList: IAttachment[];
    documentKey: string;
}
export class IAttachment {
    constructor() {
        this.originalName = '';
        this.name = '';
        this.docUrl = '';
        this.docExtension = '';
        this.eTag = '';
        this.key = '';
        this.id = "0";
        this.uploadedOn = "";
        this.typeName = "Document";
        this.uploadType = AttachmentType.DeathCertificate;
        this.size = '';

    }
    uploadedOn: string;
    typeName: string;
    id: string;
    key: string;
    originalName: string;
    name: string;
    docUrl: string;
    uploadType?: string;
    docExtension: string;
    eTag: string;
    size: string;
}

export class ISurveyModel {
    id: string;
    typeName?: string;
    documentKey?: string;
    decedentContactInformation: ISurveyContactInformationModel;
    decedentInformation: ISurveyDecedentInformationModel;
    decedentAssets: ISurveyDecedentAssetsModel;
    decedentHeir: ISurveyDecedentHeirModel;
    openingClientDetails: ISurveyOpeningClientDetail
    documents: IAttachment[];
    constructor() {
        this.id = '';
        this.typeName = '';
        this.documentKey = '';
        this.decedentContactInformation = new ISurveyContactInformationModel();
        this.decedentInformation = new ISurveyDecedentInformationModel();
        this.decedentAssets = new ISurveyDecedentAssetsModel();
        this.decedentHeir = new ISurveyDecedentHeirModel();
        this.openingClientDetails = new ISurveyOpeningClientDetail();
        this.documents = [];
    }
}

export class ISurveyDecedentInformationModel {
    decedentAddress: addressWithCounty;
    deathCertificate: IAttachment[];
    constructor() {
        this.decedentAddress = new addressWithCounty();
        this.deathCertificate = [];
    }
}

export class addressWithCounty {
    constructor() {
        this.streetAddress1 = "";
        this.state = "";
        this.country = "";
        this.zipCode = "";
        this.city = "";
        this.county = "";
        this.addressType = "";
        this.isPrimary = true;
        this.postalOffice = "";
    }
    county: string;
    postalOffice: string;
    streetAddress1: string;
    state: string;
    country: string;
    zipCode: string;
    city: string;
    addressType: string;
    isPrimary: boolean;
}



export enum AttachmentType {
    None = "None",
    DeathCertificate = "DeathCertificate",
    LastWillAndTestament = "LastWillAndTestament",
    FuneralBillAndPayment = "FuneralBillAndPayment",
    VehicleType = "VehicleType",
    BankStatement = "BankStatement",
    InvestmentStatement = "InvestmentStatement",
    RetirementAccountStatement = "RetirementAccountStatement",
    VehicleTitle = "VehicleTitle",
    LifeInsurancePolicy = "LifeInsurancePolicy",
    AdditionalAsset = "AdditionalAsset",
    AdditionalFuneralBillAndPayment = "AdditionalFuneralBillAndPayment",
    MedicalBill = "MedicalBill",
    CopiesOfBill = "CopiesOfBill"
}


export class IInventorySurveyModel {
    id: string;
    typeName?: string;
    documentKey?: string;
    contactInformation: ISurveyContactInformationModel;
    additionalAsset: IInventorySurveyAdditionalAssetModel;
    decedentDept: IInventorySurveyDecedentDeptModel;
    inventoryClientDetails: ISurveyInventoryClientDetail;
    documents: IAttachment[];

    constructor() {
        this.id = '';
        this.typeName = '';
        this.documentKey = '';
        this.contactInformation = new ISurveyContactInformationModel();
        this.additionalAsset = new IInventorySurveyAdditionalAssetModel();
        this.decedentDept = new IInventorySurveyDecedentDeptModel();
        this.inventoryClientDetails = new ISurveyInventoryClientDetail();
        this.documents = [];
    }
}


export class IInventorySurveyAdditionalAssetModel {

    additionalInvestmentsString: string;
    additionalVehicalsString: string;
    additionalRealEstatesString: string;
    additonalBanksString: string;
    additonalUncashedChecksString: string;
    additonalBusinessesString: string;
    additionalLifeInsurancesString: string;
    additionalValuablePropertiesString: string;
    additionalExpectedMoneyString: string;

    anyMorePaidVehical: boolean;
    additionalVehicals: boolean;
    anyMoreRealEstate: boolean;
    anyUnpaidAutoLoan: boolean;

    anyMoreJointBankAccount: boolean;
    anyMoreUncashedChecks: boolean;
    anyMoreOwnBusiness: boolean;
    anyMoreInvestments: boolean;
    anyMoreLifeInsurancePolicies: boolean
    anyMoreValuableProperty: boolean;
    anyMoreExpectedMoney: boolean;
    anyPersonWhoReimburseFuneral: boolean;
    anyUnpaidMedicalBills: boolean;
    anyUnpaidMortgages: boolean;
    anyUnpaidCreditCardBills: boolean;
    anyUnpaidUtilityBills: boolean;

    additionalRealEstates: RealEstateDetail[];
    additonalBanks: BankDetail[];
    additonalUncashedChecks: UncashedCheckDetail[];
    additionalInvestments: InvestmentDetail[];
    additionalLifeInsurances: LifeInsurancePolicy[];
    additionalValuableProperties: ValuablePersonalProperty[];
    additionalExpectedMoney: ExpectedMoneyDetail[];

    constructor() {

        this.additionalInvestmentsString = "";
        this.additionalVehicalsString = "";
        this.additionalRealEstatesString = "";
        this.additonalBanksString = "";
        this.additonalUncashedChecksString = "";
        this.additonalBusinessesString = "";
        this.additionalLifeInsurancesString = "";
        this.additionalValuablePropertiesString = "";
        this.additionalExpectedMoneyString = "";


        this.anyUnpaidUtilityBills = false;
        this.anyUnpaidCreditCardBills = false;
        this.anyMorePaidVehical = false;
        this.additionalVehicals = false;
        this.anyMoreRealEstate = false;
        this.anyMoreJointBankAccount = false;
        this.anyMoreUncashedChecks = false;
        this.anyMoreOwnBusiness = false;
        this.anyMoreInvestments = false;
        this.anyMoreValuableProperty = false;
        this.anyMoreLifeInsurancePolicies = false;
        this.anyMoreExpectedMoney = false;
        this.anyPersonWhoReimburseFuneral = false;
        this.anyUnpaidMedicalBills = false;
        this.anyUnpaidMortgages = false;
        this.anyUnpaidAutoLoan = false;

        this.additionalRealEstates = new Array(new RealEstateDetail());
        this.additonalBanks = new Array(new BankDetail());
        this.additonalUncashedChecks = new Array(new UncashedCheckDetail());
        this.additionalInvestments = new Array(new InvestmentDetail());
        this.additionalLifeInsurances = new Array(new LifeInsurancePolicy());
        this.additionalValuableProperties = new Array(new ValuablePersonalProperty());
        this.additionalExpectedMoney = new Array(new ExpectedMoneyDetail())

    }
}


export class RealEstateDetail {
    PropertyType: PropertyType;
    appraised: string;
    constructor() {
        this.appraised = '';
        this.PropertyType = PropertyType.Commercial;
    }
}

export enum PropertyType {
    Commercial,
    Residential,
    Undeveloped
}

export class BankDetail {
    bankName: string;
    accountNo: string;
    bankBalance: string;
    constructor() {
        this.bankName = "";
        this.accountNo = "";
        this.bankBalance = "";
    }

}

export class UncashedCheckDetail {
    PayerName: string;
    Amount: string;
    constructor() {
        this.Amount = "";
        this.PayerName = "";
    }
}



export enum BusinessType {
    Partnership,
    Corporation,
    BusinessInterests
}


export class InvestmentDetail {
    InvestmentName: string;
    AccountNumber: string;
    CurrentValue: string;
    NumberOfStocks: string;
    constructor() {
        this.InvestmentName = "";
        this.AccountNumber = "";
        this.CurrentValue = "";
        this.NumberOfStocks = "";
    }
}


export class LifeInsurancePolicy {
    PolicyName: string;
    BenefitValue: string;
    BeneficiaryName: any;
    constructor() {
        this.PolicyName = "";
        this.BenefitValue = "";
    }
}


export class ValuablePersonalProperty {
    PropertyName: string;
    PropertyValue: string;
    constructor() {
        this.PropertyName = "";
        this.PropertyValue = "";
    }
}


export class ExpectedMoneyDetail {
    ExpectedAmount: string;
    CaseName: string;
    constructor() {
        this.CaseName = "";
        this.ExpectedAmount = "";
    }
}




export class IInventorySurveyDecedentDeptModel {
    estimatedAmount: string;
    anyMoreRealEstate: boolean;
    anyPersonWhoReimburseFuneral: boolean;
    wasDeceasedOnMedicaid: boolean;
    anyUnpaidMortgages: boolean;
    anyUnpaidPropertyTaxes: boolean;
    anyUnpaidAutoLoan: boolean;
    anyUnpaidMedicalBills: boolean;
    anyUnpaidCreditCardBills: boolean;
    anyUnpaidUtilityBills: boolean;
    anyUnpaidPersonalLoan: boolean;
    anyOwesIRSBackTax: boolean;
    owesIRSBackTaxAmount: string;
    anyOwesUnpaidCourtJudgments: boolean;
    anyPendingLawsuits: boolean;
    owesAnyUnpaidChildSupport: boolean;
    anyOtherDebt: boolean;

    personDetailWhoReimburses: PersonDetailWhoReimburseFuneral[];
    unpaidMortgages: UnpaidPropertyTaxDetail[];
    unpaidPropertyTaxes: UnpaidPropertyTaxDetail[];
    autoLoans: AutoLoan[];
    medicalProviders: MedicalProviders[];
    creditCardBills: CreditCardBills[];
    utilityBills: UtilityBills[];
    personalLoans: PersonalLoans[];
    unpaidJudgments: OwesUnpaidJudgments[];
    pendingLawsuits: OwesUnpaidJudgments[];
    childSupports: ChildSupportDetail[];
    otherDebts: OtherDebts[];

    constructor() {
        this.estimatedAmount = "";
        this.anyPersonWhoReimburseFuneral = false;
        this.wasDeceasedOnMedicaid = false;
        this.anyUnpaidMortgages = false;
        this.anyUnpaidPropertyTaxes = false;
        this.anyUnpaidAutoLoan = false;
        this.anyUnpaidMedicalBills = false;
        this.anyUnpaidCreditCardBills = false;
        this.anyUnpaidUtilityBills = false;
        this.anyUnpaidPersonalLoan = false;
        this.anyOwesIRSBackTax = false;
        this.owesIRSBackTaxAmount = "";
        this.anyOwesUnpaidCourtJudgments = false;
        this.anyPendingLawsuits = false;
        this.owesAnyUnpaidChildSupport = false;
        this.anyOtherDebt = false;
        this.anyMoreRealEstate = false;

        this.personDetailWhoReimburses = new Array(new PersonDetailWhoReimburseFuneral());
        this.unpaidMortgages = new Array(new UnpaidPropertyTaxDetail());
        this.unpaidPropertyTaxes = new Array(new UnpaidPropertyTaxDetail());
        this.autoLoans = new Array(new AutoLoan());
        this.medicalProviders = new Array(new MedicalProviders());
        this.creditCardBills = new Array(new CreditCardBills());
        this.utilityBills = new Array(new UtilityBills());
        this.personalLoans = new Array(new PersonalLoans());
        this.unpaidJudgments = new Array(new OwesUnpaidJudgments());
        this.pendingLawsuits = new Array(new OwesUnpaidJudgments());
        this.childSupports = new Array(new ChildSupportDetail());
        this.otherDebts = new Array(new OtherDebts());


    }

}


export class PersonDetailWhoReimburseFuneral {
    name: string;
    amount: string;
    constructor() {
        this.name = "";
        this.amount = "";
    }
}



export class UnpaidPropertyTaxDetail {
    balanceOwed: string;
    streetAddress1: string;
    state: string;
    country: string;
    zipCode: string;
    city: string;
    addressType: string;
    isPrimary: boolean;
    constructor() {
        this.balanceOwed = "";
        this.streetAddress1 = "";
        this.state = "";
        this.country = "";
        this.zipCode = "";
        this.city = "";
        this.addressType = "";
        this.isPrimary = false;
    }

}


export class AutoLoan {
    autoName: string;
    year: string;
    make: string;
    amountOwed: string;
    constructor() {
        this.autoName = "";
        this.year = "";
        this.make = "";
        this.amountOwed = "";
    }
}


export class MedicalProviders {
    providerName: string;
    amount: string;
    constructor() {
        this.providerName = "";
        this.amount = "";
    }
}


export class CreditCardBills {
    cardName: string;
    balanceOwed: string;
    constructor() {
        this.cardName = "";
        this.balanceOwed = "";
    }
}


export class UtilityBills {
    utilityName: string;
    amountOwed: string;
    constructor() {
        this.utilityName = "";
        this.amountOwed = "";
    }
}


export class PersonalLoans {
    name: string;
    loanAmount: string;
    constructor() {
        this.name = "";
        this.loanAmount = "";
    }
}

export class OwesUnpaidJudgments {
    CourtCase: string;
    CourtName: string;
    AmountOwe: string;
    constructor() {
        this.CourtCase = "";
        this.CourtName = "";
        this.AmountOwe = "";
    }
}


export class ChildSupportDetail {
    estimatedAmount: string;
    personOwed: string;
    childName: string;
    constructor() {
        this.estimatedAmount = "";
        this.personOwed = "";
        this.childName = "";
    }
}

export class OtherDebts {
    creditorName: string;
    amount: string;
    constructor() {
        this.creditorName = "";
        this.amount = "";
    }
}


export class ISurveyOpeningClientDetail {
    constructor() {
        this.realProperty = '';
        this.title = '';
        this.didNotLeaveWill = false;
        this.isAttachedSupplementalApplication = false;
        this.isListIncludePersons = false;
        this.personalProperty = '';
        this.annualRealPropertyRentals = '';
        this.subTotal = '';
        this.applicantOweEstate = '';
        this.estateOweApplicant = '';
        this.isTrustCompanyDulyQualified = false;
        this.isEntitledTheEntireNetProceedOfEstate = false;
        this.doesApplicantOfferAttachedBondInAmountOfManual = false;
        this.doesApplicantOfferAttachedBondInAmountOfDefault = false;
        this.doesApplicantOfferAttachedBondInAmountOfAuto = false;
        this.isWillAdmittedToCourt = false;
        this.isSupplementalApplicationAttached = false;
        this.isBondDispensedByWill = false;
        this.isBondDispensedByLaw = false;
        this.isPersonEntitledToAdminister = '' || [];
        this.waiversOfNoticeOfProbateOfWill = '' || [];
        this.isApplicantCompanyInOhio = false;
        this.subTotalPersonaltyRentals = '';
        this.isApplicantOffersAttachedBondTxt = '';
        this.totalEstimatedEstate = '';
        this.willContainsCharitableTrust = false;
        this.willIsNotSubjectToRC = false;
        this.hearingOnApplicationDate = "";
        this.hearingOnApplicationAMPM = "";
        this.hearingOnApplicationTime = "";

        this.haveWaivedNoticeOfApplication = false;
        this.haveWaivedNoticeOfWill = false;
        this.haveNotBeenNotified = false;
        this.haveBeenNotified = false;
        this.evidenceOfNotification = false;
        this.surety = '';
    }

    evidenceOfNotification: boolean;
    haveBeenNotified: boolean;
    haveNotBeenNotified: boolean;
    haveWaivedNoticeOfWill: boolean;
    haveWaivedNoticeOfApplication: boolean;
    willIsNotSubjectToRC: boolean;
    hearingOnApplicationDate: string;
    hearingOnApplicationAMPM: string;
    hearingOnApplicationTime: string;
    willContainsCharitableTrust: boolean;
    realProperty: string;
    totalEstimatedEstate: string;
    title: string;
    didNotLeaveWill: boolean;
    isAttachedSupplementalApplication: boolean;
    isListIncludePersons: boolean;
    personalProperty: string;
    annualRealPropertyRentals: string;
    subTotal: string;
    applicantOweEstate: string;
    estateOweApplicant: string;
    isTrustCompanyDulyQualified: boolean;
    isEntitledTheEntireNetProceedOfEstate: boolean;
    doesApplicantOfferAttachedBondInAmountOfManual: boolean;
    doesApplicantOfferAttachedBondInAmountOfDefault: boolean;
    doesApplicantOfferAttachedBondInAmountOfAuto: boolean;
    isWillAdmittedToCourt: boolean;
    isSupplementalApplicationAttached: boolean;
    isBondDispensedByWill: boolean;
    isBondDispensedByLaw: boolean;
    isPersonEntitledToAdminister: string[];
    waiversOfNoticeOfProbateOfWill: string[];
    isApplicantCompanyInOhio: boolean;
    subTotalPersonaltyRentals: string;
    isApplicantOffersAttachedBondTxt: string | null;
    surety: string;
}



export class ISurveyInventoryClientDetail {
    constructor() {
        this.tangiblePersonalProperty = '';
        this.inTangiblePersonalProperty = '';
        this.ohioEstateTaxReturn = false;
        this.willNotBeFilled = false;
        this.willNotBeFilledTxt = '';
        this.isFiduciaryAlsoSurvivingSpouse = false;

        this.isSaleBeforeExpirationTime = false;
        this.isSaleBeforeExpirationTimeTxt = '';
        this.survivingSpouseConsent = false;
        this.survivingSpouseConsentTxt = '';
        this.survivingSpouseDoesNotConsent = false;
        this.survivingSpouseDoesNotConsentTxt = '';
        this.propertyIsNotPerishable = false;
        this.propertyIsNotPerishableTxt = '';
        this.fiduciaryFurtherState = false;
        this.fiduciaryFurtherStateTxt = '';
        this.anySpecialAllegation = false;
        this.fiduciarySignature = false;
        this.undersignedBeingDecedentSpouse = false;
        this.undersignedBeingDecedentSpouseTxt = '';
        this.scheduleOfPersonalPropertyForSale = false;
        this.isFiduciaryAuthorizeToSell = false;
        this.isFiduciaryAuthorizeToSellTxt = '';
        this.asSetForthInApplication = false;
        this.hasNotExpiredTime = false;
        this.hasNotExpiredTimeTxt = '';
        this.powerOfSaleConsentedHereinIsGeneral = false;
        this.powerOfSaleConsentedHereinIsGeneralTxt = '';
        this.powerOfSaleConsentedHereinIsLimited = false;
        this.powerOfSaleConsentedHereinIsLimitedTxt = '';
        this.inCertificateOftransferNo = false;
        this.inCertificateOftransferNoTxt = '';
        this.realEstate = '';
        this.automobileValues = '' || [];
        this.isApplicantOffersAttachedBondTxt = '';
        this.assetsItems = '' || [];
        this.schedulerPersonalPropertyList = '' || [];
        this.isSaleBeforeExpirationTime = false;
        this.survivingSpouseConsent = false;
        this.additionalBond = '';
        this.hearingOnApplicationDate = "";
        this.medicaidOnApplicationDate = "";
        this.hearingOnAssetApplicationTime = "";
        this.hearingOnAssetApplicationDate = "";
    }
    hearingOnAssetApplicationDate: string;
    hearingOnAssetApplicationTime: string;
    medicaidOnApplicationDate: string;
    hearingOnApplicationDate: string;
    schedulerPersonalPropertyList: SchedulePersonalProperty[];
    isApplicantOffersAttachedBondTxt: string;
    automobileValues: string[];
    realEstate: string;
    tangiblePersonalProperty: string;
    inTangiblePersonalProperty: string;
    ohioEstateTaxReturn: boolean;
    willNotBeFilled: boolean;
    willNotBeFilledTxt: string;
    isFiduciaryAlsoSurvivingSpouse: boolean;
    assetsItems: AssetsItems[];
    isSaleBeforeExpirationTime: boolean;
    isSaleBeforeExpirationTimeTxt: string;
    survivingSpouseConsent: boolean;
    survivingSpouseConsentTxt: string;
    survivingSpouseDoesNotConsent: boolean;
    survivingSpouseDoesNotConsentTxt: string;
    propertyIsNotPerishable: boolean;
    propertyIsNotPerishableTxt: string;
    fiduciaryFurtherState: boolean;
    fiduciaryFurtherStateTxt: string;
    anySpecialAllegation: boolean;
    fiduciarySignature: boolean;
    undersignedBeingDecedentSpouse: boolean;
    undersignedBeingDecedentSpouseTxt: string;
    scheduleOfPersonalPropertyForSale: boolean;
    isFiduciaryAuthorizeToSell: boolean;
    isFiduciaryAuthorizeToSellTxt: string;
    asSetForthInApplication: boolean;
    hasNotExpiredTime: boolean;
    hasNotExpiredTimeTxt: string;
    powerOfSaleConsentedHereinIsGeneral: boolean;
    powerOfSaleConsentedHereinIsGeneralTxt: string;
    powerOfSaleConsentedHereinIsLimited: boolean;
    powerOfSaleConsentedHereinIsLimitedTxt: string;
    inCertificateOftransferNo: boolean;
    inCertificateOftransferNoTxt: string;
    additionalBond: string;
}

export class SchedulePersonalProperty {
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

export class AssetsItems {
    constructor() {
        this.appraised = '';
        this.item = '';
        this.value = '';
    }
    appraised: string;
    item: string;
    value: string;
}

export class FileModel {
    constructor() {
        this.Location = '';
        this.key = '';
        this.eTag = '';
        this.extension = '';
        this.fileName = '';
        this.originalName = '';
    }
    Location?: string;
    key: string;
    eTag: string;
    extension: string;
    fileName: string;
    originalName: string;
}
export class ISurveyContactInformationModel {
    ssNumber?: string;
    prefix?: string;
    firstName?: string;
    middleName?: string;
    lastName?: string;
    dateOfBirth?: string;
    company?: string;
    emails?: ISurveyContactEmailModel[];
    addresses?: ISurveyContactAddressModel[];
    phoneNumbers?: ISurveyContactPhonesModel[];
    photoIdDocuments?: IAttachment[];

    constructor() {
        this.ssNumber = '';
        this.prefix = '';
        this.firstName = '';
        this.middleName = '';
        this.lastName = '';
        this.dateOfBirth = '';
        this.company = '';
        this.emails = new Array(new ISurveyContactEmailModel());
        this.addresses = new Array(new ISurveyContactAddressModel());
        this.phoneNumbers = new Array(new ISurveyContactPhonesModel());
        this.photoIdDocuments = [];
    }
}


export class ISurveyContactEmailModel {
    emailAddress?: string;
    type?: string;
    isPrimary?: boolean;
    constructor() {
        this.emailAddress = '';
        this.type = 'Personal';
        this.isPrimary = false;
    }
}

export class ISurveyContactAddressModel {
    streetAddress1?: string;
    streetAddress2?: string;
    state?: string;
    country?: string;
    city?: string;
    zipCode?: string;
    addressType?: string;
    isPrimary?: boolean;

    constructor() {
        this.streetAddress1 = '';
        this.streetAddress2 = '';
        this.state = '';
        this.country = '';
        this.city = '';
        this.zipCode = '';
        this.addressType = '';
        this.isPrimary = false;
    }
}


export class ISurveyContactPhonesModel {
    phoneNumber?: string;
    type?: string;
    isPrimary?: boolean;
    constructor() {
        this.phoneNumber = '';
        this.type = '';
        this.isPrimary = false;
    }
}



export class ISurveyDecedentAssetsModel {
    vehicalDetails: ISurveryVehicalDetailsModel[];
    realEstates: ISurveyRealEstateDetailsModel[];
    bankDetails: ISurveyBankDetailsModel[];
    uncashedCheckDetails: ISurveyUnCashedDetailsModel[];
    ownBusinessDetails: ISurveyBusinessDetailsModel[];
    investmentDetails: ISurveyInvestmentDetailsModel[];
    lifeInsurancePolicies: ISurveyInsuranceDetailsModel[];
    valuablePersonalProperties: ISurveyValuableDetailsModel[];
    expectedMoneyDetails: ISurveyExpectedDetailsModel[];
    nonRentalIncomes: ISurveyExpectedIncomeDetailsModel[];
    isNonRentalIncome?: boolean;
    anyPaidVehical?: null;
    anyRealEstate?: null;
    anyJointBankAccount?: null;
    anyUncashedChecks?: boolean;
    anyOwnBusiness?: null;
    anyInvestments?: null;
    anyLifeInsurancePolicies?: null;
    anyValuableProperty?: null;
    anyExpectedMoney?: null;

    constructor() {
        this.anyPaidVehical = null;
        this.anyRealEstate = null;
        this.anyJointBankAccount = null;
        this.anyUncashedChecks = false;
        this.anyOwnBusiness = null;
        this.anyInvestments = null;
        this.anyLifeInsurancePolicies = null
        this.anyValuableProperty = null;
        this.anyExpectedMoney = null;
        this.isNonRentalIncome = false;

        this.nonRentalIncomes = new Array(new ISurveyExpectedIncomeDetailsModel())
        this.vehicalDetails = new Array(new ISurveryVehicalDetailsModel());
        this.realEstates = new Array(new ISurveyRealEstateDetailsModel());
        this.bankDetails = new Array(new ISurveyBankDetailsModel());
        this.uncashedCheckDetails = new Array(new ISurveyUnCashedDetailsModel());
        this.ownBusinessDetails = new Array(new ISurveyBusinessDetailsModel());
        this.investmentDetails = new Array(new ISurveyInvestmentDetailsModel());
        this.lifeInsurancePolicies = new Array(new ISurveyInsuranceDetailsModel());
        this.valuablePersonalProperties = new Array(new ISurveyValuableDetailsModel());
        this.expectedMoneyDetails = new Array(new ISurveyExpectedDetailsModel())
    }
}

export class ISurveryVehicalDetailsModel {
    type?: string;
    year?: string;
    make?: string;
    model?: string;
    mileage?: string;
    condition?: string;
    length?: string;
    bodyType?: string;
    titleNo?: string;
    serialNo?: string;
    savedFrom?: string;
    color?: string;
    blueBook?: string;
    vehicalAttachments: IAttachment[];
    constructor() {
        this.blueBook = '';
        this.color = '';
        this.type = '';
        this.year = '';
        this.make = '';
        this.model = '';
        this.mileage = '';
        this.condition = '';
        this.length = '';
        this.bodyType = '';
        this.titleNo = '';
        this.serialNo = '';
        this.savedFrom = '';
        this.vehicalAttachments = [];
    }
}

export class ISurveyRealEstateDetailsModel {
    propertyType?: string;
    streetAddress1?: string;
    state?: string;
    country?: string;
    zipCode?: string;
    city?: string;
    addressType?: string;
    appraised?: boolean;
    savedFrom?: string;
    realAssetAttachments: IAttachment[];
    constructor() {
        this.realAssetAttachments = [];
        this.propertyType = '';
        this.streetAddress1 = '';
        this.state = '';
        this.country = '';
        this.zipCode = '';
        this.city = '';
        this.addressType = '';
        this.savedFrom = '';
        this.appraised = false;
    }
}

export class ISurveyBankDetailsModel {
    bankName?: string;
    accountNo?: string;
    bankBalance?: string;
    savedFrom?: string;

    constructor() {
        this.bankName = '';
        this.accountNo = '';
        this.bankBalance = '';
        this.savedFrom = '';
    }
}

export class ISurveyUnCashedDetailsModel {
    payerName?: string;
    amount?: string;
    savedFrom?: string;
    constructor() {
        this.payerName = '';
        this.amount = '';
        this.savedFrom = '';
    }
}



export class ISurveyBusinessDetailsModel {
    businessType: string;
    businessName: string;
    coOwners: string[];
    savedFrom?: string;

    constructor() {
        this.businessType = '';
        this.businessName = '';
        this.coOwners = '' || [];
        this.savedFrom = '';
    }
}

export class ISurveyInvestmentDetailsModel {
    investmentName?: string;
    accountNumber?: string;
    currentValue?: string;
    savedFrom?: string;
    numberOfStocks?: string;

    constructor() {
        this.investmentName = '';
        this.accountNumber = '';
        this.currentValue = '';
        this.savedFrom = '';
        this.numberOfStocks = '';
    }
}

export class ISurveyInsuranceDetailsModel {
    policyName?: string;
    benefitValue?: string;
    beneficiaryName?: string[];
    savedFrom?: string;


    constructor() {
        this.policyName = '';
        this.benefitValue = '';
        this.beneficiaryName = '' || [];
        this.savedFrom = '';
    }
}

export class ISurveyValuableDetailsModel {
    propertyName?: string;
    propertyValue?: string;
    savedFrom?: string;
    appraised?: boolean;
    constructor() {
        this.propertyName = '';
        this.propertyValue = '';
        this.savedFrom = '';
        this.appraised = false;
    }
}

export class ISurveyExpectedDetailsModel {
    caseName?: string;
    expectedAmount?: string;
    expectedDate?: any;
    savedFrom?: string;
    constructor() {
        this.caseName = '';
        this.expectedAmount = '';
        this.savedFrom = '';
    }
}

export enum Frequency {
    Monthly = "Monthly",
    Quarterly = "Quarterly",
    BiYearly = "BiYearly",
    Yearly = "Yearly"
}
export class ISurveyExpectedIncomeDetailsModel {
    incomeSource?: string;
    amount?: string;
    frequency?: string;
    constructor() {
        this.incomeSource = '';
        this.amount = '';
        this.frequency = '';
    }
}




export class ISurveyDecedentHeirModel {

    spouseDetails: ISurverySpouseDetailsModel[];
    childrens: ISurveySpouseChildernModel[];
    biologicalChildrens?: '';
    deceasedChildrens?: '';

    isMarried?: null;
    anyChildren?: null;
    anyDeceasedChild?: null;
    anyUncashedChecks?: boolean;
    isBiologicalChildren?: null;
    constructor() {
        this.isMarried = null;
        this.anyChildren = null;
        this.anyDeceasedChild = null;
        this.anyUncashedChecks = false;
        this.isBiologicalChildren = null;


        this.spouseDetails = new Array(new ISurverySpouseDetailsModel());;
        this.childrens = new Array(new ISurveySpouseChildernModel());;
        this.biologicalChildrens = '';
        this.deceasedChildrens = '';
    }
}

export class ISurverySpouseDetailsModel {
    addressType?: string;
    city?: string;
    country?: string;
    isPrimary?: boolean;
    spouseName?: string;
    zipCode?: string;
    state?: string;
    streetAddress1?: string;
    streetAddress2?: string

    constructor() {
        this.addressType = "";
        this.city = "",
            this.country = "",
            this.isPrimary = false,
            this.spouseName = "",
            this.state = "",
            this.streetAddress1 = "",
            this.streetAddress2 = "",
            this.zipCode = ""
    }

}

export class ISurveySpouseChildernModel {
    childrenName?: string;
    phoneNo?: string;
    dateOfBirth?: string;
    isDeceased?: boolean;
    isChildOfSpouse?: boolean;
    streetAddress1?: string;
    streetAddress2?: string;
    state?: string;
    country?: string;
    zipCode?: string;
    city?: string;
    addressType?: string;
    isPrimary?: boolean;
    isBenefiaciary?: boolean;
    relationship?: string
    isCharitableTrust?: boolean;

    constructor() {
        this.isCharitableTrust = false,
            this.childrenName = "",
            this.phoneNo = "",
            this.dateOfBirth = "",
            this.isDeceased = false,
            this.isChildOfSpouse = false,
            this.streetAddress1 = "",
            this.streetAddress2 = "",
            this.state = "",
            this.country = "",
            this.zipCode = "",
            this.city = "",
            this.addressType = "",
            this.isPrimary = false,
            this.isBenefiaciary = false,
            this.relationship = ""

    }
}

export class IS3BucketModel {
    constructor() {
        this.accessKeyID = "";
        this.secretAccessKey = "";
        this.region = "";
        this.bucketName = "";
    }
    accessKeyID: string;
    secretAccessKey: string;
    region: string;
    bucketName: string;
}

export class IDownloadModel {
    constructor() {
        this.file = new IAttachment();
    }
    file: IAttachment;
}

export class TenantLeadsUpsertInput {

    constructor() {
        this.emailId = "";
        this.fullName = "";
        this.phoneNumber = "";
    }
    emailId: string;
    fullName: string;
    phoneNumber: string
}
export class tenant {
    constructor() {
        this.clientId = "";
        this.extension = "";
        this.isPaid = false;
        this.isActive = false;
        this.tenantId = "";
        this.tenantName = "";
        this.validTillDate = "";
        this.authority = "";
        this.id = "";
        this.redirectURL = "";
    }
    redirectURL: string
    clientId: string;
    extension: string;
    id: string;
    isActive: boolean;
    isPaid: boolean;
    tenantId: string;
    tenantName: string;
    validTillDate: string;
    authority: string;
}


export class Exhibit {

}

export class AccountingSurvey {
    constructor() {
        this.isTermAndConditionAccepted = false;
        this.userInterview = new ASUserInterview();
        this.newlyDiscoveredIncomes = new NewlyDiscoveredIncome();
        this.documentKey = "";
        this.disbursements = new Disbursement();
        this.receipts = new ReceiptData();
        this.documents = [];
    }
    receipts: ReceiptData;
    documentKey?: string;
    isTermAndConditionAccepted: boolean;
    userInterview: ASUserInterview;
    newlyDiscoveredIncomes: NewlyDiscoveredIncome;
    disbursements: Disbursement;
    documents: IAttachment[];

}

export class ASUserInterview {
    constructor() {
        this.fiduciaryAccountPeriods = new FiduciaryAccountPeriod();
        this.attorneyFees = [];
        this.fiduciaryFees = [];
        this.reimbursementForCosts = [];
        this.beneficiaryNameWhoseUnkonwAddress = [];
        this.beginingBalance = "";
        this.isAccountProviouslyFilled = false;
        this.accountPreviouslyFilleds = [];
        this.hasBeginingBalance = false;
        this.isRemainingBalanceInFiduciaryHandAuto = true;
        this.remainingBalanceInFiduciaryHand = "";
        this.anyReimbursementForCost = false;
        this.anyBeneficiaryNameWhoseUnkonwAddress = false;
        this.hasReviewAllClaimByTrustee = false;
        this.fiduciaryHasReviewedTheDocketOfCase = false;
        this.beneficialInterest = "";
        this.attorneyFeeInTheAmount = "";
        this.costsForReimbursement = "";
        this.paidStatutoryFiduciaryFee = "";
        this.paidStatutoryFiduciaryFeeInTheSumOf = "";
        this.beneficiaryListOfSpecificBequest = "";
        this.waiverPersonList = [];
        this.noticeOfHearingOnAccountData = new NoticeOfHearingOnAccountData();
        this.haveCertificateOfTerminationAttorneyFee = false;
        this.waivedByCounselOfRecordForAttorney = false;
        this.paidToCounselOfRecordForAttorney = false;
        this.paidToCounselOfRecordAmountForAttorney = "";
        this.haveCertificateOfTerminationFiduciaryFee = false;
        this.waivedByCounselOfRecordForFiduciary = false;
        this.paidToCounselOfRecordForFiduciary = false;
        this.paidToCounselOfRecordAmountForFiduciary = "";
        this.legateesDeviseesHeirs = [];
    }
    beneficiaryListOfSpecificBequest: string;
    waiverPersonList?: string[];
    paidStatutoryFiduciaryFeeInTheSumOf?: string;
    paidStatutoryFiduciaryFee?: string;
    costsForReimbursement?: string;
    attorneyFeeInTheAmount?: string;
    beneficialInterest?: string;
    fiduciaryHasReviewedTheDocketOfCase?: boolean;
    hasReviewAllClaimByTrustee?: boolean;
    anyBeneficiaryNameWhoseUnkonwAddress?: boolean;
    anyReimbursementForCost?: boolean;
    remainingBalanceInFiduciaryHand?: string;
    isRemainingBalanceInFiduciaryHandAuto?: boolean;
    hasBeginingBalance?: boolean;
    accountPreviouslyFilleds: AccountPreviouslyFilled[];
    fiduciaryAccountPeriods: FiduciaryAccountPeriod;
    noticeOfHearingOnAccountData: NoticeOfHearingOnAccountData;
    attorneyFees: AttorneyFees[];
    fiduciaryFees: FiduciaryFees[];
    reimbursementForCosts: ReimbursementForCost[];
    beneficiaryNameWhoseUnkonwAddress: string[];
    beginingBalance?: string;
    isAccountProviouslyFilled?: boolean;
    haveCertificateOfTerminationAttorneyFee?: boolean;
    waivedByCounselOfRecordForAttorney?: boolean;
    paidToCounselOfRecordForAttorney?: boolean;
    paidToCounselOfRecordAmountForAttorney?: string;
    haveCertificateOfTerminationFiduciaryFee?: boolean;
    waivedByCounselOfRecordForFiduciary?: boolean;
    paidToCounselOfRecordForFiduciary?: boolean;
    paidToCounselOfRecordAmountForFiduciary?: string;
    legateesDeviseesHeirs?: string[];
}

export class FiduciaryAccountPeriod {
    constructor() {
        this.accountServedFrom = "";
        this.accountServedTo = "";
        this.accountTypes = null;
    }
    accountTypes: string | null;
    accountServedFrom: string | null;
    accountServedTo: string | null;
}

export class NoticeOfHearingOnAccountData {
    constructor() {
        this.noticeOfHearingOnAccountList = [];
        this.noticeOfHearingOnDate = "";
        this.noticeOfHearingOnTime = ""
    }
    noticeOfHearingOnAccountList: string[];
    noticeOfHearingOnDate?: string
    noticeOfHearingOnTime?: string


}
export class ReimbursementForCost {
    constructor() {
        this.fromDate = "";
        this.toDate = "";
        this.amount = "";
    }
    fromDate: string;
    toDate: string;
    amount: string;
}

export class AccountPreviouslyFilled {
    constructor() {
        this.attorneyFee = "";
        this.fiduciaryFee = "";
        this.filledDate = "";
        this.filledTo = "";
        this.filledFrom = "";
    }
    attorneyFee: string;
    fiduciaryFee: string;
    filledDate: string;
    filledTo: string;
    filledFrom: string;
}


export class NewlyDiscoveredIncome {

    constructor() {
        this.haveAnyAdditionalIncome = false;
        this.haveAnyMoreProperty = false;
        this.haveAnyMoreExpenses = false;
        this.additionalIncomes = [];
        this.moreExpenses = [];
        this.moreProperty = [];
    }
    haveAnyAdditionalIncome: boolean;
    haveAnyMoreExpenses: boolean;
    haveAnyMoreProperty: boolean;
    additionalIncomes: Income[];
    moreExpenses: Income[];
    moreProperty: Income[];
}

export class Income {
    constructor() {
        this.docs = [];
        this.date = '';
        this.amount = '';
        this.sourceOfIncome = '';
    }
    docs: IAttachment[];
    date?: string;
    amount?: string;
    sourceOfIncome?: string;
}
export class AttorneyFees {
    constructor() {
        this.name = "";
        this.fromDate = "";
        this.toDate = "";
        this.amount = "";
    }
    name: string;
    fromDate: string;
    toDate: string;
    amount: string;
}

export class FiduciaryFees {
    constructor() {
        this.name = "";
        this.fromDate = "";
        this.toDate = "";
        this.amount = "";
    }
    name: string;
    fromDate: string;
    toDate: string;
    amount: string;
}

export class Disbursement {
    constructor() {
        this.isOhioAndFederalTax = false;
        this.isFiduciaryFees = false;
        this.isAttorneyFees = false;
        this.isAdministrationCostAndExpenses = false;
        this.isDeptsAndClaimsAgainstEstate = false;
        this.isPersonalPropertyDisctributed = false;
        this.isRealPropertyTransferred = false;
        this.isOtherDistributedToBeneficiaries = false;
        this.isOtherDisbursement = false;

        this.attorneyFees = [];
        this.fiduciaryFees = [];
        this.costsAndExpenses = [];
        this.debtsAndClaims = [];
        this.ohioFederalEstateTaxes = [];
        this.personalPropertyDistributes = [];
        this.realPropertyTransferreds = [];
        this.otherDisbursements = [];
        this.otherDistributionToBeneficiaries = [];
    }
    isOhioAndFederalTax?: boolean;
    isFiduciaryFees?: boolean;
    isAttorneyFees?: boolean;
    isAdministrationCostAndExpenses: boolean;
    isDeptsAndClaimsAgainstEstate: boolean;
    isPersonalPropertyDisctributed: boolean;
    isRealPropertyTransferred: boolean;
    isOtherDistributedToBeneficiaries: boolean;
    isOtherDisbursement: boolean;

    attorneyFees: AttorneyFees[];
    fiduciaryFees: FiduciaryFees[];
    costsAndExpenses: CostsAndExpenses[];
    debtsAndClaims: DebtsAndClaims[];
    ohioFederalEstateTaxes: OhioFederalEstateTax[];
    personalPropertyDistributes: PersonalPropertyDistributed[];
    realPropertyTransferreds: RealPropertyTransferred[];
    otherDisbursements: OtherDisbursement[];
    otherDistributionToBeneficiaries: DistributionToBeneficiary[]
}

export class CostsAndExpenses {
    constructor() {
        this.amount = "";
        this.date = "";
        this.description = "";
        this.docs = [];
    }
    amount: string;
    date: string;
    description: string
    docs: IAttachment[];
}

export class DebtsAndClaims {
    constructor() {
        this.amount = "";
        this.date = "";
        this.docs = [];
    }
    amount: string;
    date: string;
    docs: IAttachment[];
}

export class OhioFederalEstateTax {
    constructor() {
        this.amount = "";
        this.date = "";
        this.description = "";
        this.docs = [];
    }
    amount: string;
    date: string;
    description: string
    docs: IAttachment[];
}

export class PersonalPropertyDistributed {
    constructor() {
        this.amount = "";
        this.date = "";
        this.properties = [];
        this.beneficiaries = [];
        this.docs = [];
    }
    amount: string;
    date: string;
    properties: string[];
    beneficiaries: string[];
    docs: IAttachment[];
}

export class RealPropertyTransferred {
    constructor() {
        this.amount = "";
        this.date = "";
        this.properties = [];
        this.beneficiaries = [];
        this.docs = [];
    }
    amount: string;
    date: string;
    properties: string[];
    beneficiaries: string[];
    docs: IAttachment[];
}

export class OtherDisbursement {
    constructor() {
        this.amount = "";
        this.date = "";
        this.recipientName = "";
        this.docs = [];
    }
    amount: string;
    date: string;
    recipientName: string
    docs: IAttachment[];
}

export class DistributionToBeneficiary {
    constructor() {
        this.amount = "";
        this.date = "";
        this.beneficiaries = [];
        this.docs = [];
    }
    beneficiaries: string[];
    amount: string;
    date: string;
    docs: IAttachment[];
}

export class ReceiptData {
    constructor() {
        this.isIncome = false;
        this.isNotSoldPersonalProperty = false;
        this.isNotSoldRealProperty = false;
        this.isOtherReceipt = false;
        this.isSoldPersonalProperty = false;
        this.isSoldRealProperty = false;
        this.soldPersonalProperties = [];
        this.notSoldPersonalProperties = [];
        this.soldRealProperties = [];
        this.notSoldRealProperties = [];
        this.incomeList = [];
        this.receiptData = [];
    }
    receiptData: OtherReceiptData[];
    notSoldPersonalProperties: NotSoldPersonalProperty[];
    soldPersonalProperties: SoldPersonalProperty[];
    soldRealProperties: SoldRealProperty[];
    notSoldRealProperties: NotSoldRealProperty[];
    incomeList: IncomeData[];
    isSoldPersonalProperty?: boolean | null;
    isNotSoldPersonalProperty?: boolean | null;
    isSoldRealProperty?: boolean | null;
    isNotSoldRealProperty?: boolean | null;
    isIncome: boolean | null;
    isOtherReceipt?: boolean | null;
}

export class OtherReceiptData {
    constructor() {
        this.docs = [];
    }
    receiptName?: string;
    receiptAmount?: string;
    receiptDate?: string;
    docs?: IAttachment[];
}

export class NotSoldPersonalProperty {
    constructor() {
        this.propertyDocs = [];
        this.isNewAdded = false;
    }
    property?: string;
    amount?: string;
    soldDate?: string;
    description?: string;
    propertyDocs: IAttachment[];
    isNewAdded: boolean;
}

export class SoldPersonalProperty {
    constructor() {
        this.propertyDocs = [];
        this.isNewAdded = false;
    }
    property?: string;
    amount?: string;
    soldDate?: string;
    description?: string;
    isNewAdded?: boolean;
    propertyDocs: IAttachment[];
}

export class SoldRealProperty {
    constructor() {
        this.propertyDocs = [];
        this.isNewAdded = false;
    }
    property?: string;
    amount?: string;
    soldDate?: string;
    description?: string;
    propertyDocs: IAttachment[];
    isNewAdded: boolean;
}
export class NotSoldRealProperty {
    constructor() {
        this.propertyDocs = [];
        this.isNewAdded = false;
    }
    property?: string;
    amount?: string;
    soldDate?: string;
    description?: string;
    propertyDocs: IAttachment[];
    isNewAdded: boolean;
}

export class IncomeData {
    constructor() {
        this.docs = [];
    }
    incomeSource?: string;
    incomeAmount?: string;
    incomeDate?: string;
    docs?: IAttachment[];
}


export class TenantUpsertInput {
    constructor() {

        this.clientId = "";
        this.extension = "";
        this.isPaid = false;
        this.isActive = false;
        this.tenantId = "";
        this.tenantName = "";
        this.validTillDate = "";
        this.authority = "";
        this.redirectURL = "";
        this.phoneNumber = "";
        this.fullName = "";
    }
    fullName: string;
    phoneNumber: string;
    redirectURL: string
    clientId: string;
    extension: string;
    isActive: boolean;
    isPaid: boolean;
    tenantId: string;
    tenantName: string;
    validTillDate: string;
    authority: string;
}

