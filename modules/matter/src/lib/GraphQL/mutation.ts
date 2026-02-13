import { gql } from 'apollo-angular';



export const UPDATE_MATTER = gql`
  mutation($model: MatterEditUpsertInput!) {
    updateMatter(input: $model) {
     iid
    }
  }
`;

export const UPDATE_MATTER_FETCH = `
  mutation($model: MatterEditUpsertInput!) {
    updateMatter(input: $model) {
     iid
    }
  }
`;

export const CREATE_MATTER = gql`
 mutation($model:MatterUpsertInput!) {
     createMatter(input: $model) {
          iid
    }
  }
`;

export const CREATE_MATTER_FETCH = `
 mutation($model:MatterUpsertInput!) {
     createMatter(input: $model) {
          iid
    }
  }
`;

export const CREATE_ATTORNEY_FETCH = `
 mutation($model:AttorneyUpsertInput!) {
  createAttorney(input: $model) {
          iid
    }
  }
`;

export const CREATE_LOCATION_FETCH = `
  mutation($input:LocationUpsertInput!) {
    createLocation(input: $input) {
      iid
    }
  }
`;

export const UPDATE_ATTORNEY_FETCH = `
  mutation($model:AttorneyEditUpsertInput!, $matterData: [MatterDataInput!]) {
    updateAttorney(matterData: $matterData, input: $model) {
      status
      response
    }
  }
`;

export const UPDATE_LOCATION_FETCH = `
  mutation($model:LocationEditUpsertInput!) {
    updateLocation(input: $model) {
      iid
    }
  }
`;

export const UPDATE_ATTORNEY_IN_MATTER_FETCH = `
 mutation($model:MatterDataInput!) {
  updateAttorneyInMatter(input: $model) {
      status
      response
    }
  }
`;


export const CREATE_TENANT_LEADS_FETCH = `
 mutation($model:TenantLeadsUpsertInput!) {
  createTeantLeads(input: $model) {
          id
    }
  }
`;

export const REASSIGN_ATTORNEY = `
  mutation($matterData: [MatterDataInput!]!, $model:AttorneyEditUpsertInput!) {
    updateAttorney(matterData: $matterData, input: $model) {
      status
      response
    }
  }
`;


export const CREATE_TENANT_USERS_FETCH = `
 mutation($model:TenantUsersLogsUpsertInput!) {
  createTenantUser(input:$model){
    id
  }
}
`;


export const UPDATE_TENANT_USERS_FETCH = `
 mutation($model:TenantUserLogsEditUpsertInput!) {
  updateTenantUser(input:$model)

}
`;



export const CREATE_TENANT_FETCH = `
 mutation($input:TenantUpsertInput!){
    createTenant(input:$input){
        id

    }
}
`;

export const CREATE_JUDGE_FETCH = `
  mutation($input: JudgesUpsertInput!) {
    createJudge(input: $input) {
      iid
    }
  }
`;

export const UPDATE_JUDGE_FETCH = `
  mutation($matterData: [MatterDataInput!]!, $model: JudgesEditUpsertInput!) {
    updateJudge(matterData: $matterData, input: $model) {
      status
    }
  }
`;

export const CREATE_COURT_FETCH = `
  mutation($input: CourtUpsertInput!) {
    createCourt(input: $input) {
      iid
    }
  }
`;

export const UPDATE_COURT_FETCH = `
  mutation($matterData: [MatterDataInput!]!, $input: CourtsEditUpsertInput!) {
    updateCourt(matterData: $matterData, input: $input) {
      status
    }
  }
`;

export const CREATE_GUARDIANSHIP_FETCH = `
  mutation($input: GuardianshipUpsertInput!) {
    createGuardianship(input: $input) {
      id
    }
  }
`;

export const UPDATE_GUARDIANSHIP_MATTER = `
  mutation($input: GuardianshipEditUpsertInput!) {
    updateGuardianship(input: $input) {
      guardianshipType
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

export const SAVE_OPENING_SURVERY = `
  mutation($parameter:OpeningSurveyEditUpsertInput!) {
    updateOpeningSurvey(input: $parameter)
  }
`;

export const USER_LOGIN = `
  mutation($user:LoginDetailsInput!) {
    userLogin(user: $user){
      message
      success
      tenantId
      tenantName
      name
      emailId
      tokenGenerated
      role
      userId
    }
  }
`;

export const SEND_OTP_FOR_VERIFICATION = `
  mutation($user: UserOtpDetailsInput!) {
    sendOtpForVerification(user: $user) {
      success
      message
      otpAttempt
    }
  }
`;



export const CHECK_OTP_FOR_VERIFICATION = `
  mutation($user: UserOtpDetailsInput!) {
    checkOtpForVerificationForLogin(user: $user) {
      success
      message
      otpAttempt
      tenantId
      role
      tokenGenerated
      tenantName
      emailId
      userId
      name
    }
  }
