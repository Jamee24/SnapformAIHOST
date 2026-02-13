import { Component, OnInit } from '@angular/core';
import { SidebarService } from '../services/sidebar.service';
import { ExhibitModel, Receipt, ReceiptListModel } from '../interfaces/matter';
import { DatePipe } from '@angular/common';
import { ApiService } from '../../../../../src/services/apiService.service';
import { EXHIBIT_DATA } from '../GraphQL/queries';
import { matterDetails } from '../../../../models/matterModel';
import { FormsModule } from '@angular/forms';

@Component({
    selector: 'app-exhibit',
    templateUrl: './exhibit.component.html',
    styleUrls: ['./exhibit.component.scss'],
    providers: [DatePipe, FormsModule]
})

export class ExhibitComponent implements OnInit {

    judgeName: string;
    countyName: string;
    courtName: string;
    matterName: string;
    caseNo: string;
    exhibitModel: ExhibitModel;

    receiptList2: Receipt[];
    receiptList2ForPersonalPrpoerty: Receipt[];
    firstPage: ReceiptListModel[];
    nextLineForPersonalPropertySold: boolean;
    nextLineForRentPropertySold: boolean;
    nextLineForRentPropertyNotSold: boolean;
    nextLineForTotalIncome: boolean;
    nextLineForOtherReceipt: boolean;

    totalReceipt: any;
    totalDisbursement: any;
    totalDisbursementWithoutLastTwo: any;

    totalReceiptForPersonalProperty: any;
    totalReceiptForRealProperty: any;
    totalReceiptForRealPropertyNotSold: any;
    totalIncome: any;
    otherReceipt: any;
    totalReceiptValue: any;
    totalFunneral: any;
    totalReceiptForRealPropertyAmount: any;
    otherDistributionToBeneficiaryAmount: any;
    otherDistribursementsAmount: any;
    matterDetails!: matterDetails;
    totalPersonalPropertyNotSold: string;
    totalPersonalPropertySold: any;

    totalRealPropertyNotSold: string;
    totalRealPropertySold: string;
    totalOtherReceipt: string;
    totalFiduciaryFees: string;
    totalAttorneyFees: string;
    totalAdministatorFees: string;
    totalDebtClaimsAgainstEstate: string;
    totalOhioFederalEstateTaxes: string;
    totalPersonalPropertyDistributedInKind: string;
    totalRealPropertyTransferred: string;

    totalRemainingBalance: any;
    totalRemainingBalanceNo: any;
    totalNewlyDiscoveredIncome: string;
    totalShare: number;
    valuePerUnDividedShare: any;
    totalOtherDistributionToBeneficiary: string;
    totalOtherDistribution: string;
    totalRemainingBalanceForBottom: string;
    constructor(private _sideBaseService: SidebarService, private _apiService: ApiService,) {
        this.caseNo = "";
        this.judgeName = "";
        this.countyName = "";
        this.courtName = "";
        this.matterName = "";

        this.exhibitModel = new ExhibitModel();
        this.receiptList2 = [];
        this.receiptList2ForPersonalPrpoerty = [];
        this.firstPage = [];
        this.nextLineForPersonalPropertySold = false;
        this.nextLineForRentPropertySold = false;
        this.nextLineForRentPropertyNotSold = false;
        this.nextLineForTotalIncome = false;
        this.nextLineForOtherReceipt = false;

        this.totalReceipt = 0;
        this.totalReceiptForPersonalProperty = 0;
        this.totalReceiptForRealProperty = 0;
        this.totalReceiptForRealPropertyNotSold = 0;
        this.totalIncome = 0;
        this.otherReceipt = 0;
        this.totalReceiptValue = 0;
        this.totalFunneral = 0;
        this.totalReceiptForRealPropertyAmount = 0;
        this.otherDistributionToBeneficiaryAmount = 0;
        this.otherDistribursementsAmount = 0;
        this.totalPersonalPropertyNotSold = "";
        this.totalRealPropertyNotSold = "";
        this.totalRealPropertySold = "";
        this.totalNewlyDiscoveredIncome = "";
        this.totalOtherReceipt = "";
        this.totalFiduciaryFees = "";
        this.totalAttorneyFees = "";
        this.totalAdministatorFees = "";
        this.totalDebtClaimsAgainstEstate = "";
        this.totalOhioFederalEstateTaxes = "";
        this.totalPersonalPropertyDistributedInKind = "";
        this.totalRealPropertyTransferred = "";
        this.totalShare = 1;
        this.totalOtherDistributionToBeneficiary = "";
        this.totalOtherDistribution = "";
        this.totalRemainingBalance = "";
        this.totalRemainingBalanceForBottom = "";
    }

