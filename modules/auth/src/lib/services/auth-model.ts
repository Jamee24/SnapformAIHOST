// Enum for OTP Purpose Status
export enum OtpPurposeStatus {
  SIGN_IN = 'SIGN_IN',
  SIGN_UP = 'SIGN_UP'
}


// Define response type for sendOtpForVerification mutation
export interface SendOtpResponse {
  sendOtpForVerification: {
    success: boolean;
    message: string;
  };
}

// Define response type for checkOtpForVerification mutation
export interface VerifyOtpResponse {
  checkOtpForVerification: {
    success: boolean;
    message: string;
  };
}

// Define response type for addTenant mutation
export interface AddTenantResponse {
  addTenant: {
    success: boolean;
    message: string;
  };
}




export interface ResendOtpResponse {
  sendOtpForVerification: {
    success: boolean;
    message: string;
  };
}


export interface UserDetailsInSession {
  email: string;
  firstName: string;
  lastName: string;
  password: string;
  matterId: string;
  otp: string;
  otpPurposeStatus: 'SignUp' | 'Login' | 'ForgotPassword'; // union type for safety
  userId: string;
  userName: string;
  verificationId: string;
}
