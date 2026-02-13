import { gql } from 'apollo-angular';



export const Get_S3_BUCKET_CONFIGURATION_FETCH = `
 query s3BucketConfigList($environment:String!){
  s3BucketConfigList(environment:$environment){
         bucketName
        environment
         id
          iid
           region
            secretAccessKey
            accessKeyID
}
}
`;

export const USERS_FORGOT_LOGIN_DETAILS = `
  query usersForgotLoginDetails($inviteId: String!) {
    usersForgotLoginDetails(inviteId: $inviteId) {
      tenantName
      message
      email
    }
  }
`;

export const GET_USERS = `
  query users($tenantName: String!) {
    users(tenantName: $tenantName) {
      attorneyId
      userId
      username
      userAddress
      otpCount
      userCity
      userState
      userZipCode
      userPhoneNumber
      userEmail
      firstName
      lastName
      role
      status
      isApproved
      tenantLocationName
      tenantLocationId
      registrationNo
    }
  }
`;

export const GET_LOCATIONS = `
  query locations($id: String!) {
    firmLocationByTenant(id: $id) {
      firmName
      firmAddress
      firmPhone
      firmId
    }
  }
`;

export const GET_INVITE_BY_ID = `
  query inviteById($id: String!) {
    inviteById(id: $id) {
      tenantId
      tenantName
      firstName
      lastName
      emailId
      success
      message
    }
  }
`;

export const ALL_MATTERS_QUERY = gql`
 query {
  mattersList{
    nodes {
        inventorySurveyFillingDate
        openingSurveyFillingDate
        accountingSurveyFillingDate
        attorneyId
        tenantId
        id
        iid
      matterId
      isArchive
       matterName
       docketField
       docketField
       createdOn
       uploadedOn
       stage
       stageStatus
       dateOfBirth
       dateOfDeath
       judgeId
       county
       caseNumber
       eFilingToggle
      attorneyName
      deceasedCaseNo
      openingSurvey{
          inventorySurveyFillingDate
           decedentInformation{
               decedentAddress{
                   streetAddress1
                   streetAddress2
                   state
                   country
                   zipCode
                   city
                   county
                   addressType
                   postalOffice
               }

           }
       }
      client{

         firstName
         middleName
         lastName
         emailAddress
         primaryPhoneNumber
      }
    }
  }
}
`;


export const ALL_JUDGES_QUERY = `
query {
  judgesFileList{
       name
       iid
       isActive
       court_Id
  }
}
`;



export const ALL_JUDGES_QUERY_2 = `
query {
  judgesFileList{
       name
       iid
       isActive
       court_Id
  }
}
`;

export const ALL_COURTS_QUERY = `
query  {
  courtFileList{
       name
       iid
       isActive
  }
}

`;


export const ALL_JUDGES_BY_COURT_QUERY = `
query GetJudges($courtID: ID!) {
  judgesFileList{
       name
       iid
       isActive
    }
}
`;


export const ALL_ATTORNEY_QUERY = `
query  {
  attorneyList{
    nodes {
      name
      iid
      isActive
    }
  }
}

`;

export const Get_MATTER_BY_ID = `
 query GetMatterById($id: String!){
  mattersById(id: $id){
      tenantId
        id
        iid
      matterId
       matterName
       docketField
       docketField
       signingAuthority
       createdOn
       uploadedOn
       stage
       postalOffice
       stageStatus
       courtName
       dateOfBirth
       dateOfDeath
       status
       isArchive
       courtId
       attorneyId
       inventorySurveyFillingDate
        openingSurveyFillingDate
        accountingSurveyFillingDate
       caseNumber
       eFilingToggle
       county
       judgeId
       judgeName
       attorneyName
       attoneyRegistrationNo
       attoneyPhoneNo
       openingSurvey{
           inventorySurveyFillingDate
           decedentInformation{
           decedentAddress{
               streetAddress1
               state
               country
               zipCode
               city
               county
               isPrimary
               addressType
               postalOffice
               
           }
           }
       }
      client{
         firstName
         middleName
         lastName
         emailAddress
         primaryPhoneNumber
         streetAddress
         city
         state
         country
         zipCode
         county
      }
  }
}
`;


export const ALL_MATTERS_QUERY_FETCH = `
 query {
  mattersList{
    nodes {
        tenantId
        id
        iid
      matterId
       matterName
       docketField
       attoneyRegistrationNo
       attoneyPhoneNo
       createdOn
       uploadedOn
       stage
       
       stageStatus
       judgeName
       isArchive
       judgeId
       dateOfBirth
       dateOfDeath
       attorneyId
       inventorySurveyFillingDate
        openingSurveyFillingDate
        accountingSurveyFillingDate
       attorneyName
       openingSurvey{
           inventorySurveyFillingDate
           decedentInformation{
               decedentAddress{
                   streetAddress1
                   streetAddress2
                   state
                   country
                   zipCode
                   city
                   county
                   addressType
                   postalOffice
               }

           }
       }
      client{
         firstName
         middleName
         lastName
         emailAddress
         primaryPhoneNumber
      }
    }
  }
}
`;



export const ORGANIZATION_MATTERS_QUERY_FETCH = `
  query {
    attorneyList {
      nodes {
        iid
        name
        phoneNumber
        registrationNo
        isActive
        siteId
        address {
          streetAddress1
          city
          state
          country
          zipCode
        }
      }
    }
    locationList {
      streetAddress
      city
      state
      zipCode
      siteName
      isActive
      phoneNumber
      iid
      isDelete
      isPrimary
    }
  }
`;

export const ALL_SITENAME_QUERY = `
query  {
  locationList{
    siteName
    iid
    isActive
  }
}

`;

export const USER_COUNT_FOR_LOCATION = `
  query userCountForLocation($locationId: String!, $userId: String!) {
    userCountForLocation(locationId: $locationId, userId: $userId) {
      count
      userNames
    }
  }
`;