    ngOnInit(): void {

        this.matterDetails = this._sideBaseService.MatterModel;

        this.getExhibitValue();

        if (this.exhibitModel.receiptModel.personalPropertyNotSold.length == 40) {
            this.nextLineForPersonalPropertySold = true;
        } else {
            this.nextLineForPersonalPropertySold = false;
        }
        if (this.exhibitModel.receiptModel.realPropertyNotSold.length == 40) {
            this.nextLineForRentPropertyNotSold = true;
        } else {
            this.nextLineForRentPropertyNotSold = false;
        }
        if (this.exhibitModel.receiptModel.proceedFromSaleRealProperty.length == 40) {
            this.nextLineForTotalIncome = true;
        } else {
            this.nextLineForTotalIncome = false;
        }
        if (this.exhibitModel.receiptModel.otherReceipts.length == 40) {
            this.nextLineForOtherReceipt = true;
        } else {
            this.nextLineForOtherReceipt = false;
        }

        if (this.exhibitModel.receiptModel.proceedFromSalePersonalProperty.length === 0) {
            if (this.totalReceiptForPersonalProperty != undefined) {
                this.exhibitModel.receiptModel.proceedFromSalePersonalProperty.push(new Receipt());
            }
        }

        if (this.exhibitModel.receiptModel.personalPropertyNotSold.length === 0) {
            if (this.totalPersonalPropertyNotSold != undefined) {
                this.exhibitModel.receiptModel.personalPropertyNotSold.push(new Receipt());
            }
        }

        if (this.exhibitModel.receiptModel.otherReceipts.length === 0) {
            this.exhibitModel.receiptModel.otherReceipts.push({
                amount: "0",

            });
        }


        if (this.exhibitModel.receiptModel.newlyDiscoveredIncome.length === 0) {
            this.exhibitModel.receiptModel.newlyDiscoveredIncome.push({
                amount: "0",

            });

            if (this.exhibitModel.receiptModel.proceedFromSaleRealProperty.length === 0) {
                this.exhibitModel.receiptModel.proceedFromSaleRealProperty.push({
                    amount: "0",

                });


                if (this.exhibitModel.receiptModel.realPropertyNotSold.length === 0) {
                    this.exhibitModel.receiptModel.realPropertyNotSold.push({
                        amount: "0",

                    });


                    // realPropertyNotSold

                }


            }


        }


        this.calculateTotalOfAll();


        this.settingValueInModels();



        this.totalReceiptValue = Number(this.totalReceipt) + Number(this.totalReceiptForPersonalProperty) + Number(this.totalReceiptForRealProperty) + Number(this.totalReceiptForRealPropertyNotSold) + Number(this.totalIncome) + Number(this.otherReceipt);
        this.totalReceiptValue = this.totalReceiptValue.toFixed(2);

        this.caseNo = this._sideBaseService.MatterModel.caseNumber?.toUpperCase();
        this.matterName = this._sideBaseService.MatterModel.matterName?.toUpperCase();
        this.judgeName = this._sideBaseService.MatterModel.judgeName?.toUpperCase();
        this.countyName = this._sideBaseService.MatterModel.matterCounty?.toUpperCase();
        this.courtName = this._sideBaseService.MatterModel.courtName?.toUpperCase();

    }

    settingValueInModels() {
        if (this.exhibitModel.receiptModel.personalPropertyNotSold.length + this.exhibitModel.receiptModel.proceedFromSalePersonalProperty.length == 34) {

        }
    }



    async getExhibitValue() {

        const response = await fetch(this._apiService.ConfigurationModel.apiGateWayUrl, {
            method: 'POST',
            headers: {
                'content-type': 'application/json', tenantId: this._apiService.ConfigurationModel.tenantId, Authorization: "Bearer " + this._apiService.ConfigurationModel.token
            },
            body: JSON.stringify({
                query: EXHIBIT_DATA,
                variables: {
                    id: this._sideBaseService.MatterModel.iid,
                },
            })
        })
        const responseBody = await response.json();
        if (responseBody.data != undefined && responseBody.data.exhibitAForMatterAccount != undefined) {
            this.exhibitModel = responseBody.data.exhibitAForMatterAccount;


            if (this.exhibitModel.accountTypeData.type != null) {
                this.exhibitModel.accountTypeData.type = this.exhibitModel.accountTypeData.type.replace("account", "");
            }
            if (this.exhibitModel.beginingAmount == null) {
                this.exhibitModel.beginingAmount = "";
            }
            this.calculateTotalOfAll();
            this.convertingValueToDecimal();
        }

        this._apiService.setLoading(true)
        setTimeout(() => {
            this._apiService.setLoading(false)
        }, 2000)

        return responseBody.data;
    }