`;

export const FORGET_PASSWORD = `
  mutation($user: UserOtpDetailsInput!) {
    forgetPassword(user: $user) {
      success
      message
    }
  }
`;

export const CHECK_FORGET_PASSWORD = `
  mutation ($user: UserOtpDetailsInput!) {
    checkForForgetPassword(user: $user) {
      success
      message
    }
}`;
// Signup
export const CHECK_OTP_FOR_VERIFICATION_FOR_SIGNUP = gql`
    mutation($user: UserOtpDetailsInput!) {
        checkOtpForVerification(user: $user) {
            success
            message
        }
      }
    `;

export const ADD_TENANT_MUTATION = gql`
  mutation addTenant($user: UserModelInput!) {
    addTenant(user: $user) {
      tenantId
      tenantName
      tokenGenerated
      name
      emailId
      message
      success
      role
      userId
    }
  }
`;
// UPDATE_TENANT_MUTATION
export const UPDATE_TENANT_MUTATION = gql`
  mutation updateTenantUser2($user: UserTenantModelsInput!) {
    updateTenantUser2(user: $user) {
      message
      success
    }
  }
`;

// UPDATE_USER_MUTATION
export const UPDATE_USER_MUTATION = gql`
  mutation updateUser($user: UserUpdateModelInput!) {
    updateUser(user: $user) {
       message
       success
       userId
    }
  }
`;

// ADD_BULK_USER_INVITES_MUTATION
export const ADD_BULK_USER_INVITES_MUTATION = `
  mutation addBulkUserInvites($input: BulkUserInviteInput!) {
    addBulkUserInvites(input: $input) {
      success
      message
    }
  }
`;

// ADD_USER_THROUGH_INVITE_MUTATION
export const ADD_USER_THROUGH_INVITE_MUTATION = `
  mutation addUserThroughInvite($user: UserInviteInput!) {
    addUserThroughInvite(user: $user) {
      success
      message
    }
  }
`;

// CREATE_OR_UPDATE_ATTORNEY_MUTATION
export const CREATE_OR_UPDATE_ATTORNEY_MUTATION = `
  mutation createOrUpdateAttorney($matterData: [MatterDataInput!]!, $model: AttorneyEditUpsertInput!) {
    createOrUpdateAttorney(matterData: $matterData, model: $model) {
      response
      status
    }
  }
`;

// CREATE_S3_BUCKET_MUTATION
export const CREATE_S3_BUCKET_MUTATION = `
  mutation createS3Bucket($environment: String!) {
    createS3Bucket(environment: $environment) {
      accessKeyID
    }
  }
`;

// EDIT_PROFILE_MUTATION
export const EDIT_PROFILE_MUTATION = gql`
  mutation editProfile($profileModel: UserProfileModelInput!) {
    editProfile(profileModel: $profileModel) {
      message
      success
    }
  }
`;
export const CHANGE_PASSWORD = gql`
  mutation changePassword($profileModel: UserProfilePasswordModelInput!) {
    changePassword(profileModel: $profileModel) {
      message
      success
    }
  }
`;
export const START_TRIAL_MUTATION = gql`
  mutation startTrial($planId: Int!) {
    startTrial(planId: $planId) {
       planId
      userLimit
      stripeCustomerId
      stripeSubscriptionId
      endDate
    }
  }
`;

export const EDIT_FIRM_LOCATION_MUTATION = `
  mutation editFirmLocation($user: FirmLocationDetailsInput!) {
    editFirmLocation(user: $user) {
      success
      message
    }
  }
`;

export const DELETE_FIRM_LOCATION_MUTATION = `
  mutation deleteFirmLocation($user: FirmLocationDetailsForDeletionInput!) {
    deleteFirmLocation(user: $user) {
      success
      message
    }
  }
`;

export const SAVE_SURVEY_LINK_MUTATION = `
  mutation createSurveyLink($input: SurveyLinkUpsertInput!) {
    createSurveyLink(input: $input) {
     iid
     surveyLinkUrl
     generatedOn
     matterId
    }
  }
`;

export const SEND_ESIGN_INVITATION_MUTATION = `
  mutation uploadFileToOpenSign($input: OpenSignInput!) {
    uploadFileToOpenSign(input: $input) {
      createdAt
      status
      message
    }
  }
`;

export const RESEND_ESIGN_INVITATION_MUTATION = `
  mutation reSendFileToOpenSign($input: OpenSignResendInput!) {
    reSendFileToOpenSign(input: $input) {
      createdAt
      status
      message
    }
  }
`;
export const cancelFileToOpenSign = `
  mutation cancleFileToOpenSign($input: OpenSignResendInput!) {
    cancleFileToOpenSign(input: $input) {
      status
      message
    }
  }
`;

export const SELF_SIGN_MUTATION = `
mutation uploadFileSelfSignToOpenSign($input: OpenSignInput!) {
uploadFileSelfSignToOpenSign(input: $input)
}
`;