export const Get_MATTER_BY_ID_FETCH = `
 query GetMatterById($id: String!){
  mattersById(id: $id){
        id
        iid
      matterId
       matterName
       docketField
       signingAuthority
       attoneyRegistrationNo
       attoneyPhoneNo
       createdOn
       uploadedOn
       stage
       
       stageStatus
       courtName
       county
         attorneyAdress{
  streetAddress1
  city
  state
  zipCode
}

accountingSurvey{
          documentKey
          disbursements {
      isAdministrationCostAndExpenses
      isAttorneyFees
      isDeptsAndClaimsAgainstEstate
      isFiduciaryFees
      isOhioAndFederalTax
      isOtherDisbursement
      isOtherDistributedToBeneficiaries
      isPersonalPropertyDisctributed
      isRealPropertyTransferred
    }
          receipts {
      isIncome
      isNotSoldPersonalProperty
      isNotSoldRealProperty
      isOtherReceipt
      isSoldPersonalProperty
      isSoldRealProperty
    }
          documents {
      docExtension
      docUrl
      eTag
      id
      key
      name
      originalName
      size
      typeName
      uploadedOn
      uploadType
    }
           newlyDiscoveredIncomes{
             additionalIncomes{
                 amount
                  date
                   docs{
                     docExtension
                      uploadedOn
                       docUrl
                        eTag
                         id
                          key
                           name
                            originalName
                             size
                              typeName
                               uploadType
                   }
                    sourceOfIncome

             }
              haveAnyAdditionalIncome
               haveAnyMoreExpenses
                haveAnyMoreProperty
                 moreExpenses{
                     amount
                      date
                       docs{
                        docExtension
                      uploadedOn
                       docUrl
                        eTag
                         id
                          key
                           name
                            originalName
                             size
                              typeName
                               uploadType
                       }
                        sourceOfIncome
                 }
                  moreProperty{
                     amount
                      date
                       docs{
                        docExtension
                      uploadedOn
                       docUrl
                        eTag
                         id
                          key
                           name
                            originalName
                             size
                              typeName
                               uploadType
                       }
                        sourceOfIncome
                  }
          }


          isTermAndConditionAccepted
             userInterview {
        isBeneficiaryShare
        haveCertificateOfTerminationAttorneyFee
        haveCertificateOfTerminationFiduciaryFee
        extendEstateAdministrationSixMonth
        noticeToExtendAdministrationBeyondSixMonths
        legateesDeviseesHeirs
        waiverPersonList
        beneficiaryListOfSpecificBequestPerson
        noticeOfHearingOnAccountData {
          noticeOfHearingOnAccountList
          noticeOfHearingOnDate
          noticeOfHearingOnTime
        }
        isMagistrateOrderManual
        isMagistrateOrderAuto
        accountPreviouslyFilleds {
          attorneyFee
          fiduciaryFee
          filledDate
          filledFrom
          filledTo
        }
        anyReimbursementForCost
        anyBeneficiaryNameWhoseUnkonwAddress
        attorneyFeeInTheAmount
        beginingBalance
        beneficialInterest
        beneficiaryNameWhoseUnkonwAddress
        costsForReimbursement
        fiduciaryAccountPeriods {
          accountServedFrom
          accountServedTo
          accountTypes
        }
        fiduciaryHasReviewedTheDocketOfCase
        hasBeginingBalance
        isRemainingBalanceInFiduciaryHandAuto
        hasReviewAllClaimByTrustee
        isAccountProviouslyFilled
        paidStatutoryFiduciaryFee
        paidStatutoryFiduciaryFeeInTheSumOf
        reimbursementForCosts {
          amount
          fromDate
          toDate
        }
        magistrateOrderDetailList {
          isAttorney
          isFiduciary
          isAdmin
          fees
          cost
          attorneyName
          fiduciaryName
        }
        remainingBalanceInFiduciaryHand
      }
        }
             courtAddress{
 streetAddress1
 streetAddress2
 city
 state
 country
 zipCode
}
       status
       isArchive
       dateOfBirth
       courtId
       attorneyId
       inventorySurveyFillingDate
        openingSurveyFillingDate
        accountingSurveyFillingDate
        caseNumber
        eFilingToggle
       county
       judgeName
       judgeId
       dateOfDeath
       attorneyName
      client{
         firstName
         middleName
         lastName
         emailAddress
         primaryPhoneNumber
         streetAddress
         city
         state
         country
         zipCode
         county
         postalOffice
      }

      inventorySurvey{
          documents{
              typeName
              name
              docUrl
              uploadType
              uploadedOn
              originalName
              docExtension
              id

              size
              eTag
              key
          }
          inventoryClientDetails{
              waiverOfNoticeOfHearing
              hearingOnAssetApplicationTime
              hearingOnAssetApplicationDate
              schedulerPersonalPropertyList{
                  item
                  salesMethod
                  price
                  payment
              }
               assetsItems{
             appraised
              item
               value
          }
              automobileValues
              
        tangiblePersonalProperty
        inTangiblePersonalProperty
        ohioEstateTaxReturn
        willNotBeFilled
        willNotBeFilledTxt
        isFiduciaryAlsoSurvivingSpouse
        
        isSaleBeforeExpirationTime
        isSaleBeforeExpirationTimeTxt
        isLowestValueVehicle
        courtOrderCheck
        doesVehicleTransferedWithSpouse
        doesRealEstatePropertyInAmountOfAuto
        doesRealEstatePropertyInAmountOfManual
        doesInTangiblePersonalPropertyInAmountOfAuto
        doesInTangiblePersonalPropertyInAmountOfManual
        doesTangiblePersonalPropertyInAmountOfManual
        doesTangiblePersonalPropertyInAmountOfAuto
        allowanceAmountForSurvivingAuto
        allowanceAmountForSurvivingManual
        isCopyOfScheduleOfAssets
        isScheduleOfAnyOtherRealProperty
        isSpouseOfDecedent
        survivingSpouseConsent
        survivingSpouseConsentTxt
        propertyIsNotPerishable
        additionalBond
        propertyIsNotPerishableTxt
        fiduciaryFurtherState
        fiduciaryFurtherStateTxt
        anySpecialAllegation
        fiduciarySignature
        undersignedBeingDecedentSpouse
        undersignedBeingDecedentSpouse
        scheduleOfPersonalPropertyForSale
        isFiduciaryAuthorizeToSell
        isFiduciaryAuthorizeToSell
        asSetForthInApplication
        hasNotExpiredTime
        hasNotExpiredTimeTxt
        powerOfSaleConsentedHereinIsGeneral
        powerOfSaleConsentedHereinIsGeneralTxt
        powerOfSaleConsentedHereinIsLimited
        powerOfSaleConsentedHereinIsLimitedTxt
        inCertificateOftransferNo
        inCertificateOftransferNoTxt
        hearingOnApplicationDate
        hearingOnApplicationTime
        medicaidOnApplicationDate
        hearingOnAssetApplicationTime
        hearingOnAssetApplicationDate
      }


     decedentDept{
    anyPersonWhoReimburseFuneral
    wasDeceasedOnMedicaid
    anyUnpaidMortgages
    anyUnpaidPropertyTaxes
    anyUnpaidAutoLoan
    anyUnpaidMedicalBills
    anyUnpaidCreditCardBills
    anyUnpaidUtilityBills
    anyUnpaidPersonalLoan
    anyOwesIRSBackTax
    irsBackTaxes{
    description
    owesIRSBackTaxAmount
}
    anyOwesUnpaidCourtJudgments
    anyPendingLawsuits
    owesAnyUnpaidChildSupport
    anyOtherDebt
          autoLoans{
             amountOwed
              autoName
               make
                year
          }
           childSupports{
             childName
              estimatedAmount
               personOwed
           }
            creditCardBills{
               balanceOwed
                cardName
            }
             estimatedAmount
              medicalProviders{
                 amount
                  providerName
              }
               otherDebts{
                 amount creditorName
               }
                owesAnyUnpaidChildSupport
                 irsBackTaxes{
    description
    owesIRSBackTaxAmount
}
                  anyOwesIRSBackTax
                   pendingLawsuits{
                     courtCase
                      courtName
                   }
                     personDetailWhoReimburses{
                       amount
                        name
                     }
                       personalLoans{
                         loanAmount
                          name
                       }
                        unpaidJudgments{
                           courtCase
                            courtName
                            amountOwe
                        }
                         unpaidMortgages{
                           addressType
                            balanceOwed
                             city
                              country
                               isPrimary
                                state
                                  streetAddress1
                                   streetAddress2
                                    zipCode
                         }
                          unpaidPropertyTaxes{
                             addressType
                              balanceOwed
                               city
                                country
                                 isPrimary
                                  state
                                   streetAddress1
                                    streetAddress2
                                     zipCode
                          }
                           utilityBills{
                             amountOwed
                              utilityName
                           }
                            wasDeceasedOnMedicaid
     }
     contactInformation{
       addresses{
           postalOffice
         addressType
          city
           country
            isPrimary
             state
              streetAddress1
               streetAddress2
                zipCode
                postalOffice
       }
        company
         dateOfBirth
          emails{
             emailAddress isPrimary type
          }
           firstName
            lastName
             lastName
              middleName
               phoneNumbers{
                 isPrimary
                  phoneNumber
                   type
               }
                prefix
     }
     additionalAsset{
       additionalExpectedMoney
        {
           caseName
            expectedAmount
            expectedDate
        }
  

         anyMoreInvestments
          anyMoreJointBankAccount
           anyMoreLifeInsurancePolicies
            anyMoreOwnBusiness
             anyMorePaidVehical
              anyMoreUncashedChecks
               anyMoreValuableProperty
               anyMoreRealEstate
                additionalInvestments{
                   accountNumber
                    currentValue
                     investmentName
                     numberOfStocks
                }
                 additionalLifeInsurances{
                   beneficiaryName
                    benefitValue
                     policyName
                 }
                  additionalRealEstates{
                      appraised
                     addressType
                      city
                       country
                        isPrimary
                         propertyType
                          state
                           streetAddress1
                            streetAddress2
                             zipCode
                             
                  }
                   additionalValuableProperties{
                     propertyName
                      propertyValue
                   }
                    
                     additonalBanks{
                       accountNo
                        bankBalance
                         bankName
                     }
                      additonalBusinesses{
                         businessName
                          businessType
                           coOwners
                      }
                       additonalUncashedChecks{
                         amount
                          payerName
                       }
                        anyMoreExpectedMoney
                         
     }
   }


      openingSurvey{

      isTermAndConditionAccepted
      inventorySurveyFillingDate
          documents{
              typeName
              name
              docUrl
              uploadType
              uploadedOn
              originalName
              docExtension
              id
              size
              eTag
              key
          }
          openingClientDetails
          {
            applicationToProbateWill
            applicationToFileWillForRecord
            applicationToAdmitLostWillToProbate
            decedentsOriginalLastWillIsLost
            documentsListedAboveAreNowPhysicallyPresent
            iWillPresentTheOriginalUnalteredDocuments
            oneOrMoreCodicils
            lastWillAndTestament
              haveWaivedNoticeOfWill
              haveNotBeenNotified
              isReceivedNoticeOfAdmission
              haveBeenNotified
              evidenceOfNotification

              hearingOnApplicationTime
              hearingOnApplicationDate
              hearingOnApplicationAMPM
             
              
              willContainsCharitableTrust
              realProperty
              totalEstimatedEstate
              title
      didNotLeaveWill
      willAdmissionDate
      isAttachedSupplementalApplication
      isListIncludePersons
      personalProperty
      personalPropertyAuto
      annualRealPropertyRentals
      subTotal
      applicantOweEstate
      estateOweApplicant
      
      isTrustCompanyDulyQualified
      isEntitledTheEntireNetProceedOfEstate
      doesApplicantOfferAttachedBondInAmountOfManual
      doesApplicantOfferAttachedBondInAmountOfDefault
      doesApplicantOfferAttachedBondInAmountOfAuto
      isWillAdmittedToCourt
      isSupplementalApplicationAttached
      isApplicantOffersAttachedBondTxt
      isBondDispensedByWill
      isBondDispensedByLaw
      
      isPersonEntitledToAdminister
      waiversOfNoticeOfProbateOfWill
      waiverDetails {
        address
        childrenName
        city
        county
        state
        zipCode
      }
      isApplicantCompanyInOhio
      subTotalPersonaltyRentals
      isApplicantOffersAttachedBondTxt
      surety
    }

           decedentAssets{
               anyExpectedMoney
               additionalBond
               vehicalDetails{
                assetTransferringStatus
                   vehicalAttachments{
                       name
                       typeName
    docUrl
    uploadType
    uploadedOn
    originalName
    docExtension
    id
    size
    eTag
    key
                   }
                   color
                   blueBook
   condition
    make
     mileage
      model
       type
        year
        bodyType
        length
        titleNo
        serialNo
        savedFrom
        isDrafted
}
isNonRentalIncome
nonRentalIncomes{
    incomeSource
    frequency
    isDrafted
    amount
}
                valuablePersonalProperties{
           propertyName
            propertyValue
            savedFrom
            appraised
            isDrafted
        }
          realEstates{

              realAssetAttachments {
  docExtension
  docUrl
  eTag
  id
  key
  name
  originalName
  size
  typeName
  uploadedOn
  uploadType
}

                   appraised
                   isDrafted
           addressType
            city
             country
              isPrimary
               propertyType
                state
                 streetAddress1
                  streetAddress2
                   zipCode
                   savedFrom
                   soldTransferStatus
                   assetTransferringStatus
                   realEstateTransfer {
              haveWillAdmittedToProbate
              willAdmittedToProbateOn
              debtsPaidOrSecured
              sufficientAssetsToPayDebts
              estateInsolventTransferForSupport
              isApplicantAppointedByCourt
              applicantAppointedByCourtOn
              executorFailedToFileBeforeDischarge
              applicantExecutorInAnotherState
              transferSubjectToWrittenContract
              noAdministrationOrContemplated
              transferPursuantToWill
              transferPursuantToStatutes
              transferPursuantToSummaryRelease
              haveRealPropertyTrasnferred
              transferredAmount
              haveElectionExercised
              haveFiledDisclaimer
              isTransferInterestInMentionHouse
              interestInMentionHouse
              interestInHouseholdGoods
              interestInFarmLand
              decedentShare
              remainingBalanceOfMonetaryShare
            }
            transferees {
              city
              county
              name
              percentage
              fraction
              state
              streetAddress
              zipCode
            }
        }

               lifeInsurancePolicies{
           beneficiaryName
            benefitValue
            isDrafted
             policyName
             savedFrom
        }

               investmentDetails{
           accountNumber
            currentValue
            isDrafted
             investmentName
             savedFrom
             numberOfStocks
        }
       anyJointBankAccount
        anyInvestments
         anyJointBankAccount
          anyLifeInsurancePolicies
          anyExpectedMoney
           anyOwnBusiness
            anyPaidVehical
             anyRealEstate
              anyUncashedChecks
               anyValuableProperty
                bankDetails {
          accountNo
          isDrafted
          bankBalance
          bankName
          savedFrom
        }
        expectedMoneyDetails{
           expectedAmount
            caseName
            isDrafted
            savedFrom
            expectedDate

         }
         ownBusinessDetails{
           businessName
           isDrafted
           businessType
           coOwners
           value
           savedFrom
         }
         uncashedCheckDetails{
            amount
            isDrafted
            payerName
            savedFrom

        }
     }
      decedentContactInformation
      {
          ssNumber
          prefix
         firstName
         lastName
         middleName
         photoIdDocuments{
              key
              docExtension
              docUrl
              name
              typeName
              uploadedOn
              uploadType
              id
            }
 addresses{
     country
   addressType
   city
     isPrimary
      state
       streetAddress1
         streetAddress2
          zipCode
          postalOffice
          
 }
   company
    dateOfBirth
     emails{
       emailAddress
        isPrimary
         type
     }
 phoneNumbers
 {
   isPrimary
    phoneNumber
     type
 }
      }
       decedentInformation{
           decedentAddress{
               streetAddress1
               state
               country
               zipCode
               city
               county
               isPrimary
               addressType
               postalOffice
           }
         deathCertificate{
             typeName
    name
    docUrl
    uploadType
    uploadedOn
    originalName
    docExtension
    id
    size
    eTag
    key
}
          deniedABond
           filedBankruptcy
            lowCreditScore
            ssnNumber 
       }
 decedentHeir      {
        spouseDetails{
        isDeceased
           addressType
            city
             country
              isPrimary
               spouseName
                state
                 streetAddress1
                  streetAddress2
                  zipCode
        }
     
     childrens{
                 isCharitableTrust
openingSurveyWaiver
{
                isWaiverOfNotice
                 isWaiverOfRightToAdminister
                 isWaiverOfNoticeOfProbateWill
                 isDecedentLeaveAWill
                 }

                 
            addressType
            childrenName
            city
            country
            county
            dateOfBirth
            isFamilyMember
            isBenefiaciary
            isChildOfSpouse
            isDeceased
            isMinor
            isPrimary
            parent
            phoneNo
            postalOffice
            relationship
            state
            streetAddress1
            streetAddress2
            zipCode
            } 
     anyCustodian
     anyNonFamilyMember
   anyChildren
       isMarried
 }  

      }
  }
}
`;