    validateNoRoundOffForEDuplicate(e: any, value: any) {
        let unFormattedValue = value.replace(/,/g, ''); // Remove existing commas
        // Check if the input contains a decimal point
        if (!unFormattedValue.includes('.')) {
            // If not, append '.00' to ensure two decimal places are always displayed
            unFormattedValue += '.00';
        }
        // Convert the value to a number and round it to two decimal places
        const numberValue = parseFloat(unFormattedValue);
        // Format the number with commas
        let formattedValue = numberValue.toLocaleString('en-US', {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        });
        // Assign the formatted value to the input field

        if (formattedValue == "0.00") {
            formattedValue = "";
            e.target.value = "";
        }
        else {
            e.target.value = formattedValue;
        }

        this.calculateTotalOfAll();
    }





    validateNoRoundOffForE(e: any) {

        if (e.target.value === '') {
            console.log("");
        }
        else {
            let unFormattedValue = e.target.value.replace(/,/g, ''); // Remove existing commas
            // Check if the input contains a decimal point
            if (!unFormattedValue.includes('.')) {
                // If not, append '.00' to ensure two decimal places are always displayed
                unFormattedValue += '.00';
            }
            // Convert the value to a number and round it to two decimal places
            const numberValue = parseFloat(unFormattedValue);
            // Format the number with commas
            const formattedValue = numberValue.toLocaleString('en-US', {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2
            });
            // Assign the formatted value to the input field

            e.target.value = formattedValue;


            this.calculateTotalOfAll();
        }
    }

    validateNoRoundOffForEForShare(e: any) {

        if (e.target.value === '') {
            console.log("");
        }
        else {
            let unFormattedValue = e.target.value.replace(/,/g, ''); // Remove existing commas
            // Check if the input contains a decimal point
            if (!unFormattedValue.includes('.')) {
                // If not, append '.00' to ensure two decimal places are always displayed
                unFormattedValue += '.00';
            }
            // Convert the value to a number and round it to two decimal places
            const numberValue = parseFloat(unFormattedValue);
            // Format the number with commas
            const formattedValue = numberValue.toLocaleString('en-US', {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2
            });
            // Assign the formatted value to the input field
            e.target.value = formattedValue;
        }
    }


    pdfPage() { }

    ConvertToInt(val: any) {
        return parseInt(val);
    }


    validateNoRoundOff(e: string): string {

        if (e === '') {
            console.log("");
            return "";
        }
        else {
            let unFormattedValue = e.toString().replace(/,/g, ''); // Remove existing commas
            // Check if the input contains a decimal point
            if (!unFormattedValue.includes('.')) {
                // If not, append '.00' to ensure two decimal places are always displayed
                unFormattedValue += '.00';
            }
            // Convert the value to a number and round it to two decimal places
            const numberValue = parseFloat(unFormattedValue);
            // Format the number with commas
            const formattedValue = numberValue.toLocaleString('en-US', {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2
            });
            // Assign the formatted value to the input field
            e = formattedValue;
            return e;
        }
    }



    validateNoRoundOffForShare(e: string): string {

        if (e === '') {
            console.log("");
            return "";
        }
        else {
            let unFormattedValue = e.toString().replace(/,/g, ''); // Remove existing commas
            // Check if the input contains a decimal point
            if (!unFormattedValue.includes('.')) {
                // If not, append '.00' to ensure two decimal places are always displayed
                unFormattedValue += '.00';
            }
            // Convert the value to a number and round it to two decimal places
            const numberValue = parseFloat(unFormattedValue);
            // Format the number with commas
            const formattedValue = numberValue.toLocaleString('en-US', {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2
            });
            // Assign the formatted value to the input field
            return e;
        }
    }

    validateNo(e: any): boolean {
        const charCode = e.which ? e.which : e.keyCode;

        if (charCode == 46) {
            const spilltedValue = e.target.value.split('.');
            if (spilltedValue.length > 1) {
                return false;
            }
        }
        if (charCode > 31 && (charCode < 48 || charCode > 57) && charCode != 46) {
            return false
        }

        return true
    }