export const LEGAL_FORM_DATA_FETCH = `
query($formName: String!,$id: String!){

    legalFormByName(formName: $formName, id:$id ){

       

        openingSurveyE40{
            blankFormUrl
            filledFormUrl
             isVisible
              status
        }

        openingSurvey20p{
            blankFormUrl
            filledFormUrl
             isVisible
              status
        }



        openingSurveyE40W{
              blankFormUrl
            filledFormUrl
             isVisible
              status
        }
        accountingSurvey72h{
            blankFormUrl
            filledFormUrl
             isVisible
              status
        }
        accountingSurveyE72e{
            blankFormUrl
            filledFormUrl
             isVisible
              status
        }
        accountingSurveyE72{
             blankFormUrl
            filledFormUrl
             isVisible
              status
        }

        assetTransfering102E{
            blankFormUrl
            filledFormUrl
             isVisible
              status
        }

        assetTransfering101E{
            blankFormUrl
            filledFormUrl
             isVisible
              status
        }

         openingSurvey44E{
             blankFormUrl
            filledFormUrl
             isVisible
              status
        }

        openingSurvey45E{
            blankFormUrl
            filledFormUrl
             isVisible
              status
        }

        openingSurveye20w{
             blankFormUrl
            filledFormUrl
             isVisible
              status
        }


        openingSurveye20{
             blankFormUrl
            filledFormUrl
             isVisible
              status
        }
        openingSurvey23E{
            blankFormUrl
            filledFormUrl
             isVisible
              status
        }

        assetTransfering101E{
            blankFormUrl
            filledFormUrl
             isVisible
              status
        }

        accountingSurvey1w{
           blankFormUrl
            filledFormUrl
             isVisible
              status
         }


         accountingSurvey1we{
           blankFormUrl
            filledFormUrl
             isVisible
              status
         }

         accountingSurvey1s{
           blankFormUrl
            filledFormUrl
             isVisible
              status

         }

        accountingSurvey72{
             blankFormUrl
              filledFormUrl
               isVisible
                status

        }

        accountingSurvey132{
             blankFormUrl
              filledFormUrl
               isVisible
                status
          }

        accountingSurvey130B{
             blankFormUrl
              filledFormUrl
               isVisible
                status

     }

        accountingSurvey136A{
    blankFormUrl
              filledFormUrl
               isVisible
                status
}

accountingSurveyE136A{
        blankFormUrl
              filledFormUrl
               isVisible
                status
     }

      accountingSurveyE136AE{
        blankFormUrl
              filledFormUrl
               isVisible
                status
     }

        accountingSurvey135{
       blankFormUrl
              filledFormUrl
               isVisible
                status
     }

        accountingSurvey137A{
             blankFormUrl
              filledFormUrl
               isVisible
                status
        }

        accountingSurvey139{
             blankFormUrl
              filledFormUrl
               isVisible
                status
        }

      accountingSurvey131 {
      blankFormUrl
              filledFormUrl
               isVisible
                status
    }

      accountingSurvey1CC{
         blankFormUrl
              filledFormUrl
               isVisible
                status
    }

    accountingSurvey134{
          blankFormUrl
              filledFormUrl
               isVisible
                status
      }

      accountingSurvey135{
           blankFormUrl
              filledFormUrl
               isVisible
                status
      }

      accountingSurvey130{
          blankFormUrl
              filledFormUrl
               isVisible
                status
    }

    accountingSurveyE130{
        blankFormUrl
              filledFormUrl
               isVisible
                status
    }

    accountingSurveyE130E{
        blankFormUrl
              filledFormUrl
               isVisible
                status
    }
      openingSurvey70A{
          blankFormUrl
         filledFormUrl
         isVisible
         status
     }

      openingSurvey22{
          blankFormUrl
         filledFormUrl
          isVisible
           status
                          
    }

      openingSurvey20{
          blankFormUrl
     filledFormUrl
     isVisible
     status
     }

      openingSurvey45{
          blankFormUrl
     filledFormUrl
     isVisible
     status
   }

   

      openingSurveyE30A{
       blankFormUrl
 filledFormUrl
  isVisible
   status
   }

   openingSurvey30A{
       blankFormUrl
 filledFormUrl
  isVisible
   status
   }

   openingSurveyE30AE{
       blankFormUrl
 filledFormUrl
  isVisible
   status
   }
   openingSurveyE30A{
       blankFormUrl
 filledFormUrl
  isVisible
   status
   }

      openingSurvey40A{
          blankFormUrl
         filledFormUrl
          isVisible
           status
   }

      openingSurvey23{
          blankFormUrl
 filledFormUrl
  isVisible
   status
  }
      openingSurvey43A{
         blankFormUrl
         filledFormUrl
         isVisible
         status
  }
     openingSurvey21 {
         blankFormUrl
         filledFormUrl
         isVisible
         status
    }
      openingSurvey42{
           blankFormUrl
            filledFormUrl
             isVisible
              status
  }
  openingSurvey42e{
           blankFormUrl
            filledFormUrl
             isVisible
              status
  }

  openingSurvey42e{
           blankFormUrl
            filledFormUrl
             isVisible
              status
  }

  openingSurvey63{
       blankFormUrl
        filledFormUrl
        isVisible
        status
  }
  openingSurvey62{
       blankFormUrl
        filledFormUrl
        isVisible
        status
  }

  openingSurvey70{
       blankFormUrl
        filledFormUrl
        isVisible
        status
  }

  openingSurvey71{
     blankFormUrl
     filledFormUrl
     isVisible
     status
}
openingSurveyE71{
     blankFormUrl
     filledFormUrl
     isVisible
     status
}
openingSurveyE71E{
     blankFormUrl
     filledFormUrl
     isVisible
     status
}

openingSurvey24{
  blankFormUrl
 filledFormUrl
  isVisible
   status
}

 openingSurvey22R{
      blankFormUrl
     filledFormUrl
      isVisible
       status
    }
  openingSurvey1C{
     blankFormUrl
     filledFormUrl
     isVisible
     status
  }


  openingSurvey1E{
     blankFormUrl
     filledFormUrl
     isVisible
     status
              
  }

  openingSurveyE1E{
      blankFormUrl
     filledFormUrl
     isVisible
     status
  }

  openingSurvey1V{
    blankFormUrl
     filledFormUrl
     isVisible
     status
 }

 openingSurvey6b{
  blankFormUrl
        filledFormUrl
        isVisible
        status
 }

  openingSurveyE6B{
   blankFormUrl
        filledFormUrl
        isVisible
        status
   }

   openingSurveyE6BE{
   blankFormUrl
        filledFormUrl
        isVisible
        status
   }
 

 

  inventorySurvey110A{
       blankFormUrl
        filledFormUrl
        isVisible
        status
    }

    inventorySurveyE110A{
       blankFormUrl
        filledFormUrl
        isVisible
        status
    }

    inventorySurveyE110AE{
       blankFormUrl
        filledFormUrl
        isVisible
        status
    }
  inventorySurvey90{
         blankFormUrl
        filledFormUrl
        isVisible
        status
     }

   inventorySurvey60{
       blankFormUrl
        filledFormUrl
        isVisible
        status   
 }


 inventorySurveyE60{
     blankFormUrl
        filledFormUrl
        isVisible
        status
 }

 inventorySurveyE60W{
     blankFormUrl
        filledFormUrl
        isVisible
        status
 }

 inventorySurveyE60E{
     blankFormUrl
        filledFormUrl
        isVisible
        status
 }

     openingSurvey10{
        blankFormUrl
         filledFormUrl
         isVisible
         status
                  
     }
      openingSurvey44{
       blankFormUrl
         filledFormUrl
         isVisible
         status
     }

      inventorySurvey61{
   blankFormUrl
        filledFormUrl
        isVisible
        status
 }

       openingSurvey40{
          blankFormUrl
         filledFormUrl
         isVisible
         status
     }

      openingSurvey30B{
     blankFormUrl
     filledFormUrl
     isVisible
     status
     }

     openingSurveyE30B{
         blankFormUrl
     filledFormUrl
     isVisible
     status
     }
     openingSurveyE30BE{
         blankFormUrl
     filledFormUrl
     isVisible
     status
     }


     openingSurvey138{
        blankFormUrl
        filledFormUrl
        isVisible
        status
    }

    openingSurveyE138{
        blankFormUrl
        filledFormUrl
        isVisible
        status
    }

    openingSurveyE138E{
        blankFormUrl
        filledFormUrl
        isVisible
        status
    }

    openingSurvey1310{
     blankFormUrl
              filledFormUrl
               isVisible
                status
    }
    assetTransfering90C{
      blankFormUrl
      filledFormUrl
      isVisible
      status
    }
    assetTransferingE90CE{
      blankFormUrl
      filledFormUrl
      isVisible
      status
    }
    assetTransferingE90C{
      blankFormUrl
      filledFormUrl
      isVisible
      status
    }
    assetTransfering90{
      blankFormUrl
      filledFormUrl
      isVisible
      status
    }

    assetTransferingE90{
        blankFormUrl
      filledFormUrl
      isVisible
      status
    }

    assetTransferingE90E{
         blankFormUrl
      filledFormUrl
      isVisible
      status
    }
    assetTransfering91{
      blankFormUrl
      filledFormUrl
      isVisible
      status
    }
    assetTransfering92{
      blankFormUrl
      filledFormUrl
      isVisible
      status
    }
    assetTransfering92E{
      blankFormUrl
      filledFormUrl
      isVisible
      status
    }
    assetTransfering100{
      blankFormUrl
      filledFormUrl
      isVisible
      status
    }
    assetTransferingE100{
      blankFormUrl
      filledFormUrl
      isVisible
      status
    }
    assetTransferingE100E{
      blankFormUrl
      filledFormUrl
      isVisible
      status
    }
    assetTransfering101{
      blankFormUrl
      filledFormUrl
      isVisible
      status
    }
    assetTransfering101E{
      blankFormUrl
      filledFormUrl
      isVisible
      status
    }


    assetTransfering102{
      blankFormUrl
      filledFormUrl
      isVisible
      status
    }
    assetTransfering102E{
      blankFormUrl
      filledFormUrl
      isVisible
      status
    }

    accountingSurvey72h{
            blankFormUrl
            filledFormUrl
             isVisible
              status
        }
        accountingSurveyE72e{
            blankFormUrl
            filledFormUrl
             isVisible
              status
        }
        accountingSurveyE72{
             blankFormUrl
            filledFormUrl
             isVisible
              status
        }
    assetTransfering102E{
      blankFormUrl
      filledFormUrl
      isVisible
      status
    }
    assetTransfering9B{
      blankFormUrl
      filledFormUrl
      isVisible
      status
    }
    assetTransferingE9B{
      blankFormUrl
      filledFormUrl
      isVisible
      status
    }
    assetTransferingE9BE{
      blankFormUrl
      filledFormUrl
      isVisible
      status
    }
    assetTransfering120{
      blankFormUrl
      filledFormUrl
      isVisible
      status
    }
    assetTransferingE120{
      blankFormUrl
      filledFormUrl
      isVisible
      status
    }
    assetTransferingE120E{
      blankFormUrl
      filledFormUrl
      isVisible
      status
    }
    assetTransfering121A{
      blankFormUrl
      filledFormUrl
      isVisible
      status
    }
    assetTransfering121AE{
      blankFormUrl
      filledFormUrl
      isVisible
      status
    }
    assetTransfering110B{
      blankFormUrl
      filledFormUrl
      isVisible
      status
    }
  }
}
`;


export const HAMILTON_LEGAL_FORM_BY_NAME = `
  query($formName: String!, $id: String!) {
    legalFormByName(formName: $formName, id: $id) {
      openingSurvey10 {
        blankFormUrl
        filledFormUrl
        isVisible
        status
      }
      openingSurvey101HC {
        blankFormUrl
        filledFormUrl
        isVisible
        status
      }
      openingSurvey102HC {
        blankFormUrl
        filledFormUrl
        isVisible
        status
      }
      openingSurvey103HC {
        blankFormUrl
        filledFormUrl
        isVisible
        status
      }
      openingSurvey20 {
        blankFormUrl
        filledFormUrl
        isVisible
        status
      }
      openingSurvey21 {
        blankFormUrl
        filledFormUrl
        isVisible
        status
      }
      openingSurvey22 {
        blankFormUrl
        filledFormUrl
        isVisible
        status
      }
      openingSurvey23 {
        blankFormUrl
        filledFormUrl
        isVisible
        status
      }
      openingSurvey24 {
        blankFormUrl
        filledFormUrl
        isVisible
        status
      }
      openingSurvey401HC {
        blankFormUrl
        filledFormUrl
        isVisible
        status
      }
      openingSurvey43A {
        blankFormUrl
        filledFormUrl
        isVisible
        status
      }
      openingSurvey44 {
        blankFormUrl
        filledFormUrl
        isVisible
        status
      }
      openingSurvey45 {
        blankFormUrl
        filledFormUrl
        isVisible
        status
      }
      openingSurvey50HC {
        blankFormUrl
        filledFormUrl
        isVisible
        status
      }
      openingSurvey501HC {
        blankFormUrl
        filledFormUrl
        isVisible
        status
      }
      openingSurvey51HC {
        blankFormUrl
        filledFormUrl
        isVisible
        status
      }
      openingSurvey510HC {
        blankFormUrl
        filledFormUrl
        isVisible
        status
      }
      openingSurvey511HC {
        blankFormUrl
        filledFormUrl
        isVisible
        status
      }
      openingSurvey521HC {
        blankFormUrl
        filledFormUrl
        isVisible
        status
      }
      openingSurvey53HC {
        blankFormUrl
        filledFormUrl
        isVisible
        status
      }
      openingSurvey54HC {
        blankFormUrl
        filledFormUrl
        isVisible
        status
      }
      openingSurvey55HC {
        blankFormUrl
        filledFormUrl
        isVisible
        status
      }
      openingSurvey30HC {
        blankFormUrl
        filledFormUrl
        isVisible
        status
      }
      openingSurvey30A {
        blankFormUrl
        filledFormUrl
        isVisible
        status
      }
      openingSurvey40 {
        blankFormUrl
        filledFormUrl
        isVisible
        status
      }
      openingSurvey40 {
        blankFormUrl
        filledFormUrl
        isVisible
        status
      }
      openingSurvey41HC {
        blankFormUrl
        filledFormUrl
        isVisible
        status
      }
      openingSurvey42 {
        blankFormUrl
        filledFormUrl
        isVisible
        status
      }
      openingSurvey42e{
           blankFormUrl
            filledFormUrl
             isVisible
              status
  }
      openingSurvey48HC {
        blankFormUrl
        filledFormUrl
        isVisible
        status
      }
      openingSurvey56HC {
        blankFormUrl
        filledFormUrl
        isVisible
        status
      }
      openingSurvey10201HC {
        blankFormUrl
        filledFormUrl
        isVisible
        status
      }
      openingSurvey10204HC {
        blankFormUrl
        filledFormUrl
        isVisible
        status
      }
      openingSurvey10205HC {
        blankFormUrl
        filledFormUrl
        isVisible
        status
      }
      openingSurvey10207HC {
        blankFormUrl
        filledFormUrl
        isVisible
        status
      }
      openingSurvey10208HC {
        blankFormUrl
        filledFormUrl
        isVisible
        status
      }
      openingSurvey10210HC {
        blankFormUrl
        filledFormUrl
        isVisible
        status
      }
      openingSurvey10215HC {
        blankFormUrl
        filledFormUrl
        isVisible
        status
      }
      openingSurvey1023HC {
        blankFormUrl
        filledFormUrl
        isVisible
        status
      }
      openingSurvey10231HC {
        blankFormUrl
        filledFormUrl
        isVisible
        status
      }
      openingSurvey10240HC {
        blankFormUrl
        filledFormUrl
        isVisible
        status
      }
      openingSurvey10242HC {
        blankFormUrl
        filledFormUrl
        isVisible
        status
      }
      openingSurvey10430HC {
        blankFormUrl
        filledFormUrl
        isVisible
        status
      }
      openingSurvey10450HC {
        blankFormUrl
        filledFormUrl
        isVisible
        status
      }
      openingSurvey10451HC {
        blankFormUrl
        filledFormUrl
        isVisible
        status
      }
      openingSurvey20061HC {
        blankFormUrl
        filledFormUrl
        isVisible
        status
      }
      openingSurvey20080HC {
        blankFormUrl
        filledFormUrl
        isVisible
        status
      }
      openingSurvey27001HC {
        blankFormUrl
        filledFormUrl
        isVisible
        status
      }
      openingSurvey10241AHC {
        blankFormUrl
        filledFormUrl
        isVisible
        status
      }
      openingSurvey10241BHC {
        blankFormUrl
        filledFormUrl
        isVisible
        status
      }
      openingSurveyDIRHC {
        blankFormUrl
        filledFormUrl
        isVisible
        status
      }
      openingSurvey59HC {
        blankFormUrl
        filledFormUrl
        isVisible
        status
      }
      inventorySurvey60 {
        blankFormUrl
        filledFormUrl
        isVisible
        status
      }
      inventorySurvey61 {
        blankFormUrl
        filledFormUrl
        isVisible
        status
      }
      openingSurvey62 {
        blankFormUrl
        filledFormUrl
        isVisible
        status
      }
      openingSurvey63 {
        blankFormUrl
        filledFormUrl
        isVisible
        status
      }
      openingSurvey64HC {
        blankFormUrl
        filledFormUrl
        isVisible
        status
      }
      openingSurvey65HC {
        blankFormUrl
        filledFormUrl
        isVisible
        status
      }
      openingSurvey70 {
        blankFormUrl
        filledFormUrl
        isVisible
        status
      }
      openingSurvey70A {
        blankFormUrl
        filledFormUrl
        isVisible
        status
      }
      openingSurvey71 {
        blankFormUrl
        filledFormUrl
        isVisible
        status
      }
      accountingSurvey72 {
        blankFormUrl
        filledFormUrl
        isVisible
        status
      }
      openingSurvey721HC {
        blankFormUrl
        filledFormUrl
        isVisible
        status
      }
      openingSurvey722HC {
        blankFormUrl
        filledFormUrl
        isVisible
        status
      }
      openingSurvey80HC {
        blankFormUrl
        filledFormUrl
        isVisible
        status
      }
      openingSurvey802HC {
        blankFormUrl
        filledFormUrl
        isVisible
        status
      }
      openingSurvey81HC {
        blankFormUrl
        filledFormUrl
        isVisible
        status
      }
      openingSurvey82HC {
        blankFormUrl
        filledFormUrl
        isVisible
        status
      }
      openingSurvey83HC {
        blankFormUrl
        filledFormUrl
        isVisible
        status
      }
      openingSurvey84AHC {
        blankFormUrl
        filledFormUrl
        isVisible
        status
      }
      openingSurvey86HC {
        blankFormUrl
        filledFormUrl
        isVisible
        status
      }
      openingSurvey10640HC {
        blankFormUrl
        filledFormUrl
        isVisible
        status
      }
      openingSurvey10840HC {
        blankFormUrl
        filledFormUrl
        isVisible
        status
      }
      openingSurvey20160AHC {
        blankFormUrl
        filledFormUrl
        isVisible
        status
      }
      accountingSurvey130 {
        blankFormUrl
        filledFormUrl
        isVisible
        status
      }
      accountingSurvey131 {
        blankFormUrl
        filledFormUrl
        isVisible
        status
      }
      accountingSurvey132 {
        blankFormUrl
        filledFormUrl
        isVisible
        status
      }
      openingSurvey1330HC {
        blankFormUrl
        filledFormUrl
        isVisible
        status
      }
      accountingSurvey134 {
        blankFormUrl
        filledFormUrl
        isVisible
        status
      }
      accountingSurvey135 {
        blankFormUrl
        filledFormUrl
        isVisible
        status
      }
      accountingSurvey136A {
        blankFormUrl
        filledFormUrl
        isVisible
        status
      }
      openingSurvey137HC {
        blankFormUrl
        filledFormUrl
        isVisible
        status
      }
      openingSurvey1381HC {
        blankFormUrl
        filledFormUrl
        isVisible
        status
      }
      accountingSurvey139 {
        blankFormUrl
        filledFormUrl
        isVisible
        status
      }
      openingSurvey1310 {
        blankFormUrl
        filledFormUrl
        isVisible
        status
      }
      openingSurvey220HC {
        blankFormUrl
        filledFormUrl
        isVisible
        status
      }
      openingSurvey240HC {
        blankFormUrl
        filledFormUrl
        isVisible
        status
      }
      openingSurvey241HC {
        blankFormUrl
        filledFormUrl
        isVisible
        status
      }
      openingSurvey242HC {
        blankFormUrl
        filledFormUrl
        isVisible
        status
      }
      openingSurvey243HC {
        blankFormUrl
        filledFormUrl
        isVisible
        status
      }
      openingSurvey244HC {
        blankFormUrl
        filledFormUrl
        isVisible
        status
      }
      openingSurvey245HC {
        blankFormUrl
        filledFormUrl
        isVisible
        status
      }
      openingSurvey246HC {
        blankFormUrl
        filledFormUrl
        isVisible
        status
      }
      openingSurvey10530HC {
        blankFormUrl
        filledFormUrl
        isVisible
        status
      }
      openingSurvey11301HC {
        blankFormUrl
        filledFormUrl
        isVisible
        status
      }
      openingSurvey11344HC {
        blankFormUrl
        filledFormUrl
        isVisible
        status
      }
      openingSurvey11345HC {
        blankFormUrl
        filledFormUrl
        isVisible
        status
      }
      openingSurvey11346HC {
        blankFormUrl
        filledFormUrl
        isVisible
        status
      }
      openingSurvey21005HC {
        blankFormUrl
        filledFormUrl
        isVisible
        status
      }
      openingSurvey21006HC {
        blankFormUrl
        filledFormUrl
        isVisible
        status
      }
      openingSurvey21007HC {
        blankFormUrl
        filledFormUrl
        isVisible
        status
      }
      openingSurvey21009HC {
        blankFormUrl
        filledFormUrl
        isVisible
        status
      }
      openingSurvey21380HC {
        blankFormUrl
        filledFormUrl
        isVisible
        status
      }
      openingSurvey21381HC {
        blankFormUrl
        filledFormUrl
        isVisible
        status
      }
      openingSurvey90HC {
        blankFormUrl
        filledFormUrl
        isVisible
        status
      }
      assetTransfering91 {
        blankFormUrl
        filledFormUrl
        isVisible
        status
      }
      assetTransfering92 {
        blankFormUrl
        filledFormUrl
        isVisible
        status
      }
      openingSurvey94HC {
        blankFormUrl
        filledFormUrl
        isVisible
        status
      }
      openingSurvey941HC {
        blankFormUrl
        filledFormUrl
        isVisible
        status
      }
      openingSurvey100HC {
        blankFormUrl
        filledFormUrl
        isVisible
        status
      }
      openingSurvey1001HC {
        blankFormUrl
        filledFormUrl
        isVisible
        status
      }
      assetTransfering101 {
        blankFormUrl
        filledFormUrl
        isVisible
        status
      }
      assetTransfering102 {
        blankFormUrl
        filledFormUrl
        isVisible
        status
      }
      openingSurvey110HC {
        blankFormUrl
        filledFormUrl
        isVisible
        status
      }
      openingSurvey120HC {
        blankFormUrl
        filledFormUrl
        isVisible
        status
      }
      assetTransfering121A {
        blankFormUrl
        filledFormUrl
        isVisible
        status
      }
      openingSurvey122HC {
        blankFormUrl
        filledFormUrl
        isVisible
        status
      }
      openingSurvey10452HC {
        blankFormUrl
        filledFormUrl
        isVisible
        status
      }
      openingSurvey10611HC {
        blankFormUrl
        filledFormUrl
        isVisible
        status
      }
      openingSurvey11058HC {
        blankFormUrl
        filledFormUrl
        isVisible
        status
      }
      openingSurvey11059HC {
        blankFormUrl
        filledFormUrl
        isVisible
        status
      }
      openingSurvey11060HC {
        blankFormUrl
        filledFormUrl
        isVisible
        status
      }
      openingSurvey11061HC {
        blankFormUrl
        filledFormUrl
        isVisible
        status
      }
      openingSurvey20412HC {
        blankFormUrl
        filledFormUrl
        isVisible
        status
      }
      openingSurvey140HC {
        blankFormUrl
        filledFormUrl
        status
      }
      openingSurvey1401HC {
        blankFormUrl
        filledFormUrl
        status
      }
      openingSurvey141HC {
        blankFormUrl
        filledFormUrl
        status
      }
      openingSurvey142HC {
        blankFormUrl
        filledFormUrl
        status
      }
      openingSurvey143HC {
        blankFormUrl
        filledFormUrl
        status
      }
      openingSurvey144HC {
        blankFormUrl
        filledFormUrl
        status
      }
      openingSurvey290HC {
        blankFormUrl
        filledFormUrl
        status
      }
      openingSurvey291HC {
        blankFormUrl
        filledFormUrl
        status
      }
      openingSurvey292HC {
        blankFormUrl
        filledFormUrl
        status
      }
      openingSurvey293HC {
        blankFormUrl
        filledFormUrl
        status
      }
      openingSurvey294HC {
        blankFormUrl
        filledFormUrl
        status
      }
      openingSurvey45ConfHC {
        blankFormUrl
        filledFormUrl
        status
      }
      openingSurvey10403HC {
        blankFormUrl
        filledFormUrl
        status
      }
      openingSurvey10404HC {
        blankFormUrl
        filledFormUrl
        status
      }
      openingSurvey11210HC {
        blankFormUrl
        filledFormUrl
        status
      }
      openingSurvey11400HC {
        blankFormUrl
        filledFormUrl
        status
      }
      openingSurvey11554HC {
        blankFormUrl
        filledFormUrl
        status
      }
      openingSurvey11555HC {
        blankFormUrl
        filledFormUrl
        status
      }
      openingSurvey11680HC {
        blankFormUrl
        filledFormUrl
        status
      }
      openingSurvey11681HC {
        blankFormUrl
        filledFormUrl
        status
      }
      openingSurvey1293HC {
        blankFormUrl
        filledFormUrl
        status
      }
      openingSurvey1294HC {
        blankFormUrl
        filledFormUrl
        status
      }
      openingSurvey20009HC {
        blankFormUrl
        filledFormUrl
        status
      }
      openingSurvey20010HC {
        blankFormUrl
        filledFormUrl
        status
      }
      openingSurvey20011HC {
        blankFormUrl
        filledFormUrl
        status
      }
      openingSurvey20013HC {
        blankFormUrl
        filledFormUrl
        status
      }
      openingSurvey20020HC {
        blankFormUrl
        filledFormUrl
        status
      }
      openingSurvey20021HC {
        blankFormUrl
        filledFormUrl
        status
      }
      openingSurvey20030HC {
        blankFormUrl
        filledFormUrl
        status
      }
      openingSurvey20031HC {
        blankFormUrl
        filledFormUrl
        status
      }
      openingSurvey20040HC {
        blankFormUrl
        filledFormUrl
        status
      }
      openingSurvey20047HC {
        blankFormUrl
        filledFormUrl
        status
      }
      openingSurvey20060HC {
        blankFormUrl
        filledFormUrl
        status
      }
      openingSurvey20075HC {
        blankFormUrl
        filledFormUrl
        status
      }
      openingSurvey20095HC {
        blankFormUrl
        filledFormUrl
        status
      }
      openingSurvey20192HC {
        blankFormUrl
        filledFormUrl
        status
      }
      openingSurvey20200HC {
        blankFormUrl
        filledFormUrl
        status
      }
      openingSurvey20300HC {
        blankFormUrl
        filledFormUrl
        status
      }
      openingSurvey20310HC {
        blankFormUrl
        filledFormUrl
        status
      }
      openingSurvey20416HC {
        blankFormUrl
        filledFormUrl
        status
      }
      openingSurvey20500HC {
        blankFormUrl
        filledFormUrl
        status
      }
      openingSurvey20501HC {
        blankFormUrl
        filledFormUrl
        status
      }
      openingSurvey23000HC {
        blankFormUrl
        filledFormUrl
        status
      }
      openingSurvey23001HC {
        blankFormUrl
        filledFormUrl
        status
      }
      openingSurvey23123HC {
        blankFormUrl
        filledFormUrl
        status
      }
      openingSurvey245HC {
        blankFormUrl
        filledFormUrl
        status
      }
      openingSurvey27000HC {
        blankFormUrl
        filledFormUrl
        status
      }
      openingSurvey24500HC {
        blankFormUrl
        filledFormUrl
        status
      }
    }
  }
`;


export const ALL_MATTERS_QUERY_FETCH_MATTERID = `
 query {
  mattersList{
    nodes {
      matterId
      iid
      id
    }
  }
}
`;

// =========================matters belongs Attorney starts ===============
// export const matterListBelongAttorneyFetch = `
// query{
//   matterListBelongAttorney(attorneyId){
//    matters{
//     attorneyId
//     id
//     matterId
//     matterName
//    }
//    count
//   }
// }
// `;
export const matterListBelongAttorneyFetch = `
query($attorneyId: String!) {
  matterListBelongAttorney(attorneyId:$attorneyId) {
    matters {
      attorneyId
      id
      matterId
      matterName
      stageStatus
      status
    }
    count
  }
}
`;

export const judgeMatters = `
  query($judgeid: String!) {
    matterListBelongJudges(judgeid: $judgeid) {
      count
      matters {
        judgeId
        id
        matterId
        matterName
        stageStatus
      }
    }
  }
`;

export const courtMatters = `
  query($courtid: String!) {
    matterListBelongCourts(courtid: $courtid) {
      count
      matters {
        id
        matterId
        matterName
        stageStatus
      }
    }
  }
`;