    calculateTotalOfAll() {
        let totalReceiptNo = 0;
        let totalDisbursementNo = 0;
        let totalRemainingBalanceForBottomLocal = 0;
        this.totalReceipt = 0;
        this.totalDisbursementWithoutLastTwo = 0;
        this.totalDisbursement = 0;
        this.totalRemainingBalance = 0;
        this.totalRemainingBalanceForBottom = "";
        if (this.exhibitModel.receiptModel.personalPropertyNotSold.length > 0) {
            if (this.totalPersonalPropertyNotSold != undefined) {
                let totalPersonalPropertyNotSoldNumber = 0;
                this.totalPersonalPropertyNotSold = "0";
                this.exhibitModel.receiptModel.personalPropertyNotSold.forEach(a => (a.amount != undefined) ? totalPersonalPropertyNotSoldNumber = totalPersonalPropertyNotSoldNumber + Number(a.amount.replace(/,/g, '')) : a.amount);
                this.totalPersonalPropertyNotSold = Number(totalPersonalPropertyNotSoldNumber).toFixed(2);
                this.totalReceipt += Number(this.totalPersonalPropertyNotSold);
                this.totalPersonalPropertyNotSold = this.validateNoRoundOff(this.totalPersonalPropertyNotSold);
                if (this.totalPersonalPropertyNotSold == "0.00") {
                    this.totalPersonalPropertyNotSold = "";
                }

            }
        }
        else {
            this.exhibitModel.receiptModel.personalPropertyNotSold.push(new Receipt());
        }

        if (this.exhibitModel.receiptModel.proceedFromSalePersonalProperty.length > 0) {
            if (this.totalReceiptForPersonalProperty != undefined) {
                let totalPersonalPropertySoldNumber = 0;
                this.exhibitModel.receiptModel.proceedFromSalePersonalProperty.forEach(a => (a.amount != undefined) ? totalPersonalPropertySoldNumber = totalPersonalPropertySoldNumber + Number(a.amount.replace(/,/g, '')) : a.amount);
                this.totalReceiptForPersonalProperty = totalPersonalPropertySoldNumber.toFixed(2);
                this.totalReceipt += Number(this.totalReceiptForPersonalProperty);
                this.totalReceiptForPersonalProperty = this.validateNoRoundOff(this.totalReceiptForPersonalProperty);
                if (this.totalReceiptForPersonalProperty == "0.00") {
                    this.totalReceiptForPersonalProperty = "";
                }
            }
        }

        else {
            this.exhibitModel.receiptModel.proceedFromSalePersonalProperty.push(new Receipt());
        }

        if (this.exhibitModel.receiptModel.proceedFromSaleRealProperty.length > 0) {
            if (this.totalReceiptForRealProperty != undefined) {
                let totalRealPropertySoldNumber = 0;
                this.exhibitModel.receiptModel.proceedFromSaleRealProperty.forEach(a => (a.amount != undefined) ? totalRealPropertySoldNumber = totalRealPropertySoldNumber + Number(a.amount.replace(/,/g, '')) : a.amount);
                this.totalRealPropertySold = totalRealPropertySoldNumber.toFixed(2);
                this.totalReceipt += Number(this.totalRealPropertySold);
                this.totalRealPropertySold = this.validateNoRoundOff(this.totalRealPropertySold);
                if (this.totalRealPropertySold == "0.00") {
                    this.totalRealPropertySold = "";
                }
            }
        }
        else {
            this.exhibitModel.receiptModel.proceedFromSaleRealProperty.push(new Receipt());
        }

        if (this.exhibitModel.receiptModel.realPropertyNotSold.length > 0) {
            if (this.totalReceiptForRealPropertyNotSold != undefined) {
                let totalRealPropertyNotSoldNumber = 0;
                this.exhibitModel.receiptModel.realPropertyNotSold.forEach(a => (a.amount != undefined) ? totalRealPropertyNotSoldNumber = totalRealPropertyNotSoldNumber + Number(a.amount.replace(/,/g, '')) : a.amount);
                this.totalRealPropertyNotSold = totalRealPropertyNotSoldNumber.toFixed(2);
                this.totalReceipt += Number(this.totalRealPropertyNotSold);
                this.totalRealPropertyNotSold = this.validateNoRoundOff(this.totalRealPropertyNotSold);
                if (this.totalRealPropertyNotSold == "0.00") {
                    this.totalRealPropertyNotSold = "";
                }
            }
        }
        else {
            this.exhibitModel.receiptModel.realPropertyNotSold.push(new Receipt());
        }

        if (this.exhibitModel.receiptModel.newlyDiscoveredIncome.length > 0) {
            if (this.totalReceiptForRealPropertyNotSold != undefined) {
                let totalRealPropertyNotSoldNumber = 0;
                this.exhibitModel.receiptModel.newlyDiscoveredIncome.forEach(a => (a.amount != undefined) ? totalRealPropertyNotSoldNumber = totalRealPropertyNotSoldNumber + Number(a.amount.replace(/,/g, '')) : a.amount);
                this.totalNewlyDiscoveredIncome = totalRealPropertyNotSoldNumber.toFixed(2);
                this.totalReceipt += Number(this.totalNewlyDiscoveredIncome);
                this.totalNewlyDiscoveredIncome = this.validateNoRoundOff(this.totalNewlyDiscoveredIncome);
                if (this.totalNewlyDiscoveredIncome == "0.00") {
                    this.totalNewlyDiscoveredIncome = "";
                }
            }
        }
        else {
            this.exhibitModel.receiptModel.newlyDiscoveredIncome.push(new Receipt());
        }

        if (this.exhibitModel.receiptModel.otherReceipts.length > 0) {
            if (this.otherReceipt != undefined) {
                let totalRealPropertyNotSoldNumber = 0;
                this.exhibitModel.receiptModel.otherReceipts.forEach(a => (a.amount != undefined) ? totalRealPropertyNotSoldNumber = totalRealPropertyNotSoldNumber + Number(a.amount.replace(/,/g, '')) : a.amount);
                this.totalOtherReceipt = totalRealPropertyNotSoldNumber.toFixed(2);
                this.totalReceipt += Number(this.totalOtherReceipt);
                this.totalOtherReceipt = this.validateNoRoundOff(this.totalOtherReceipt);
                if (this.totalOtherReceipt == "0.00") {
                    this.totalOtherReceipt = "";
                }
            }
        }
        else {
            this.exhibitModel.receiptModel.otherReceipts.push(new Receipt());
        }

        totalReceiptNo = this.totalReceipt;
        this.totalReceipt = this.validateNoRoundOff(this.totalReceipt);


        ///////////////////////*Receipts Ends*//////////////////////////////////////////////


        if (this.exhibitModel.receiptModel.fiduciaryFees.length > 0) {
            if (this.otherDistribursementsAmount != undefined) {
                let totalRealPropertyNotSoldNumber = 0;
                this.exhibitModel.receiptModel.fiduciaryFees.forEach(a => (a.amount != undefined) ? totalRealPropertyNotSoldNumber = totalRealPropertyNotSoldNumber + Number(a.amount.replace(/,/g, '')) : a.amount);
                this.totalFiduciaryFees = totalRealPropertyNotSoldNumber.toFixed(2);
                this.totalDisbursement += Number(this.totalFiduciaryFees);
                this.totalDisbursementWithoutLastTwo += Number(this.totalFiduciaryFees);
                this.totalFiduciaryFees = this.validateNoRoundOff(this.totalFiduciaryFees);
                if (this.totalFiduciaryFees == "0.00") {
                    this.totalFiduciaryFees = "";
                }
                if (this.totalDisbursementWithoutLastTwo == "0.00") {
                    this.totalDisbursementWithoutLastTwo = "";
                }
                if (this.totalDisbursement == "0.00") {
                    this.totalDisbursement = "";
                }
            }

        }
        else {
            this.totalFiduciaryFees = "";
        }

        if (this.exhibitModel.receiptModel.attorneyFees.length > 0) {
            if (this.otherDistribursementsAmount != undefined) {
                let totalRealPropertyNotSoldNumber = 0;
                this.exhibitModel.receiptModel.attorneyFees.forEach(a => (a.amount != undefined) ? totalRealPropertyNotSoldNumber = totalRealPropertyNotSoldNumber + Number(a.amount.replace(/,/g, '')) : a.amount);
                this.totalAttorneyFees = totalRealPropertyNotSoldNumber.toFixed(2);
                this.totalDisbursement += Number(this.totalAttorneyFees);
                this.totalDisbursementWithoutLastTwo += Number(this.totalAttorneyFees);
                this.totalAttorneyFees = this.validateNoRoundOff(this.totalAttorneyFees);
                if (this.totalAttorneyFees == "0.00") {
                    this.totalAttorneyFees = "";
                }
            }
        }
        else {
            this.totalAttorneyFees = "";
        }

        if (this.exhibitModel.receiptModel.administativeExpenses.length > 0) {
            if (this.otherDistribursementsAmount != undefined) {
                let totalRealPropertyNotSoldNumber = 0;
                this.exhibitModel.receiptModel.administativeExpenses.forEach(a => (a.amount != undefined) ? totalRealPropertyNotSoldNumber = totalRealPropertyNotSoldNumber + Number(a.amount.replace(/,/g, '')) : a.amount);
                this.totalAdministatorFees = totalRealPropertyNotSoldNumber.toFixed(2);
                this.totalDisbursement += Number(this.totalAdministatorFees);
                this.totalDisbursementWithoutLastTwo += Number(this.totalAdministatorFees);
                this.totalAdministatorFees = this.validateNoRoundOff(this.totalAdministatorFees);
                if (this.totalAdministatorFees == "0.00") {
                    this.totalAdministatorFees = "";
                }
            }
        }
        else {
            this.totalAdministatorFees = "";
        }

        if (this.exhibitModel.receiptModel.debtClaimsAgainstEstate.length > 0) {
            if (this.otherDistribursementsAmount != undefined) {
                let totalRealPropertyNotSoldNumber = 0;
                this.exhibitModel.receiptModel.debtClaimsAgainstEstate.forEach(a => (a.amount != undefined) ? totalRealPropertyNotSoldNumber = totalRealPropertyNotSoldNumber + Number(a.amount.replace(/,/g, '')) : a.amount);
                this.totalDebtClaimsAgainstEstate = totalRealPropertyNotSoldNumber.toFixed(2);
                this.totalDisbursement += Number(this.totalDebtClaimsAgainstEstate);
                this.totalDisbursementWithoutLastTwo += Number(this.totalDebtClaimsAgainstEstate);
                this.totalDebtClaimsAgainstEstate = this.validateNoRoundOff(this.totalDebtClaimsAgainstEstate);
                if (this.totalDebtClaimsAgainstEstate == "0.00") {
                    this.totalDebtClaimsAgainstEstate = "";
                }
            }
        }
        else {
            this.totalDebtClaimsAgainstEstate = "";
        }

        if (this.exhibitModel.receiptModel.ohioFederalEstateTaxes.length > 0) {
            if (this.otherDistribursementsAmount != undefined) {
                let totalRealPropertyNotSoldNumber = 0;
                this.exhibitModel.receiptModel.ohioFederalEstateTaxes.forEach(a => (a.amount != undefined) ? totalRealPropertyNotSoldNumber = totalRealPropertyNotSoldNumber + Number(a.amount.replace(/,/g, '')) : a.amount);
                this.totalOhioFederalEstateTaxes = totalRealPropertyNotSoldNumber.toFixed(2);
                this.totalDisbursement += Number(this.totalOhioFederalEstateTaxes);
                this.totalDisbursementWithoutLastTwo += Number(this.totalOhioFederalEstateTaxes);
                this.totalOhioFederalEstateTaxes = this.validateNoRoundOff(this.totalOhioFederalEstateTaxes);
                if (this.totalOhioFederalEstateTaxes == "0.00") {
                    this.totalOhioFederalEstateTaxes = "";
                }
            }
        }
        else {
            this.totalOhioFederalEstateTaxes = "";
        }

        if (this.exhibitModel.receiptModel.personalPropertyDistributedInKind.length > 0) {
            if (this.otherDistribursementsAmount != undefined) {
                let totalRealPropertyNotSoldNumber = 0;
                this.exhibitModel.receiptModel.personalPropertyDistributedInKind.forEach(a => (a.amount != undefined) ? totalRealPropertyNotSoldNumber = totalRealPropertyNotSoldNumber + Number(a.amount.replace(/,/g, '')) : a.amount);
                this.totalPersonalPropertyDistributedInKind = totalRealPropertyNotSoldNumber.toFixed(2);
                this.totalDisbursement += Number(this.totalPersonalPropertyDistributedInKind);
                this.totalDisbursementWithoutLastTwo += Number(this.totalPersonalPropertyDistributedInKind);
                this.totalPersonalPropertyDistributedInKind = this.validateNoRoundOff(this.totalPersonalPropertyDistributedInKind);
                if (this.totalPersonalPropertyDistributedInKind == "0.00") {
                    this.totalPersonalPropertyDistributedInKind = "";
                }
            }
        }
        else {
            this.totalPersonalPropertyDistributedInKind = "";
        }


        if (this.exhibitModel.receiptModel.realPropertyTransferred.length > 0) {
            if (this.otherDistribursementsAmount != undefined) {
                let totalRealPropertyNotSoldNumber = 0;
                this.exhibitModel.receiptModel.realPropertyTransferred.forEach(a => (a.amount != undefined) ? totalRealPropertyNotSoldNumber = totalRealPropertyNotSoldNumber + Number(a.amount.replace(/,/g, '')) : a.amount);
                this.totalRealPropertyTransferred = totalRealPropertyNotSoldNumber.toFixed(2);
                this.totalDisbursement += Number(this.totalRealPropertyTransferred);
                this.totalDisbursementWithoutLastTwo += Number(this.totalRealPropertyTransferred);
                this.totalRealPropertyTransferred = this.validateNoRoundOff(this.totalRealPropertyTransferred);
                if (this.totalRealPropertyTransferred == "0.00") {
                    this.totalRealPropertyTransferred = "";
                }
            }
        }
        else {
            this.totalRealPropertyTransferred = "";
        }


        if (this.exhibitModel.receiptModel.otherDistributionToBeneficiary.length > 0) {
            if (this.otherDistribursementsAmount != undefined) {
                let totalRealPropertyNotSoldNumber = 0;
                this.exhibitModel.receiptModel.otherDistributionToBeneficiary.forEach(a => (a.amount != undefined) ? totalRealPropertyNotSoldNumber = totalRealPropertyNotSoldNumber + Number(a.amount.replace(/,/g, '')) : a.amount);
                this.totalOtherDistributionToBeneficiary = totalRealPropertyNotSoldNumber.toFixed(2);
                this.totalDisbursement += Number(this.totalOtherDistributionToBeneficiary);
                this.totalOtherDistributionToBeneficiary = this.validateNoRoundOff(this.totalOtherDistributionToBeneficiary);
                if (this.totalOtherDistributionToBeneficiary == "0.00") {
                    this.totalOtherDistributionToBeneficiary = "";
                }
            }
        }
        else {
            this.totalOtherDistributionToBeneficiary = "";
        }



        if (this.exhibitModel.receiptModel.otherDistribursements.length > 0) {
            if (this.otherDistribursementsAmount != undefined) {
                let totalRealPropertyNotSoldNumber = 0;
                this.exhibitModel.receiptModel.otherDistribursements.forEach(a => (a.amount != undefined) ? totalRealPropertyNotSoldNumber = totalRealPropertyNotSoldNumber + Number(a.amount.replace(/,/g, '')) : a.amount);
                this.totalOtherDistribution = totalRealPropertyNotSoldNumber.toFixed(2);
                this.totalDisbursement += Number(this.totalOtherDistribution);
                this.totalOtherDistribution = this.validateNoRoundOff(this.totalOtherDistribution);

                if (this.totalOtherDistribution == "0.00") {
                    this.totalOtherDistribution = "";
                }
            }
        }
        else {
            this.totalOtherDistribution = "";
        }

        totalDisbursementNo = this.totalDisbursementWithoutLastTwo;
        this.totalRemainingBalance = totalReceiptNo - totalDisbursementNo;
        //if (this.totalRemainingBalance < 0) {
        //    this.totalRemainingBalance = 0;
        //}
        this.totalRemainingBalanceNo = this.totalRemainingBalance;



        if (this.totalRemainingBalance > 0) {
            this.totalRemainingBalance = this.validateNoRoundOffForShare(this.totalRemainingBalance);
        }
        this.calculateValueForShare();
        totalRemainingBalanceForBottomLocal = totalReceiptNo - this.totalDisbursement;
        this.totalDisbursement = this.validateNoRoundOff(this.totalDisbursement);
        this.totalDisbursementWithoutLastTwo = this.validateNoRoundOff(this.totalDisbursementWithoutLastTwo);
        this.totalRemainingBalance = this.validateNoRoundOff(this.totalRemainingBalance);


        this.totalRemainingBalanceForBottom = this.validateNoRoundOff(totalRemainingBalanceForBottomLocal.toString());


        if (this.totalDisbursement == "0.00") {
            this.totalDisbursement = "";
        }
        if (this.totalDisbursementWithoutLastTwo == "0.00") {
            this.totalDisbursementWithoutLastTwo = "";
        }
        if (this.totalRemainingBalanceForBottom == "0.00") {
            this.totalRemainingBalanceForBottom = "";
        }

        if (this.totalReceipt == "0.00") {
            this.totalReceipt = "";
        }
    }