// =========================matters belongs Attorney ends================
export const HAMILTON_LEGAL_FORM_FETCH = `
  query($id: String!) {
    legalForms(id:$id ) {
      openingSurvey10 {
        blankFormUrl
        filledFormUrl
        isVisible
        status
      }
      openingSurvey101HC {
        blankFormUrl
        filledFormUrl
        isVisible
        status
      }
      openingSurvey102HC {
        blankFormUrl
        filledFormUrl
        isVisible
        status
      }
      openingSurvey103HC {
        blankFormUrl
        filledFormUrl
        isVisible
        status
      }
      openingSurvey20 {
        blankFormUrl
        filledFormUrl
        isVisible
        status
      }
      openingSurvey21 {
        blankFormUrl
        filledFormUrl
        isVisible
        status
      }
      openingSurvey22 {
        blankFormUrl
        filledFormUrl
        isVisible
        status
      }
      openingSurvey23 {
        blankFormUrl
        filledFormUrl
        isVisible
        status
      }
      openingSurvey24 {
        blankFormUrl
        filledFormUrl
        isVisible
        status
      }
      openingSurvey401HC {
        blankFormUrl
        filledFormUrl
        isVisible
        status
      }
      openingSurvey43A {
        blankFormUrl
        filledFormUrl
        isVisible
        status
      }
      openingSurvey44 {
        blankFormUrl
        filledFormUrl
        isVisible
        status
      }
      openingSurvey45 {
        blankFormUrl
        filledFormUrl
        isVisible
        status
      }
      openingSurvey50HC {
        blankFormUrl
        filledFormUrl
        isVisible
        status
      }
      openingSurvey501HC {
        blankFormUrl
        filledFormUrl
        isVisible
        status
      }
      openingSurvey51HC {
        blankFormUrl
        filledFormUrl
        isVisible
        status
      }
      openingSurvey510HC {
        blankFormUrl
        filledFormUrl
        isVisible
        status
      }
      openingSurvey511HC {
        blankFormUrl
        filledFormUrl
        isVisible
        status
      }
      openingSurvey521HC {
        blankFormUrl
        filledFormUrl
        isVisible
        status
      }
      openingSurvey53HC {
        blankFormUrl
        filledFormUrl
        isVisible
        status
      }
      openingSurvey54HC {
        blankFormUrl
        filledFormUrl
        isVisible
        status
      }
      openingSurvey55HC {
        blankFormUrl
        filledFormUrl
        isVisible
        status
      }
      openingSurvey30A {
        blankFormUrl
        filledFormUrl
        isVisible
        status
      }
      openingSurvey40 {
        blankFormUrl
        filledFormUrl
        isVisible
        status
      }
      openingSurvey40 {
        blankFormUrl
        filledFormUrl
        isVisible
        status
      }
      openingSurvey41HC {
        blankFormUrl
        filledFormUrl
        isVisible
        status
      }
      openingSurvey42 {
        blankFormUrl
        filledFormUrl
        isVisible
        status
      }
      openingSurvey42e{
           blankFormUrl
            filledFormUrl
             isVisible
              status
  }
      openingSurvey48HC {
        blankFormUrl
        filledFormUrl
        isVisible
        status
      }
      openingSurvey56HC {
        blankFormUrl
        filledFormUrl
        isVisible
        status
      }
      openingSurvey10201HC {
        blankFormUrl
        filledFormUrl
        isVisible
        status
      }
      openingSurvey10204HC {
        blankFormUrl
        filledFormUrl
        isVisible
        status
      }
      openingSurvey10205HC {
        blankFormUrl
        filledFormUrl
        isVisible
        status
      }
      openingSurvey10207HC {
        blankFormUrl
        filledFormUrl
        isVisible
        status
      }
      openingSurvey10208HC {
        blankFormUrl
        filledFormUrl
        isVisible
        status
      }
      openingSurvey10210HC {
        blankFormUrl
        filledFormUrl
        isVisible
        status
      }
      openingSurvey10215HC {
        blankFormUrl
        filledFormUrl
        isVisible
        status
      }
      openingSurvey1023HC {
        blankFormUrl
        filledFormUrl
        isVisible
        status
      }
      openingSurvey10231HC {
        blankFormUrl
        filledFormUrl
        isVisible
        status
      }
      openingSurvey10240HC {
        blankFormUrl
        filledFormUrl
        isVisible
        status
      }
      openingSurvey10242HC {
        blankFormUrl
        filledFormUrl
        isVisible
        status
      }
      openingSurvey10430HC {
        blankFormUrl
        filledFormUrl
        isVisible
        status
      }
      openingSurvey10450HC {
        blankFormUrl
        filledFormUrl
        isVisible
        status
      }
      openingSurvey10451HC {
        blankFormUrl
        filledFormUrl
        isVisible
        status
      }
      openingSurvey20061HC {
        blankFormUrl
        filledFormUrl
        isVisible
        status
      }
      openingSurvey20080HC {
        blankFormUrl
        filledFormUrl
        isVisible
        status
      }
      openingSurvey27001HC {
        blankFormUrl
        filledFormUrl
        isVisible
        status
      }
      openingSurvey10241AHC {
        blankFormUrl
        filledFormUrl
        isVisible
        status
      }
      openingSurvey10241BHC {
        blankFormUrl
        filledFormUrl
        isVisible
        status
      }
      openingSurvey30HC {
        blankFormUrl
        filledFormUrl
        isVisible
        status
      }
      openingSurveyDIRHC {
        blankFormUrl
        filledFormUrl
        isVisible
        status
      }
      openingSurvey59HC {
        blankFormUrl
        filledFormUrl
        isVisible
        status
      }
      inventorySurvey60 {
        blankFormUrl
        filledFormUrl
        isVisible
        status
      }
      inventorySurvey61 {
        blankFormUrl
        filledFormUrl
        isVisible
        status
      }
      openingSurvey62 {
        blankFormUrl
        filledFormUrl
        isVisible
        status
      }
      openingSurvey63 {
        blankFormUrl
        filledFormUrl
        isVisible
        status
      }
      openingSurvey64HC {
        blankFormUrl
        filledFormUrl
        isVisible
        status
      }
      openingSurvey65HC {
        blankFormUrl
        filledFormUrl
        isVisible
        status
      }
      openingSurvey70 {
        blankFormUrl
        filledFormUrl
        isVisible
        status
      }
      openingSurvey70A {
        blankFormUrl
        filledFormUrl
        isVisible
        status
      }
      openingSurvey71 {
        blankFormUrl
        filledFormUrl
        isVisible
        status
      }
      accountingSurvey72 {
        blankFormUrl
        filledFormUrl
        isVisible
        status
      }
      openingSurvey721HC {
        blankFormUrl
        filledFormUrl
        isVisible
        status
      }
      openingSurvey722HC {
        blankFormUrl
        filledFormUrl
        isVisible
        status
      }
      openingSurvey80HC {
        blankFormUrl
        filledFormUrl
        isVisible
        status
      }
      openingSurvey802HC {
        blankFormUrl
        filledFormUrl
        isVisible
        status
      }
      openingSurvey81HC {
        blankFormUrl
        filledFormUrl
        isVisible
        status
      }
      openingSurvey82HC {
        blankFormUrl
        filledFormUrl
        isVisible
        status
      }
      openingSurvey83HC {
        blankFormUrl
        filledFormUrl
        isVisible
        status
      }
      openingSurvey84AHC {
        blankFormUrl
        filledFormUrl
        isVisible
        status
      }
      openingSurvey86HC {
        blankFormUrl
        filledFormUrl
        isVisible
        status
      }
      openingSurvey10640HC {
        blankFormUrl
        filledFormUrl
        isVisible
        status
      }
      openingSurvey10840HC {
        blankFormUrl
        filledFormUrl
        isVisible
        status
      }
      openingSurvey20160AHC {
        blankFormUrl
        filledFormUrl
        isVisible
        status
      }
      accountingSurvey130 {
        blankFormUrl
        filledFormUrl
        isVisible
        status
      }
      accountingSurvey131 {
        blankFormUrl
        filledFormUrl
        isVisible
        status
      }
      accountingSurvey132 {
        blankFormUrl
        filledFormUrl
        isVisible
        status
      }
      openingSurvey1330HC {
        blankFormUrl
        filledFormUrl
        isVisible
        status
      }
      accountingSurvey134 {
        blankFormUrl
        filledFormUrl
        isVisible
        status
      }
      accountingSurvey135 {
        blankFormUrl
        filledFormUrl
        isVisible
        status
      }
      accountingSurvey136A {
        blankFormUrl
        filledFormUrl
        isVisible
        status
      }
      openingSurvey137HC {
        blankFormUrl
        filledFormUrl
        isVisible
        status
      }
      openingSurvey1381HC {
        blankFormUrl
        filledFormUrl
        isVisible
        status
      }
      accountingSurvey139 {
        blankFormUrl
        filledFormUrl
        isVisible
        status
      }
      openingSurvey1310 {
        blankFormUrl
        filledFormUrl
        isVisible
        status
      }
      openingSurvey220HC {
        blankFormUrl
        filledFormUrl
        isVisible
        status
      }
      openingSurvey240HC {
        blankFormUrl
        filledFormUrl
        isVisible
        status
      }
      openingSurvey241HC {
        blankFormUrl
        filledFormUrl
        isVisible
        status
      }
      openingSurvey242HC {
        blankFormUrl
        filledFormUrl
        isVisible
        status
      }
      openingSurvey243HC {
        blankFormUrl
        filledFormUrl
        isVisible
        status
      }
      openingSurvey244HC {
        blankFormUrl
        filledFormUrl
        isVisible
        status
      }
      openingSurvey245HC {
        blankFormUrl
        filledFormUrl
        isVisible
        status
      }
      openingSurvey246HC {
        blankFormUrl
        filledFormUrl
        isVisible
        status
      }
      openingSurvey10530HC {
        blankFormUrl
        filledFormUrl
        isVisible
        status
      }
      openingSurvey11301HC {
        blankFormUrl
        filledFormUrl
        isVisible
        status
      }
      openingSurvey11344HC {
        blankFormUrl
        filledFormUrl
        isVisible
        status
      }
      openingSurvey11345HC {
        blankFormUrl
        filledFormUrl
        isVisible
        status
      }
      openingSurvey11346HC {
        blankFormUrl
        filledFormUrl
        isVisible
        status
      }
      openingSurvey21005HC {
        blankFormUrl
        filledFormUrl
        isVisible
        status
      }
      openingSurvey21006HC {
        blankFormUrl
        filledFormUrl
        isVisible
        status
      }
      openingSurvey21007HC {
        blankFormUrl
        filledFormUrl
        isVisible
        status
      }
      openingSurvey21009HC {
        blankFormUrl
        filledFormUrl
        isVisible
        status
      }
      openingSurvey21380HC {
        blankFormUrl
        filledFormUrl
        isVisible
        status
      }
      openingSurvey21381HC {
        blankFormUrl
        filledFormUrl
        isVisible
        status
      }
      openingSurvey90HC {
        blankFormUrl
        filledFormUrl
        isVisible
        status
      }
      assetTransfering91 {
        blankFormUrl
        filledFormUrl
        isVisible
        status
      }
      assetTransfering92 {
        blankFormUrl
        filledFormUrl
        isVisible
        status
      }
      openingSurvey94HC {
        blankFormUrl
        filledFormUrl
        isVisible
        status
      }
      openingSurvey941HC {
        blankFormUrl
        filledFormUrl
        isVisible
        status
      }
      openingSurvey100HC {
        blankFormUrl
        filledFormUrl
        isVisible
        status
      }
      openingSurvey1001HC {
        blankFormUrl
        filledFormUrl
        isVisible
        status
      }
      assetTransfering101 {
        blankFormUrl
        filledFormUrl
        isVisible
        status
      }
      assetTransfering102 {
        blankFormUrl
        filledFormUrl
        isVisible
        status
      }
      openingSurvey110HC {
        blankFormUrl
        filledFormUrl
        isVisible
        status
      }
      openingSurvey120HC {
        blankFormUrl
        filledFormUrl
        isVisible
        status
      }
      assetTransfering121A {
        blankFormUrl
        filledFormUrl
        isVisible
        status
      }
      openingSurvey122HC {
        blankFormUrl
        filledFormUrl
        isVisible
        status
      }
      openingSurvey10452HC {
        blankFormUrl
        filledFormUrl
        isVisible
        status
      }
      openingSurvey10611HC {
        blankFormUrl
        filledFormUrl
        isVisible
        status
      }
      openingSurvey11058HC {
        blankFormUrl
        filledFormUrl
        isVisible
        status
      }
      openingSurvey11059HC {
        blankFormUrl
        filledFormUrl
        isVisible
        status
      }
      openingSurvey11060HC {
        blankFormUrl
        filledFormUrl
        isVisible
        status
      }
      openingSurvey11061HC {
        blankFormUrl
        filledFormUrl
        isVisible
        status
      }
      openingSurvey20412HC {
        blankFormUrl
        filledFormUrl
        isVisible
        status
      }
      openingSurvey140HC {
        blankFormUrl
        filledFormUrl
        status
      }
      openingSurvey1401HC {
        blankFormUrl
        filledFormUrl
        status
      }
      openingSurvey141HC {
        blankFormUrl
        filledFormUrl
        status
      }
      openingSurvey142HC {
        blankFormUrl
        filledFormUrl
        status
      }
      openingSurvey143HC {
        blankFormUrl
        filledFormUrl
        status
      }
      openingSurvey144HC {
        blankFormUrl
        filledFormUrl
        status
      }
      openingSurvey290HC {
        blankFormUrl
        filledFormUrl
        status
      }
      openingSurvey291HC {
        blankFormUrl
        filledFormUrl
        status
      }
      openingSurvey292HC {
        blankFormUrl
        filledFormUrl
        status
      }
      openingSurvey293HC {
        blankFormUrl
        filledFormUrl
        status
      }
      openingSurvey294HC {
        blankFormUrl
        filledFormUrl
        status
      }
      openingSurvey45ConfHC {
        blankFormUrl
        filledFormUrl
        status
      }
      openingSurvey10403HC {
        blankFormUrl
        filledFormUrl
        status
      }
      openingSurvey10404HC {
        blankFormUrl
        filledFormUrl
        status
      }
      openingSurvey11210HC {
        blankFormUrl
        filledFormUrl
        status
      }
      openingSurvey11400HC {
        blankFormUrl
        filledFormUrl
        status
      }
      openingSurvey11554HC {
        blankFormUrl
        filledFormUrl
        status
      }
      openingSurvey11555HC {
        blankFormUrl
        filledFormUrl
        status
      }
      openingSurvey11680HC {
        blankFormUrl
        filledFormUrl
        status
      }
      openingSurvey11681HC {
        blankFormUrl
        filledFormUrl
        status
      }
      openingSurvey1293HC {
        blankFormUrl
        filledFormUrl
        status
      }
      openingSurvey1294HC {
        blankFormUrl
        filledFormUrl
        status
      }
      openingSurvey20009HC {
        blankFormUrl
        filledFormUrl
        status
      }
      openingSurvey20010HC {
        blankFormUrl
        filledFormUrl
        status
      }
      openingSurvey20011HC {
        blankFormUrl
        filledFormUrl
        status
      }
      openingSurvey20013HC {
        blankFormUrl
        filledFormUrl
        status
      }
      openingSurvey20020HC {
        blankFormUrl
        filledFormUrl
        status
      }
      openingSurvey20021HC {
        blankFormUrl
        filledFormUrl
        status
      }
      openingSurvey20030HC {
        blankFormUrl
        filledFormUrl
        status
      }
      openingSurvey20031HC {
        blankFormUrl
        filledFormUrl
        status
      }
      openingSurvey20040HC {
        blankFormUrl
        filledFormUrl
        status
      }
      openingSurvey20047HC {
        blankFormUrl
        filledFormUrl
        status
      }
      openingSurvey20060HC {
        blankFormUrl
        filledFormUrl
        status
      }
      openingSurvey20075HC {
        blankFormUrl
        filledFormUrl
        status
      }
      openingSurvey20095HC {
        blankFormUrl
        filledFormUrl
        status
      }
      openingSurvey20192HC {
        blankFormUrl
        filledFormUrl
        status
      }
      openingSurvey20200HC {
        blankFormUrl
        filledFormUrl
        status
      }
      openingSurvey20300HC {
        blankFormUrl
        filledFormUrl
        status
      }
      openingSurvey20310HC {
        blankFormUrl
        filledFormUrl
        status
      }
      openingSurvey20416HC {
        blankFormUrl
        filledFormUrl
        status
      }
      openingSurvey20500HC {
        blankFormUrl
        filledFormUrl
        status
      }
      openingSurvey20501HC {
        blankFormUrl
        filledFormUrl
        status
      }
      openingSurvey23000HC {
        blankFormUrl
        filledFormUrl
        status
      }
      openingSurvey23001HC {
        blankFormUrl
        filledFormUrl
        status
      }
      openingSurvey23123HC {
        blankFormUrl
        filledFormUrl
        status
      }
      openingSurvey245HC {
        blankFormUrl
        filledFormUrl
        status
      }
      openingSurvey27000HC {
        blankFormUrl
        filledFormUrl
        status
      }
      openingSurvey24500HC {
        blankFormUrl
        filledFormUrl
        status
      }
    }
  }
`;

export const ALL_LEGAL_FORM_DATA_FETCH = `
query($id: String!){
  legalForms(id:$id ){


      openingSurveye20w{
           blankFormUrl
            filledFormUrl
             isVisible
              status
      }
      openingSurveye20{
          blankFormUrl
            filledFormUrl
             isVisible
              status
      }

      openingSurvey20p{
          blankFormUrl
            filledFormUrl
             isVisible
              status
      }
      accountingSurvey1w{
           blankFormUrl
            filledFormUrl
             isVisible
              status
         }

         accountingSurvey1we{
           blankFormUrl
            filledFormUrl
             isVisible
              status
         }


         accountingSurvey1s{
           blankFormUrl
            filledFormUrl
             isVisible
              status

         }

        accountingSurvey72{
             blankFormUrl
              filledFormUrl
               isVisible
                status

        }

      accountingSurvey132{
             blankFormUrl
              filledFormUrl
               isVisible
                status
          }


      accountingSurvey130B{
             blankFormUrl
              filledFormUrl
               isVisible
                status

         }

      accountingSurvey134{
          blankFormUrl
              filledFormUrl
               isVisible
                status
      }

      accountingSurvey136A{
        blankFormUrl
              filledFormUrl
               isVisible
                status
     }

      accountingSurveyE136A{
        blankFormUrl
              filledFormUrl
               isVisible
                status
     }

      accountingSurveyE136AE{
        blankFormUrl
              filledFormUrl
               isVisible
                status
     }

      accountingSurvey135{
          blankFormUrl
              filledFormUrl
               isVisible
                status
      }

      accountingSurvey137A{
             blankFormUrl
              filledFormUrl
               isVisible
                status
        }

      accountingSurvey139{
            blankFormUrl
              filledFormUrl
               isVisible
                status
        }

      accountingSurvey131 {
       blankFormUrl
              filledFormUrl
               isVisible
                status
    }

      accountingSurvey1CC{
         blankFormUrl
              filledFormUrl
               isVisible
                status
    }

      accountingSurvey130{
          blankFormUrl
              filledFormUrl
               isVisible
                status
    }

    accountingSurveyE130{
        blankFormUrl
              filledFormUrl
               isVisible
                status
    }

    accountingSurveyE130E{
        blankFormUrl
              filledFormUrl
               isVisible
                status
    }

  openingSurvey1V{
   blankFormUrl
     filledFormUrl
     isVisible
     status
}
      openingSurvey24{
  blankFormUrl
 filledFormUrl
  isVisible
   status
}
    openingSurvey22R{
      blankFormUrl
     filledFormUrl
      isVisible
       status
    }
      inventorySurvey110A{
      blankFormUrl
        filledFormUrl
        isVisible
        status
    }

    inventorySurveyE110A{
       blankFormUrl
        filledFormUrl
        isVisible
        status
    }

    inventorySurveyE110AE{
       blankFormUrl
        filledFormUrl
        isVisible
        status
    }
      openingSurvey71{
          blankFormUrl
         filledFormUrl
         isVisible
         status
    }
    openingSurveyE71{
     blankFormUrl
     filledFormUrl
     isVisible
     status
}
openingSurveyE71E{
     blankFormUrl
     filledFormUrl
     isVisible
     status
}
      openingSurvey70A{
         blankFormUrl
         filledFormUrl
         isVisible
         status
      }
      openingSurvey70{
           blankFormUrl
        filledFormUrl
        isVisible
        status

      }

      openingSurvey62{
         blankFormUrl
        filledFormUrl
        isVisible
        status
    }
      openingSurvey63{
           blankFormUrl
        filledFormUrl
        isVisible
        status
          
      }
      openingSurvey62
      {
          blankFormUrl
        filledFormUrl
        isVisible
        status
      }
      openingSurveyE1E{
      blankFormUrl
     filledFormUrl
     isVisible
     status
  }

      openingSurvey1E{
          blankFormUrl
         filledFormUrl
         isVisible
         status
          
      }
      openingSurvey1C{
          blankFormUrl
         filledFormUrl
         isVisible
         status
      }
      openingSurvey30B{
     blankFormUrl
     filledFormUrl
     isVisible
     status
     }
     openingSurveyE30B{
         blankFormUrl
     filledFormUrl
     isVisible
     status
     }
     openingSurveyE30BE{
         blankFormUrl
     filledFormUrl
     isVisible
     status
     }

      openingSurvey22{
          blankFormUrl
         filledFormUrl
          isVisible
           status
                          
    }

      openingSurvey20{
          blankFormUrl
     filledFormUrl
     isVisible
     status
     }

     openingSurvey1V{
        blankFormUrl
         filledFormUrl
         isVisible
         status
   }

   openingSurvey6b{
   blankFormUrl
        filledFormUrl
        isVisible
        status
   }

     openingSurveyE6B{
   blankFormUrl
        filledFormUrl
        isVisible
        status
   }

   openingSurveyE6BE{
   blankFormUrl
        filledFormUrl
        isVisible
        status
   }
   
      openingSurvey45{
          blankFormUrl
     filledFormUrl
     isVisible
     status
   }

      openingSurveyE30A{
          blankFormUrl
 filledFormUrl
  isVisible
   status
                     
   }

   openingSurvey30A{
       blankFormUrl
 filledFormUrl
  isVisible
   status
   }

   openingSurveyE30AE{
       blankFormUrl
 filledFormUrl
  isVisible
   status
   }

   openingSurveyE30A{
       blankFormUrl
 filledFormUrl
  isVisible
   status
   }

      openingSurvey40A{
          blankFormUrl
         filledFormUrl
          isVisible
           status
   }

      openingSurvey23{
         blankFormUrl
 filledFormUrl
  isVisible
   status
  }
   openingSurvey23E{
         blankFormUrl
 filledFormUrl
  isVisible
   status
  }
      openingSurvey43A{
        blankFormUrl
         filledFormUrl
         isVisible
         status
  }
     openingSurvey21 {
        blankFormUrl
     filledFormUrl
     isVisible
     status
    }
      openingSurvey42{
           blankFormUrl
            filledFormUrl
             isVisible
              status
  }
   openingSurvey42e{
           blankFormUrl
            filledFormUrl
             isVisible
              status
  }
   inventorySurvey60{
       blankFormUrl
        filledFormUrl
        isVisible
        status   
 }

 inventorySurveyE60E{
     blankFormUrl
        filledFormUrl
        isVisible
        status
 }
 inventorySurvey110A{
       blankFormUrl
        filledFormUrl
        isVisible
        status
    }
    inventorySurveyE110A{
       blankFormUrl
        filledFormUrl
        isVisible
        status
    }

    inventorySurveyE110AE{
       blankFormUrl
        filledFormUrl
        isVisible
        status
    }

 inventorySurvey90{
         blankFormUrl
        filledFormUrl
        isVisible
        status
     }

     inventorySurveyE60{
     blankFormUrl
        filledFormUrl
        isVisible
        status
 }

 inventorySurveyE60W{
     blankFormUrl
        filledFormUrl
        isVisible
        status
 }

 inventorySurveyE60E{
     blankFormUrl
        filledFormUrl
        isVisible
        status
 }


     openingSurvey10{
          blankFormUrl
     filledFormUrl
     isVisible
     status
        }

      openingSurvey44{
          blankFormUrl
         filledFormUrl
         isVisible
         status
     }

     openingSurvey44E{
          blankFormUrl
         filledFormUrl
         isVisible
         status
     }
     openingSurvey45E{
            blankFormUrl
            filledFormUrl
             isVisible
              status
        }

      inventorySurvey61{
   blankFormUrl
        filledFormUrl
        isVisible
        status
 }

    openingSurvey138{
       blankFormUrl
        filledFormUrl
        isVisible
        status
    }
     openingSurveyE138{
        blankFormUrl
        filledFormUrl
        isVisible
        status
    }

    openingSurveyE138E{
        blankFormUrl
        filledFormUrl
        isVisible
        status
    }


    openingSurvey1310{
     blankFormUrl
              filledFormUrl
               isVisible
                status
    }
    assetTransfering90C{
      blankFormUrl
      filledFormUrl
      isVisible
      status
    }
    assetTransferingE90CE{
      blankFormUrl
      filledFormUrl
      isVisible
      status
    }
    assetTransferingE90C{
      blankFormUrl
      filledFormUrl
      isVisible
      status
    }
    assetTransfering90{
      blankFormUrl
      filledFormUrl
      isVisible
      status
    }
     assetTransferingE90{
        blankFormUrl
      filledFormUrl
      isVisible
      status
    }

    assetTransferingE90E{
         blankFormUrl
      filledFormUrl
      isVisible
      status
    }


    assetTransfering91{
      blankFormUrl
      filledFormUrl
      isVisible
      status
    }
    assetTransfering92{
      blankFormUrl
      filledFormUrl
      isVisible
      status
    }
    assetTransfering92E{
      blankFormUrl
      filledFormUrl
      isVisible
      status
    }
    assetTransfering100{
      blankFormUrl
      filledFormUrl
      isVisible
      status
    }
    assetTransferingE100{
      blankFormUrl
      filledFormUrl
      isVisible
      status
    }
    assetTransferingE100E{
      blankFormUrl
      filledFormUrl
      isVisible
      status
    }
    assetTransfering101{
      blankFormUrl
      filledFormUrl
      isVisible
      status
    }
    assetTransfering101E{
      blankFormUrl
      filledFormUrl
      isVisible
      status
    }
    assetTransfering102{
      blankFormUrl
      filledFormUrl
      isVisible
      status
    }
    assetTransfering102E{
      blankFormUrl
      filledFormUrl
      isVisible
      status
    }


    openingSurveyE40{
            blankFormUrl
            filledFormUrl
             isVisible
              status
        }

        openingSurveyE40W{
              blankFormUrl
            filledFormUrl
             isVisible
              status
        }

    accountingSurvey72h{
            blankFormUrl
            filledFormUrl
             isVisible
              status
        }
        accountingSurveyE72e{
            blankFormUrl
            filledFormUrl
             isVisible
              status
        }
        accountingSurveyE72{
             blankFormUrl
            filledFormUrl
             isVisible
              status
        }


    assetTransfering102E{
      blankFormUrl
      filledFormUrl
      isVisible
      status
    }
    assetTransfering9B{
      blankFormUrl
      filledFormUrl
      isVisible
      status
    }
     assetTransferingE9B{
      blankFormUrl
      filledFormUrl
      isVisible
      status
    }
    assetTransferingE9BE{
      blankFormUrl
      filledFormUrl
      isVisible
      status
    }

    assetTransfering120{
      blankFormUrl
      filledFormUrl
      isVisible
      status
    }

    assetTransferingE120{
      blankFormUrl
      filledFormUrl
      isVisible
      status
    }
    assetTransferingE120E{
      blankFormUrl
      filledFormUrl
      isVisible
      status
    }

    assetTransfering121A{
      blankFormUrl
      filledFormUrl
      isVisible
      status
    }
    assetTransfering121AE{
      blankFormUrl
      filledFormUrl
      isVisible
      status
    }
    assetTransfering110B{
      blankFormUrl
      filledFormUrl
      isVisible
      status
    }

       openingSurvey40{
         blankFormUrl
         filledFormUrl
         isVisible
         status
     }
  }
}
`;



export const UPDATE_DOCUMENT = `
mutation($parameter:AttachmentListUpsertInput!,$parameter2:String!,$parameter3:String!) {
    updateDocument(input: $parameter,path:$parameter2,documentKey:$parameter3)
  }
`;



export const FAMILY_TREE_DATA_FETCH = `
query($id: String!){
familyTreeNode2(id: $id) {
    isChildrenPresent
    isFatherMotherPresent
    spouseFamilyTreeMarginTop
    fatherFamilyTreePosition
    motherPosition
    fatherPostion
    isVisible
    isOnlyFatherPresent
  motherFamilyTreePosition
  spouseFamilyTreePosition
    isFatherPresent
    isMotherPresent
     motherDetails{
         initials
                parentId
         addressType
          state
           streetAddress1
            streetAddress2
             zipCode
              city
               country
                county
                 dateOfDeath
                  gender
                   isDeceased
                    isPrimary
                     parentName
                      postalOffice
      }

     fatherDetails{
         initials
                parentId
         addressType
          state
           streetAddress1
            streetAddress2
             zipCode
              city
               country
                county
                 dateOfDeath
                  gender
                   isDeceased
                    isPrimary
                     parentName
                      postalOffice
      }

   id
    parentId
    isChildrenVisible
    isCustodianPresent
    spouseInitials
    relationship
    isSpousePresent
    initials
    isChildMinor
    age
    spouseDetail{
        spouseName
    }
    custodian {
      custodianName
      childrenName
      phoneNumber
      streetAddress1
      streetAddress2
      zipCode
    }
    name
    gender
    phoneNo
    relationship
  }
}
`;


export const Get_TENANT_BY_ID = `
 query getTenantById($id: String!){
  getTenantById(id: $id){
          status
          response
          tenant
          {
       clientId
        extension
         id
          isActive
           isPaid
            tenantId
             tenantName
              validTillDate
              authority
              redirectURL
              
              }
  }
}
`;


export const EXHIBIT_DATA = `
 query exhibitAForMatterAccount($id: String!){
  exhibitAForMatterAccount(id: $id) {

    beginingAmount
    accountTypeData{
        type
        startDate
        endDate
    }
    receiptModel {
      administativeExpenses {
        amount
        category
        date
        description
        subTotal
        total
      }
      attorneyFees {
        amount
        category
        date
        description
        subTotal
        total
      }
      debtClaimsAgainstEstate {
        amount
        category
        date
        description
        subTotal
        total
      }
      fiduciaryFees {
        amount
        category
        date
        description
        subTotal
        total
      }
      newlyDiscoveredIncome {
        amount
        category
        date
        description
        subTotal
        total
      }
      ohioFederalEstateTaxes {
        amount
        category
        date
        description
        subTotal
        total
      }
      otherDistribursements {
        amount
        category
        date
        description
        subTotal
        total
      }
      otherDistributionToBeneficiary {
        amount
        category
        date
        description
        subTotal
        total
      }
      otherReceipts {
        amount
        category
        date
        description
        subTotal
        total
      }
      personalPropertyDistributedInKind {
        amount
        category
        date
        description
        subTotal
        total
      }
      personalPropertyNotSold {
        amount
        category
        date
        description
        subTotal
        total
      }
      proceedFromSalePersonalProperty {
        amount
        category
        date
        description
        subTotal
        total
      }
      proceedFromSaleRealProperty {
        amount
        category
        date
        description
        subTotal
        total
      }
      realPropertyNotSold {
        amount
        category
        date
        description
        subTotal
        total
      }
      realPropertyTransferred {
        amount
        category
        date
        description
        subTotal
        total
      }
    }
    remainingBalance
  }
}
`;