    calculateValueForShare() {
        this.valuePerUnDividedShare = 0;
        //if (this.totalRemainingBalance < 0) {
        //    this.totalRemainingBalance = 0;
        //}

        let value = this.totalRemainingBalance.toString().replace(/,/g, '');

        value = value.replace(/[#-]|[[-^]|[?|{}]/g, '');
        this.valuePerUnDividedShare = value / this.totalShare;

        if (this.valuePerUnDividedShare == 0) {
            this.valuePerUnDividedShare = this.validateNoRoundOff(this.valuePerUnDividedShare);
        }

        if (this.valuePerUnDividedShare > 0) {
            this.valuePerUnDividedShare = this.validateNoRoundOff(this.valuePerUnDividedShare);
        }

        if (this.totalRemainingBalance == 0) {
            this.totalRemainingBalance = this.validateNoRoundOff(this.totalRemainingBalance);
        }



        if (this.totalRemainingBalance > 0) {
            this.totalRemainingBalance = this.validateNoRoundOffForShare(this.totalRemainingBalance);
        }

        //if (this.totalRemainingBalance == '0.00') {
        //    this.totalRemainingBalance = '';
        //}

    }

    convertingValueToDecimal() {
        if (this.exhibitModel.receiptModel.administativeExpenses.length > 0) {
            this.exhibitModel.receiptModel.administativeExpenses.forEach(x => {
                if (x.amount != null)
                    x.amount = this.validateNoRoundOff(x.amount);
            })
        }

        if (this.exhibitModel.receiptModel.attorneyFees.length > 0) {
            this.exhibitModel.receiptModel.attorneyFees.forEach(x => {
                if (x.amount != null)
                    x.amount = this.validateNoRoundOff(x.amount);
            })
        }

        if (this.exhibitModel.receiptModel.debtClaimsAgainstEstate.length > 0) {
            this.exhibitModel.receiptModel.debtClaimsAgainstEstate.forEach(x => {
                if (x.amount != null)
                    x.amount = this.validateNoRoundOff(x.amount);
            })
        }

        if (this.exhibitModel.receiptModel.fiduciaryFees.length > 0) {
            this.exhibitModel.receiptModel.fiduciaryFees.forEach(x => {
                if (x.amount != null)
                    x.amount = this.validateNoRoundOff(x.amount);
            })
        }

        if (this.exhibitModel.receiptModel.newlyDiscoveredIncome.length > 0) {
            this.exhibitModel.receiptModel.newlyDiscoveredIncome.forEach(x => {
                if (x.amount != null)
                    x.amount = this.validateNoRoundOff(x.amount);
            })
        }

        if (this.exhibitModel.receiptModel.ohioFederalEstateTaxes.length > 0) {
            this.exhibitModel.receiptModel.ohioFederalEstateTaxes.forEach(x => {
                if (x.amount != null)
                    x.amount = this.validateNoRoundOff(x.amount);
            })
        }

        if (this.exhibitModel.receiptModel.otherDistribursements.length > 0) {
            this.exhibitModel.receiptModel.otherDistribursements.forEach(x => {
                if (x.amount != null)
                    x.amount = this.validateNoRoundOff(x.amount);
            })
        }

        if (this.exhibitModel.receiptModel.otherDistributionToBeneficiary.length > 0) {
            this.exhibitModel.receiptModel.otherDistributionToBeneficiary.forEach(x => {
                if (x.amount != null)
                    x.amount = this.validateNoRoundOff(x.amount);
            })
        }

        if (this.exhibitModel.receiptModel.otherReceipts.length > 0) {
            this.exhibitModel.receiptModel.otherReceipts.forEach(x => {
                if (x.amount != null)
                    x.amount = this.validateNoRoundOff(x.amount);
            })
        }

        if (this.exhibitModel.receiptModel.personalPropertyDistributedInKind.length > 0) {
            this.exhibitModel.receiptModel.personalPropertyDistributedInKind.forEach(x => {
                if (x.amount != null)
                    x.amount = this.validateNoRoundOff(x.amount);
            })
        }

        if (this.exhibitModel.receiptModel.personalPropertyNotSold.length > 0) {
            this.exhibitModel.receiptModel.personalPropertyNotSold.forEach(x => {
                if (x.amount != null)
                    x.amount = this.validateNoRoundOff(x.amount);
            })
        }

        if (this.exhibitModel.receiptModel.proceedFromSalePersonalProperty.length > 0) {
            this.exhibitModel.receiptModel.proceedFromSalePersonalProperty.forEach(x => {
                if (x.amount != null)
                    x.amount = this.validateNoRoundOff(x.amount);
            })
        }

        if (this.exhibitModel.receiptModel.realPropertyNotSold.length > 0) {
            this.exhibitModel.receiptModel.realPropertyNotSold.forEach(x => {
                if (x.amount != null)
                    x.amount = this.validateNoRoundOff(x.amount);
            })
        }

        if (this.exhibitModel.receiptModel.realPropertyTransferred.length > 0) {
            this.exhibitModel.receiptModel.realPropertyTransferred.forEach(x => {
                if (x.amount != null)
                    x.amount = this.validateNoRoundOff(x.amount);
            })
        }

        if (this.exhibitModel.receiptModel.totalIncomeList != undefined && this.exhibitModel.receiptModel.totalIncomeList.length > 0) {
            this.exhibitModel.receiptModel.totalIncomeList.forEach(x => {
                if (x.amount != null)
                    x.amount = this.validateNoRoundOff(x.amount);
            })
        }

        if (this.exhibitModel.receiptModel.proceedFromSaleRealProperty.length > 0) {
            this.exhibitModel.receiptModel.proceedFromSaleRealProperty.forEach(x => {
                if (x.amount != null)
                    x.amount = this.validateNoRoundOff(x.amount);
            })
        }

        if (this.exhibitModel.beginingAmount != null && this.exhibitModel.beginingAmount != "") {
            this.exhibitModel.beginingAmount = this.validateNoRoundOff(this.exhibitModel.beginingAmount);
        }
    }

    toNumber(value: any): number {
        return Number(value.replace(/,/g, ''));
    }

    toNumber2(value: any): number {
        return Number(value.replace(/,/g, ''));
    }
}