export const Get_ACCOUNTING = `
 query accountingSurvey($id:String!){
  accountSurvey(id:$id)
    {
    disbursements {
      isAdministrationCostAndExpenses
      isAttorneyFees
      isDeptsAndClaimsAgainstEstate
      isFiduciaryFees
      isOhioAndFederalTax
      isOtherDisbursement
      isOtherDistributedToBeneficiaries
      isPersonalPropertyDisctributed
      isRealPropertyTransferred
      attorneyFees {
        amount
        fromDate
        name
        toDate
      }
      costsAndExpenses {
        amount
        date
        description
        docs {
          docExtension
          docUrl
          eTag
          id
          key
          name
          originalName
          size
          typeName
          uploadedOn
          uploadType
        }
      }
      debtsAndClaims {
        amount
        date
        description
        docs {
          docExtension
          docUrl
          eTag
          id
          key
          name
          originalName
          size
          typeName
          uploadedOn
          uploadType
        }
      }
      fiduciaryFees {
        amount
        fromDate
        name
        toDate
      }
      ohioFederalEstateTaxes {
        amount
        date
        description
        docs {
          docExtension
          docUrl
          eTag
          id
          key
          name
          originalName
          size
          typeName
          uploadedOn
          uploadType
        }
      }
      otherDisbursements {
        amount
        date
        recipientName
        docs {
          docExtension
          docUrl
          eTag
          id
          key
          name
          originalName
          size
          typeName
          uploadedOn
          uploadType
        }
      }
      otherDistributionToBeneficiaries {
        amount
        beneficiaries
        date
        docs {
          docExtension
          docUrl
          eTag
          id
          key
          name
          originalName
          size
          typeName
          uploadedOn
          uploadType
        }
      }
      personalPropertyDistributes {
        amount
        beneficiaries
        date
        properties
        docs {
          docExtension
          docUrl
          eTag
          id
          key
          name
          originalName
          size
          typeName
          uploadedOn
          uploadType
        }
      }
      realPropertyTransferreds {
        amount
        beneficiaries
        date
        properties
        docs {
          docExtension
          docUrl
          eTag
          id
          key
          name
          originalName
          size
          typeName
          uploadedOn
          uploadType
        }
      }
    }
    documentKey
    documents {
      docExtension
      docUrl
      eTag
      id
      key
      name
      originalName
      size
      typeName
      uploadedOn
      uploadType
    }
    isTermAndConditionAccepted
    newlyDiscoveredIncomes {
      haveAnyAdditionalIncome
      haveAnyMoreExpenses
      haveAnyMoreProperty
      additionalIncomes {
        amount
        date
        sourceOfIncome
        docs {
          docExtension
          docUrl
          eTag
          id
          key
          name
          originalName
          size
          typeName
          uploadedOn
          uploadType
        }
      }
      moreExpenses {
        amount
        date
        sourceOfIncome
        docs {
          docExtension
          docUrl
          eTag
          id
          key
          name
          originalName
          size
          typeName
          uploadedOn
          uploadType
        }
      }
      moreProperty {
        amount
        date
        sourceOfIncome
        docs {
          docExtension
          docUrl
          eTag
          id
          key
          name
          originalName
          size
          typeName
          uploadedOn
          uploadType
        }
      }
    }
    receipts {
      isIncome
      isNotSoldPersonalProperty
      isNotSoldRealProperty
      isOtherReceipt
      isSoldPersonalProperty
      isSoldRealProperty
      incomeList {
        incomeAmount
        incomeDate
        incomeSource
        isNewAdded
        docs {
          docExtension
          docUrl
          eTag
          id
          key
          name
          originalName
          size
          typeName
          uploadedOn
          uploadType
        }
      }
      notSoldPersonalProperties {
        amount
        description
        isNewAdded
        property
        soldDate
        propertyDocs {
          docExtension
          docUrl
          eTag
          id
          key
          name
          originalName
          size
          typeName
          uploadedOn
          uploadType
        }
      }
      notSoldRealProperties {
        amount
        description
        isNewAdded
        property
        soldDate
        propertyDocs {
          docExtension
          docUrl
          eTag
          id
          key
          name
          originalName
          size
          typeName
          uploadedOn
          uploadType
        }
      }
      receiptData {
        isNewAdded
        receiptAmount
        receiptDate
        receiptName
        docs {
          docExtension
          docUrl
          eTag
          id
          key
          name
          originalName
          size
          typeName
          uploadedOn
          uploadType
        }
      }
     
      soldPersonalProperties {
        amount
        description
        isNewAdded
        property
        soldDate
        propertyDocs {
          docExtension
          docUrl
          eTag
          id
          key
          name
          originalName
          size
          typeName
          uploadedOn
          uploadType
        }
      }
      soldRealProperties {
        amount
        description
        isNewAdded
        property
        soldDate
        propertyDocs {
          docExtension
          docUrl
          eTag
          id
          key
          name
          originalName
          size
          typeName
          uploadedOn
          uploadType
        }
      }
    }
    userInterview {
      noticeOfHearingOnAccountData
      {
      noticeOfHearingOnAccountList
      noticeOfHearingOnDate
      noticeOfHearingOnTime
      }
      anyBeneficiaryNameWhoseUnkonwAddress
      anyReimbursementForCost
      attorneyFeeInTheAmount
      beginingBalance
      beneficialInterest
      beneficiaryListOfSpecificBequest
      beneficiaryListOfSpecificBequestPerson
      beneficiaryNameWhoseUnkonwAddress
      costsForReimbursement
      fiduciaryHasReviewedTheDocketOfCase
      hasBeginingBalance
      isRemainingBalanceInFiduciaryHandAuto
      hasReviewAllClaimByTrustee
      haveCertificateOfTerminationAttorneyFee
      haveCertificateOfTerminationFiduciaryFee
      isAccountProviouslyFilled
      paidStatutoryFiduciaryFee
      paidStatutoryFiduciaryFeeInTheSumOf
      paidToCounselOfRecordAmountForAttorney
      paidToCounselOfRecordAmountForFiduciary
      paidToCounselOfRecordForAttorney
      paidToCounselOfRecordForFiduciary
      remainingBalanceInFiduciaryHand
      waivedByCounselOfRecordForAttorney
      waivedByCounselOfRecordForFiduciary
      waiverPersonList
      haveCertificateOfTerminationAttorneyFee 
      waivedByCounselOfRecordForAttorney 
      paidToCounselOfRecordForAttorney 
      paidToCounselOfRecordAmountForAttorney
      haveCertificateOfTerminationFiduciaryFee
      waivedByCounselOfRecordForFiduciary 
      paidToCounselOfRecordForFiduciary 
      paidToCounselOfRecordAmountForFiduciary
      accountPreviouslyFilleds {
        attorneyFee
        fiduciaryFee
        filledDate
        filledFrom
        filledTo
      }
      fiduciaryAccountPeriods {
        accountServedFrom
        accountServedTo
        accountTypes
      }
      reimbursementForCosts {
        amount
        fromDate
        toDate
      }
       noticeOfHearingOnAccountData
        {
        noticeOfHearingOnAccountList
        noticeOfHearingOnDate
        noticeOfHearingOnTime
        }
      legateesDeviseesHeirs
    }
    
  }

}
`;

export const CHECK_FOR_TENANT_USER = `
query($emailId: String!,$tenantId:String!){
checkForTenantsUsersByEmail(emailId:$emailId,tenantId: $tenantId)

}
`;


export const ORGANIZATION_QUERY_FETCH = `
query{
  attorneyList{
    nodes{
      registrationNo
      id
      iid
    }
  }
    
}
`;

export const GET_DOWNLOAD_LEGAL_FORM_QUERY_FETCH = `
query($formNameUrls: [String!]!,$id:String!){
downloadLegalFormUI(formNameUrls:$formNameUrls,id: $id){
legalFormName
legalFormUrl
}
}
`;

export const GET_TENANT_BY_EMAILID_QUERY_FETCH = `
query($emailId: String!){
tenantsByEmail(emailId:$emailId){
      status
   }
}
`;

export const GET_GUARDIANSHIP_FETCH = `
  query {
    guardianshipList {
      nodes {
        
        accountingSurveyFillingDate
        guardianshipId
        type
        guardianshipType
        id
        iid
        inventorySurveyFillingDate
        isArchive
        judgeId
        key
        matterName
        
        openingSurveyFillingDate
        attorneyName
        attorneyId
        stage
        stageStatus
        status
        tenantId
        typeName
        uploadedOn
        caseNumber
        
        client {
          city
          title
          zipCode
          country
          emailAddress
          firstName
          lastName
          middleName
          primaryPhoneNumber
          state
          streetAddress
          suffix
          county
        }
        county
        courtId
        courtName
        createdOn
        dateOfBirth
        dateOfDeath
      }
    }
  }
`;

export const GET_GUARD_MATTER_BY_ID = `
  query($id: String!) {
    guardianshipById(id: $id) {
      guardianshipType
      type
      accountingSurveyFillingDate
      guardianshipId
      id
      iid
      inventorySurveyFillingDate
      isArchive
      judgeId
      judgeName
      key
      matterName
      
      openingSurveyFillingDate
      attorneyName
      attorneyId
      stage
      stageStatus
      status
      tenantId
      typeName
      uploadedOn
      caseNumber
      
      client {
        city
        title
        zipCode
        country
        emailAddress
        firstName
        lastName
        middleName
        primaryPhoneNumber
        state
        streetAddress
        suffix
        county
      }
      postOffice
      county
      courtId
      courtName
      createdOn
      dateOfBirth
      dateOfDeath
      isEmergency
      isInterim
      isLimited
      wardAddress {
        firstName
        lastName
        middleName
        primaryPhoneNumber
        emailAddress
        streetAddress
        city
        state
        country
        zipCode
        county
      }
     }
  }
`;


export const GET_OPENING_SURVEY_BY_ID = `
 query GetMatterById($id: String!){
  mattersById(id: $id){
      openingSurvey {
          inventorySurveyFillingDate
        decedentAssets {
          additionalBond
          anyExpectedMoney
          anyInvestments
          anyJointBankAccount
          anyLifeInsurancePolicies
          anyOwnBusiness
          anyPaidVehical
          anyRealEstate
          anyUncashedChecks
          anyValuableProperty
          vehicalUserInterview {
            anySpecialAllegation
            beforeExpirationSale
            beneficiaries
            propertyNotPerishable
            specialAllegationText
            spouseConsentToSale
            spouseDoesNotConsentToSale
          }

          distributionInKindUserInterview {
            areDebtsPaidOrSecured
            areAssetsSufficientForDebts
            allInterestedPersonsConsented
            allInterestedPersonsNotConsented
            consents
            satisfyAllowanceForSupport
            includeMinorChildren
            includeSurvivingSpouse
            includeMinorChildren
            consentBySurvivingSpouse
            specificMonetaryShareDue
            propertyValueDistributedToSpouse
            probateAssetsPreviouslyReceived
            remainingSpecificMonetaryShare
            noticeOfHearingPersons {
              name
              streetAddress
              city
              state
              county
              zip
              relationship
              county
            }
            hearingDate
            hearingTime
          }
          propertySaleLocations {
            authorizedPropertySoldDate
            authorizedPropertySoldTime
            saleStreetAddress
            saleCity
            saleCounty
            saleState
            saleZipCode
          
              
              saleStreetAddress
              saleCity
              saleCounty
              saleState
              saleZipCode
            }
          vehicalDetails {
            appraised
            assetTransferringStatus
            blueBook
            isDrafted
            bodyType
            color
            condition
            isLowestValuedVehical
            isVehicleTransferredToSpouse
            length
            make
            mileage
            model
            savedFrom
            serialNo
            soldTransferStatus
            titleNo
            type
            year
            salePending {
              isDescribedInNoticeOfSale
              purchaseValue
              purchaserName
              soldDateAs92Form
              soldTimeAs92Form
            }
            soldDistribution {
              price
              payment
              saleMethod
            }
            soldTransferAttachments {
              docExtension
              docUrl
              eTag
              id
              key
              name
              originalName
              size
              typeName
              uploadedOn
              uploadType
            }
            soldTransferUsers {
              actualValue
              city
              county
              phoneNumber
              soldValue
              state
              streetAddress
              userName
              zipCode
            }
            vehicalAttachments {
              docExtension
              docUrl
              eTag
              id
              key
              name
              originalName
              size
              typeName
              uploadedOn
              uploadType
            }
            
            vehicleAssetTransferring {
                entitlement
              description
              distributee {
                 relationship
                city
                country
                firstName
                lastName
                middleName
                prefix
                state
                streetAddress
                zipCode
              }
            }
          }
          bankDetails {
            accountNo
            bankBalance
            bankName
            isDrafted
            assetTransferringStatus
            savedFrom

            soldTransferStatus
assetTransferringStatus
bankAssetTransferring {
    entitlement
  description
  distributee {
     relationship
    city
    country
    firstName
    lastName
    middleName
    prefix
    state
    streetAddress
    zipCode
  }
}

            salePending {
              isDescribedInNoticeOfSale
              purchaseValue
              purchaserName
              soldDateAs92Form
              soldTimeAs92Form
            }
            soldDistribution {
              price
              payment
              saleMethod
            }
            soldTransferStatus
            soldTransferAttachments {
              docExtension
              docUrl
              eTag
              id
              key
              name
              originalName
              size
              typeName
              uploadedOn
              uploadType
            }
            soldTransferUsers {
              actualValue
              city
              county
              phoneNumber
              soldValue
              state
              streetAddress
              userName
              zipCode
            }
          }
          expectedMoneyDetails {
            caseName
            isDrafted
            expectedAmount
            expectedDate
            assetTransferringStatus
            savedFrom
            

            salePending {
              isDescribedInNoticeOfSale
              purchaseValue
              purchaserName
              soldDateAs92Form
              soldTimeAs92Form
            }
            soldDistribution {
              price
              payment
              saleMethod
            }
            soldTransferStatus
            soldTransferAttachments {
              docExtension
              docUrl
              eTag
              id
              key
              name
              originalName
              size
              typeName
              uploadedOn
              uploadType
            }
            soldTransferUsers {
              actualValue
              city
              county
              phoneNumber
              soldValue
              state
              streetAddress
              userName
              zipCode
            }
          }
          investmentDetails {
            accountNumber
            currentValue
            isDrafted
            investmentName
            assetTransferringStatus
            numberOfStocks
            perUnitValue
            soldTransferStatus
                      assetTransferringStatus
                       investmentAssetTransferring{
    entitlement
  description
  distributee {
     relationship
    city
    country
    firstName
    lastName
    middleName
    prefix
    state
    streetAddress
    zipCode
  }
}
            
            salePending {
              isDescribedInNoticeOfSale
              purchaseValue
              purchaserName
              soldDateAs92Form
              soldTimeAs92Form
            }
            soldDistribution {
              price
              payment
              saleMethod
            }
            savedFrom
            soldTransferStatus
            valueAtTheOfDeath
            soldTransferAttachments {
              docExtension
              docUrl
              eTag
              id
              key
              name
              originalName
              size
              typeName
              uploadedOn
              uploadType
            }
            soldTransferUsers {
              actualValue
              city
              county
              phoneNumber
              soldValue
              state
              streetAddress
              userName
              zipCode
            }
          }
          isNonRentalIncome
          lifeInsurancePolicies {
              assetTransferringStatus
              soldTransferStatus
              isDrafted
              lifeInsurancePolicyAssetTransferring{
    entitlement
  description
  distributee {
     relationship
    city
    country
    firstName
    lastName
    middleName
    prefix
    state
    streetAddress
    zipCode
  }
}
            beneficiaryName
            benefitValue
            policyName
            assetTransferringStatus
            salePending {
              isDescribedInNoticeOfSale
              purchaseValue
              purchaserName
              soldDateAs92Form
              soldTimeAs92Form
            }
            soldDistribution {
              price
              payment
              saleMethod
            }
            savedFrom
            soldTransferStatus
            soldTransferAttachments {
              docExtension
              docUrl
              eTag
              id
              key
              name
              originalName
              size
              typeName
              uploadedOn
              uploadType
            }
            soldTransferUsers {
              actualValue
              city
              county
              phoneNumber
              soldValue
              state
              streetAddress
              userName
              zipCode
            }
          }
          nonRentalIncomes {
            amount
            frequency
            isDrafted
            incomeSource
            assetTransferringStatus
            salePending {
              isDescribedInNoticeOfSale
              purchaseValue
              purchaserName
              soldDateAs92Form
              soldTimeAs92Form
            }
            soldDistribution {
              price
              payment
              saleMethod
            }
            savedFrom
            soldTransferStatus
            soldTransferAttachments {
              docExtension
              docUrl
              eTag
              id
              key
              name
              originalName
              size
              typeName
              uploadedOn
              uploadType
            }
            soldTransferUsers {
              actualValue
              city
              county
              phoneNumber
              soldValue
              state
              streetAddress
              userName
              zipCode
            }
          }
          ownBusinessDetails {
            businessName
            businessType
            isDrafted
            coOwners
            assetTransferringStatus
                      soldTransferStatus
                       ownBusinessAssetTransferring{
                         description
                          distributee{
 relationship
city
country
firstName
lastName
middleName
prefix
state
streetAddress
zipCode
                          }
                           entitlement
                       }
            salePending {
              isDescribedInNoticeOfSale
              purchaseValue
              purchaserName
              soldDateAs92Form
              soldTimeAs92Form
            }
            soldDistribution {
              price
              payment
              saleMethod
            }
            savedFrom
            soldTransferStatus
            value
            soldTransferAttachments {
              docExtension
              docUrl
              eTag
              id
              key
              name
              originalName
              size
              typeName
              uploadedOn
              uploadType
            }
            soldTransferUsers {
              actualValue
              city
              county
              phoneNumber
              soldValue
              state
              streetAddress
              userName
              zipCode
            }
          }
          realEstates {
              realAssetAttachments {
  docExtension
  docUrl
  eTag
  id
  key
  name
  originalName
  size
  typeName
  uploadedOn
  uploadType
}
            addressType
            appraised
            isDrafted
            city
            country
            county
            discription
            instrumentNo
            isPrimary
            parcelNo
            postalOffice
            propertyType
            savedFrom
            assetTransferringStatus
            transferNo
            realEstateTransfer {
              haveWillAdmittedToProbate
              willAdmittedToProbateOn
              debtsPaidOrSecured
              sufficientAssetsToPayDebts
              estateInsolventTransferForSupport
              isApplicantAppointedByCourt
              applicantAppointedByCourtOn
              executorFailedToFileBeforeDischarge
              applicantExecutorInAnotherState
              transferSubjectToWrittenContract
              noAdministrationOrContemplated
              transferPursuantToWill
              transferPursuantToStatutes
              transferPursuantToSummaryRelease
              haveRealPropertyTrasnferred
              transferredAmount
              haveElectionExercised
              haveFiledDisclaimer
              isTransferInterestInMentionHouse
              interestInMentionHouse
              interestInHouseholdGoods
              interestInFarmLand
              decedentShare
              remainingBalanceOfMonetaryShare
            }
            transferees {
              city
              county
              name
              percentage
              fraction
              state
              streetAddress
              zipCode
            }
            salePending {
              isDescribedInNoticeOfSale
              purchaseValue
              purchaserName
              soldDateAs92Form
              soldTimeAs92Form
            }
            soldDistribution {
              price
              payment
              saleMethod
            }
            soldTransferStatus
            state
            streetAddress1
            streetAddress2
            value
            zipCode
            soldTransferAttachments {
              docExtension
              docUrl
              eTag
              id
              key
              name
              originalName
              size
              typeName
              uploadedOn
              uploadType
            }
            soldTransferUsers {
              actualValue
              city
              county
              phoneNumber
              soldValue
              state
              streetAddress
              userName
              zipCode
            }
          }
          uncashedCheckDetails {
            amount
            payerName
            isDrafted
            assetTransferringStatus
            salePending {
              isDescribedInNoticeOfSale
              purchaseValue
              purchaserName
              soldDateAs92Form
              soldTimeAs92Form
            }
            soldDistribution {
              price
              payment
              saleMethod
            }
            savedFrom
            soldTransferStatus
            soldTransferAttachments {
              docExtension
              docUrl
              eTag
              id
              key
              name
              originalName
              size
              typeName
              uploadedOn
              uploadType
            }
            soldTransferUsers {
              actualValue
              city
              county
              phoneNumber
              soldValue
              state
              streetAddress
              userName
              zipCode
            }
          }
          valuablePersonalProperties {
            appraised
            isDrafted
            propertyName
            propertyValue
             assetTransferringStatus
                      soldTransferStatus
                       valuablePersonalTransferring{
                          description
                           distributee{
                              relationship
city
country
firstName
lastName
middleName
prefix
state
streetAddress
zipCode
                           }
                            entitlement

                       }

            salePending {
              isDescribedInNoticeOfSale
              purchaseValue
              purchaserName
              soldDateAs92Form
              soldTimeAs92Form
            }
            soldDistribution {
              price
              payment
              saleMethod
            }
            savedFrom
            soldTransferStatus
            soldTransferAttachments {
              docExtension
              docUrl
              eTag
              id
              key
              name
              originalName
              size
              typeName
              uploadedOn
              uploadType
            }
            soldTransferUsers {
              actualValue
              city
              county
              phoneNumber
              soldValue
              state
              streetAddress
              userName
              zipCode
            }
          }
        }
        decedentContactInformation {
          company
          dateOfBirth
          firstName
          lastName
          middleName
          prefix
          ssNumber
          photoIdDocuments{
              key
              docExtension
              docUrl
              name
              typeName
              uploadType
              id
            }
          addresses {
            addressType
            city
            country
            county
            isPrimary
            postalOffice
            state
            streetAddress1
            streetAddress2
            zipCode
          }
          emails {
            emailAddress
            isPrimary
            type
          }
          phoneNumbers {
            isPrimary
            phoneNumber
            type
          }
        }
        decedentHeir {
          anyChildren
          anyCustodian
          anyNonFamilyMember
          isMarried
          custodians {
            addressType
            childrenName
            city
            country
            county
            custodianName
            isPrimary
            phoneNumber
            postalOffice
            state
            streetAddress1
            streetAddress2
            zipCode
            relationship
          }
          childrens {
             isCharitableTrust
            openingSurveyWaiver
{
                isWaiverOfNotice
                 isWaiverOfRightToAdminister
                 isWaiverOfNoticeOfProbateWill
                 isDecedentLeaveAWill
                 }
            addressType
            childrenName
            city
            country
            county
            dateOfBirth
            isFamilyMember
            isBenefiaciary
            isChildOfSpouse
            isDeceased
            isMinor
            isPrimary
            parent
            phoneNo
            postalOffice
            relationship
            state
            streetAddress1
            streetAddress2
            zipCode
          }
          spouseDetails {
            addressType
            city
            country
            county
            dateOfDeath
            isDeceased
            isPrimary
            postalOffice
            spouseName
            state
            streetAddress1
            streetAddress2
            zipCode
          }
        }
        decedentInformation {
          county
          deniedABond
          filedBankruptcy
          lowCreditScore
          ssnNumber
          deathCertificate {
            docExtension
            docUrl
            eTag
            id
            key
            name
            originalName
            size
            typeName
            uploadedOn
            uploadType
          }
          decedentAddress {
            addressType
            city
            country
            county
            isPrimary
            postalOffice
            state
            streetAddress1
            streetAddress2
            zipCode
          }
        }
        documentKey
        documents {
          docExtension
          docUrl
          eTag
          id
          key
          name
          originalName
          size
          typeName
          uploadedOn
          uploadType
        }
        isMoreAssets
        isTermAndConditionAccepted
        openingClientDetails {
          annualRealPropertyRentals
          applicantOweEstate
          didNotLeaveWill
          willAdmissionDate
          doesApplicantOfferAttachedBondInAmountOfAuto
          doesApplicantOfferAttachedBondInAmountOfDefault
          doesApplicantOfferAttachedBondInAmountOfManual
          estateOweApplicant
          evidenceOfNotification
          hasWillAdmittedToProbate
          haveBeenNotified
          haveNotBeenNotified
          isReceivedNoticeOfAdmission
          haveWaivedNoticeOfWill
          hearingOnApplicationAMPM
          hearingOnApplicationDate
          hearingOnApplicationTime
          isApplicantCompanyInOhio
          isApplicantOffersAttachedBondTxt
          isAttachedSupplementalApplication
          isBondDispensedByLaw
          isBondDispensedByWill
          isEntitledTheEntireNetProceedOfEstate
          isListIncludePersons
          isLowestValueVehicle
          isPersonEntitledToAdminister
          isSupplementalApplicationAttached
          isTrustCompanyDulyQualified
          isWillAdmittedToCourt
          personalProperty
          realProperty
          subTotal
          subTotalPersonaltyRentals
          surety
          title
          totalEstimatedEstate
          waiversOfNoticeOfProbateOfWill
          willContainsCharitableTrust
          waiverDetails {
            address
            childrenName
            city
            county
            state
            zipCode
          }
        }
      }
}
}

        `;



export const LEGAL_FORM_BY_NAME_GUARDIANSHIP_DATA_FETCH = `
query($formName: String!,$id: String!){
    guardianlegalFormByName(formName: $formName, id:$id ){
         openingSurvey152a{
      filledFormUrl
      status
    }
    openingSurvey160c{
      filledFormUrl
      status
    }
    openingSurvey1e{
      filledFormUrl
      status
    }
    openingSurvey170g{
      filledFormUrl
      status
    }
        }
}
`;


export const LEGAL_FORM_STATUS_GUARDIANSHIP_DATA_FETCH = `
query($id: String!){
    guardianLegalForms(id:$id ){
        openingSurvey152a{
      blankFormUrl
      status
    }
    openingSurvey160c{
        blankFormUrl
      status
    }
    openingSurvey1e{
        blankFormUrl
      status
    }
    openingSurvey170g{
      blankFormUrl
      status
    }
        }
}
`;


export const LEGAL_FORM_GUARDIANSHIP_DATA_FETCH = `
query($formName: String!,$id: String!){
    guardianLegalForms(id:$id ){
        openingSurvey152a{
      blankFormUrl
      filledFormUrl
      status
    }
    openingSurvey160c{
      filledFormUrl
      status
    }
    openingSurvey1e{
      filledFormUrl
      status
    }
    openingSurvey170g{
      filledFormUrl
      status
    }
  }
}
`;

export const CHECK_EMAIL_QUERY = gql`
  query($id: String!) {
    userById(id: $id) {
      username
    }
  }
`;

export const GET_USER_BY_ID = gql`
  query($id: String!) {
    userById(id: $id) {
      tenantId
      tenantName
      tenantSize
      tenantDomain
      tenantAddress
      tenantEmail
      contactInformation
      role
      phoneNumber
      registrationNo
      message
      success
    }
  }
`;
export const GET_Tenant_BY_Email = gql`
  query($id: String!) {
    userById(id: $id) {
      tenantId
      tenantSize
      tenantDomain
      tenantAddress
      tenantEmail
      tenantName
      contactInformation
      phoneNumber
    }
  }
`;

export const GET_CURRENT_USER_PROFILE = gql`
  query($id: String!) {
    userById(id: $id) {
      status
      firstName
      lastName
      userEmail
      userAddress
      userCity
      userState
      state
      userZipCode
      userPhoneNumber
      tenantId
      tenantName
      userId
      role
      attorneyId
      registrationNo
      message
      success
    }
  }
`;

export const GET_USER_SUBSCRIPTION = gql` 
  query{
      getSubscription {
      success
      errorMessage
      item {
        planId
        isTrialExpired
        scheduledPlanId
        scheduledUpgradeDate
        trialEndDate
        userLimit
        endDate
        activeUserCount
      }
    }
  }
`;



export const GET_SIGNED_FORM_LISTING = `
  query fileUploadList($input: SignWellFileRequestInput!) {
    fileUploadList(input: $input) {
      signWellFileUploadInfoList {
        formNumber
        formNo
        id
        lastUpateAt
        title
        fileId
        uploadedBy
        status
        uploadedAt
        receiptList {
          formNumber
          id
          lastUpateAt
          people
          signedBy
          signedByEmail
          status
          uploadedAt
          uploadedBy
          uploadedByEmail
          signingUrl
        }
      }
    }
  }
`;

export const GetRecipientListForSignature = `
  query recipientForSignatureList($input: RecipientEmailRequestModelInput!) {
    recipientForSignatureList(input: $input) {
      recipientEmailLists {
        custodianName
         name
        role
      }
    }
  }
`;

export const DOWNLOAD_FILE_FROM_SIGNWELL = `
  query downloadFileFromSignWell($input: SignWellFileRequestInput!) {
    downloadFileFromSignWell(input: $input)
  }
`;

export const VIEW_FILE_FROM_SIGNWELL = `
  query viewFileFromSignWell($input: SignWellFileRequestInput!) {
    viewFileFromSignWell(input: $input)
  }
`;

export const DOCUMENT_HISTORY_LIST = `
  query documentHistoryList($documentId: String!) {
    documentHistoryList(documentId: $documentId) {
      documentId
      formTitle
      signedCount
      status
      formNumber
      senderList
      history {
        action
        performedBy
        status
        timestamp
        sendTo
        sendToEmail
      }
    }
  }
`;

export const GET_COURT_BY_ZIPCODE = `
  query courtByCounty($input: CourtByCountyInput!) {
    courtByCounty(input: $input) {
      courtId
      courtName
    }
  }
`;

export const CourtByCountyInput = `
  input CourtByCountyInput {
    city: String!
    country: String!
    county: String!
    state: String!
  }
`;














