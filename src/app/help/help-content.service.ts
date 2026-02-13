import { Injectable } from '@angular/core';

export interface HelpArticle {
  title: string;
  summary: string;
  category: string;
  content: string;
}

@Injectable({
  providedIn: 'root'
})
// Exclude a block of code
/* sonar.ignore.start */
export class HelpContentService {
    readonly helpArticles: { [key: string]: HelpArticle } = {
    'article1.html': {
  title: 'How to Create a Matter',
  summary: 'Learn how to create a matter step by step.',
  category: 'matter',
  content: `
    <h2><strong>Create a New Matter</strong></h2>
<p>Follow these simple steps to add a new matter in your system.</p>

<h3><strong>Step 1 – Open the Add Matter Screen</strong></h3>
<p>From the <strong>Home</strong> page or <strong>Matters</strong> section, click <strong>Add Matter</strong>. This opens the Add Matter form where you can enter client and matter details.</p>

<img src="/assets/help/Screenshot1.png" class="help-img">

<hr>

<h3><strong>Step 2 – Enter Client Details</strong></h3>
<p>Fill in the client’s <strong>First Name</strong>, <strong>Last Name</strong>, <strong>Email</strong>, and <strong>Phone Number</strong> (format: (XXX)-XXX-XXXX). You can also add <strong>Middle Name</strong>, <strong>Street Address</strong>, <strong>City</strong>, <strong>State</strong>, <strong>Zip Code</strong>, and optional fields like <strong>County</strong> or <strong>Postal Office</strong>.</p>

<img src="/assets/help/Screenshot2.png" class="help-img">

<hr>

<h3><strong>Step 3 – Add Matter Details</strong></h3>
<p>Provide the <strong>Matter Name</strong> (for example, <em>Estate of John Doe</em>) and a unique <strong>Matter ID</strong>. Select the <strong>Court Name</strong>, <strong>Assigned Attorney</strong>, and <strong>Signing Authority</strong> (<strong>Attorney</strong> or <strong>Fiduciary</strong>).</p>

<img src="/assets/help/Screenshot3.png" class="help-img">

<hr>

<h3><strong>Step 4 – Save or Cancel</strong></h3>
<p>Review your entries, then click <strong>Save</strong> to create the new matter. Select <strong>Cancel</strong> if you do not want to proceed.</p>

<p><strong>Tip:</strong> Fields marked with an asterisk (*) are mandatory.</p>


  `
},

    'article2.html': {
      title: 'How to Send or Fill Survey Forms',
      summary: 'Explains how to send or fill surveys.',
      category: 'survey',
      content: `
        <h2><strong>Survey Overview</strong></h2>

<p>
  Surveys help you gather important details related to a matter in a structured and efficient way. 
  Each survey is designed for a specific purpose, such as collecting client information, 
  listing assets, or recording accounting data.
</p>

<hr>

<h3>Step 1 – Open the Matter</h3>
<p>
  To begin, open the <strong>Matter</strong> you’ve created from your dashboard. 
  Once the matter details page opens, locate the <strong>Surveys</strong> section or tab. 
  Here, you’ll find a list of surveys associated with that particular matter.
</p>

<p>
  <img src="/assets/help/Screenshot5.png"
       alt="Matter details page showing Surveys section"
       style="max-width: 90%; display: block; margin: 24px auto;">
</p>

<hr>

<h3>Step 2 – View the Available Survey Types</h3>
<p>
  You will see several survey types available, each serving a unique role:
</p>

<ul>
  <li><strong>Opening Survey</strong> – Captures initial information</li>
  <li><strong>Inventory Survey</strong> – Lists all assets and belongings</li>
  <li><strong>Newly Discovered Assets</strong> – Records additional assets found later</li>
  <li><strong>Accounting Survey</strong> – Collects financial and accounting details</li>
</ul>

<p>
  <img src="/assets/help/Screenshot7.png"
       alt="Surveys tab displaying different survey types"
       style="max-width: 90%; display: block; margin: 24px auto;">
</p>

<hr>

<h3>Step 3 – Share the Survey</h3>
<p>
  To share the survey with your client, you can either copy the survey link or send it directly through email. If you choose to copy the link, simply click the <strong>Copy Link</strong> button next to the survey and then paste it into a message via text, WhatsApp, or any other communication method you prefer. If you would rather send the survey by email, click the <strong>Send Email</strong> button, enter the recipient’s email address, and press <strong>Send</strong> to deliver the survey link instantly. Both options make it easy for clients to access and complete the form.
</p>

<p>
  <img src="/assets/help/Screenshot6.png"
       alt="Survey sharing options showing Copy Link and Send Email buttons"
       style="max-width: 90%; display: block; margin: 24px auto;">
</p>

<hr>


<h3>Step 4 – Confirm Survey Submission</h3>
<p>
  Once the survey is sent, the client can open the link, complete the form, and submit it. 
  The responses will automatically be linked to the corresponding <strong>Matter</strong>, 
  keeping all data organized in one place.
</p>


      `
    },
    'opening-survey1.html': {
      title: 'Read and Accept Privacy Policy',
      summary: 'Explains how to read and accept the privacy policy.',
      category: 'Opening Survey',
      content: `
        <h2> Privacy Policy</h2>
        <ul>
          <li>Read the Privacy Policy carefully.</li>
          <li>It explains how your information is kept confidential and securely encrypted.</li>
          <li>Click <strong>"Agree & Continue"</strong> to begin.</li>
        </ul>
      `
    },
    'opening-survey2.html': {
      title: 'How to Fill Client Information',
      summary: 'Explains how to fill client information.',
      category: 'Opening Survey',
      content: `
        <h2><strong>Fill Client Information</strong></h2>

<p>
  When creating or updating a matter, you’ll need to enter the client’s personal details 
  to keep their records accurate and complete. This ensures the system has all necessary 
  information for communication, documentation, and eligibility purposes.
</p>

<hr>

<h3>Step 1 – Enter Personal Details</h3>
<p>
  Start by opening the <strong>Client Information</strong> section. 
  Here, you’ll see fields for the client’s <strong>Name</strong> and 
  <strong>Date of Birth</strong>, which help identify the individual accurately 
  within your system.
</p>
<p>
  Then, provide valid contact details, including <strong>Address</strong>, <strong>Email</strong> and 
  <strong>Phone Number</strong>, so your team can communicate with the client easily.
</p>



<hr>


<hr>

<h3>Step 2 – Enter Social Security Number</h3>
<p>
  You will also be asked to enter the client’s <strong>Social Security Number</strong>.  
  This number is used only for <strong>bond eligibility verification</strong> and is 
  handled securely to ensure full confidentiality and compliance with privacy standards.
</p>


<hr>

<h3>Step 3 – Save the Information</h3>
<p>
  After entering all required details, click <strong>Save & Next</strong> to proceed 
  to the next section of the matter creation process. Your information is saved 
  automatically, ensuring nothing is lost as you move between sections.
</p>
<p>
  <img src="/assets/help/Screenshot8.png"
       alt="Client Information form showing Name, Date of Birth, Email, and Phone fields"
       style="max-width: 90%; display: block; margin: 24px auto;">
</p>


      `
    },'opening-survey3.html': {
  title: 'How to Fill Decedent Information',
  summary: 'Explains how to fill Decedent’s Information.',
  category: 'Opening Survey',
  content: `
    <h2><strong>Fill Decedent’s Information</strong></h2>

    <p>
      In this section, you’ll record key details about the decedent to ensure all legal 
      and bond eligibility requirements are properly documented. Accurate information here 
      helps streamline filings and ensures that the case is processed without delays.
    </p>

    <hr>

    <h3>Step 1 – Upload the Death Certificate</h3>
    <p>
      Start by uploading a digital copy of the <strong>Death Certificate</strong>. 
      This document verifies the decedent’s identity and is essential for continuing with 
      estate-related matters. You can attach a scanned file directly from your device for 
      secure storage in the system.
    </p>

    <p>
      <img src="/assets/help/Screenshot9.png"
           alt="Upload field for Death Certificate"
           style="max-width: 90%; display: block; margin: 24px auto;">
    </p>

    <hr>
<h3>Step 2 – Answer Bond Eligibility Questions</h3>
    <p>
      After entering the SSN, answer the bond-related eligibility questions shown on-screen. 
      These may include information such as bankruptcy history, credit score, or other 
      financial background details required for bond consideration. Complete each question 
      carefully to avoid verification delays.
    </p>

    <p>
      <img src="/assets/help/Screenshot_bond_questions.png"
           alt="Bond eligibility questionnaire section"
           style="max-width: 90%; display: block; margin: 24px auto;">
    </p>
    

    <hr>

    <h3>Step 3 – Enter the Decedent’s Social Security Number</h3>
    <p>
      Enter the <strong>Social Security Number (SSN)</strong> of the decedent. 
      This information is used solely for <strong>bond eligibility verification</strong> 
      and is handled confidentially to maintain data privacy and compliance with security 
      standards.
    </p>

    

    <hr>

    <h3>Step 4 – Save & Continue</h3>
    <p>
      Once all required fields are completed, click <strong>Save & Next</strong> to proceed. 
      The information will be securely stored and linked to the active matter, allowing you 
      to move forward with the next step in the process.
    </p>

    <p>
      <img src="/assets/help/Screenshot_ssn.png"
           alt="SSN entry field with confidentiality note"
           style="max-width: 90%; display: block; margin: 24px auto;">
    </p>
  `
},
'opening-survey4.html': {
  title: 'How to Fill Decedent Assets',
  summary: 'Explains how to fill Decedent’s Assets information.',
  category: 'Opening Survey',
  content: `
    <h2><strong>Decedent’s Assets</strong></h2>

    <p>
      This section allows you to record all assets and related financial details for the decedent. 
      Completing these fields ensures a complete and accurate assessment of the estate’s total value 
      and obligations.
    </p>

    <hr>

    <h3>Step 1 – Enter Vehicle Details</h3>
    <p>
      Begin by entering vehicle information if applicable. Include details such as 
      <strong>make</strong>, <strong>model</strong>, <strong>year</strong>, <strong>mileage</strong>, 
      and the <strong>estimated value</strong>. You can also upload supporting documents like the 
      vehicle title or a valuation report.
    </p>

    <p>
      <img src="/assets/help/Screenshot10.png"
           alt="Vehicle details form and upload field"
           style="max-width: 90%; display: block; margin: 24px auto;">
    </p>

    <hr>

    <h3>Step 2 – Add Income Sources</h3>
    <p>
      Next, fill in any sources of <strong>income</strong> such as royalties, annuities, or other 
      recurring payments. These details help maintain a clear record of all incoming funds tied 
      to the estate.
    </p>

    <p>
      <img src="/assets/help/Screenshot11.png"
           alt="Income entry section"
           style="max-width: 90%; display: block; margin: 24px auto;">
    </p>

    <hr>

    <h3>Step 3 – Enter Real Estate & Bank Account Information</h3>
    <p>
      Under <strong>Real Estate</strong>, add property details such as addresses, estimated values, 
      and deed documents.  
      For <strong>Bank Accounts</strong>, list accounts that do not have joint owners or 
      Transfer on Death (TOD) beneficiaries.
    </p>

    <p>
      <img src="/assets/help/Screenshot12.png"
           alt="Real estate and bank account details section"
           style="max-width: 90%; display: block; margin: 24px auto;">
    </p>

    <hr>

    <h3>Step 4 – Add Other Asset Categories</h3>
    <p>
      Continue by entering other asset types including:
    </p>
    <ul>
      <li><strong>Uncashed Checks</strong> – Payer name and amount</li>
      <li><strong>Businesses</strong> – List any owned or co-owned businesses</li>
      <li><strong>Investments</strong> – Stocks, bonds, CDs, etc.</li>
      <li><strong>Life Insurance</strong> – Company, amount, beneficiary details</li>
      <li><strong>Valuable Personal Property</strong> – Jewellery, collectibles, electronics</li>
      <li><strong>Expected Settlements</strong> – Pending payments or settlements</li>
      <li><strong>Financial Obligations</strong> – Amount the applicant owes the estate or vice-versa</li>
    </ul>

    <p>
      <img src="/assets/help/Screenshot13.png"
           alt="Additional assets, investments, and financial obligations section"
           style="max-width: 90%; display: block; margin: 24px auto;">
    </p>

    <hr>

    <h3>Step 5 – Review & Continue</h3>
    <p>
      Once all asset details are completed, review the information for accuracy and completeness. 
      Click <strong>Save & Next</strong> to continue to the next stage of the form. This ensures 
      that all information is properly stored and linked to the matter.
    </p>

   
  `
},
'opening-survey5.html': {
  title: 'How to Fill Heirs (Next of Kin)',
  summary: 'Explains how to fill Heirs (Next of Kin) information.',
  category: 'Opening Survey',
  content: `
    <h2><strong>Fill Heirs (Next of Kin) Information</strong></h2>

    <p>
      In this section, provide key details about the decedent’s next of kin—often referred to as heirs—
      to ensure proper succession and that all eligible relatives are accounted for under Ohio inheritance
      laws. Accurate information here supports compliance with state requirements and smooth distribution
      of the estate.
    </p>

    <hr>

    <h3>Step 1 – Add Spouse Information</h3>
    <p>
      Begin by listing the decedent’s <strong>spouse</strong>—if they were married at the time of death.  
      The presence of a surviving spouse may directly impact inheritance and often entitles them to a 
      significant portion of the estate.
    </p>

    <hr>

    <h3>Step 2 – Add Children and Descendants</h3>
    <p>
      Enter the names and details of all <strong>children</strong>, <strong>grandchildren</strong>, 
      and <strong>great-grandchildren</strong>.  
      If any children lived with a custodian, indicate this clearly and provide the 
      custodian’s information, as this may affect inheritance procedures.
    </p>

    

    <hr>

    <h3>Step 3 – Add Other Relatives</h3>
    <p>
      Extend the list to include additional family members such as <strong>parents</strong> and 
      <strong>siblings</strong>. These relatives may inherit if higher-priority heirs are not present.
    </p>

    <p>
      Ohio law outlines a sequence for inheritance: after spouses and descendants, parents, siblings,
      grandparents, and potentially more distant relatives may inherit depending on eligibility.
    </p>

    <hr>

    <h3>Step 4 – Include Eligible Relatives Under R.C. 2105.06</h3>
    <p>
      Be sure to list any family members who could inherit under the 
      <strong>Ohio Revised Code (R.C. 2105.06)</strong>, which governs succession when no will exists.
    </p>

    <hr>

    <h3>Step 5 – Save the Information</h3>
    <p>
      Once all heir details are entered, click <strong>Save & Next</strong>.  
      Your entries will be securely stored and linked to the matter for future reference and estate 
      proceedings.
    </p>
    <p>
      <img src="/assets/help/Screenshot14.png"
           alt="Heirs/Next of Kin form showing spouse, children, and other relatives fields"
           style="max-width: 90%; display: block; margin: 24px auto;">
    </p>
  `
},
'opening-survey6.html': {
  title: 'How to Upload Supporting Documents',
  summary: 'Explains how to upload supporting documents in the Opening Survey.',
  category: 'Opening Survey',
  content: `
    <h2><strong>Upload Documents</strong></h2>

    <p>
      For a complete and well-organized estate file, it’s important to upload relevant supporting 
      documents whenever available. In the <strong>Documents</strong> section of your application 
      process, you can attach key estate records such as the <strong>Last Will and Testament</strong>, 
      <strong>Funeral Bill with Proof of Payment</strong>, and any other estate-related files that 
      help clarify the decedent’s wishes and support the settlement of their affairs.
    </p>

    <p>
      <img src="/assets/help/Screenshot15.png"
           alt="Documents upload section with file selection button"
           style="max-width: 90%; display: block; margin: 24px auto;">
    </p>

    <hr>

    <h3>Step 1 – Choose Files to Upload</h3>
    <p>
      Use the file selection button to upload documents from your device.  
      The platform supports the following file formats:
    </p>

    <ul>
      <li><strong>JPEG</strong></li>
      <li><strong>PNG</strong></li>
      <li><strong>PDF</strong></li>
      <li><strong>Word (DOC / DOCX)</strong></li>
    </ul>

    <p>
      Each file may be up to <strong>50 MB</strong> in size. Be sure to upload clear and readable 
      copies to avoid any delays in processing or verification.
    </p>

  

    <hr>

    <h3>Step 2 – Add Additional Estate Documents</h3>
    <p>
      You may upload additional helpful documents such as:
    </p>

    <ul>
      <li>Death Certificate</li>
      <li>Property deeds</li>
      <li>Financial statements</li>
      <li>Insurance policies</li>
    </ul>

    <p>
      These records often play an important role in successful estate administration and help ensure 
      nothing is overlooked.
    </p>

    

    <hr>

    <h3>Step 3 – Save & Continue</h3>
    <p>
      Once all necessary documents are uploaded, click <strong>Next</strong> to continue.  
      All uploaded files will be securely stored and linked to your matter, making them easy 
      for you and your team to access at any stage of the process.
    </p>

    
  `
},
'opening-survey7.html': {
  title: 'How to Fill User Interview (Fiduciary Information)',
  summary: 'Explains how to fill Fiduciary Interview Information.',
  category: 'Opening Survey',
  content: `
    <h2><strong>User Interview (Fiduciary Information)</strong></h2>

    <p>
      In this section, you’ll capture all key details about the fiduciary—often the 
      <strong>Administrator</strong> or <strong>Executor</strong>—who is responsible for 
      managing the estate. Providing accurate information ensures proper documentation and 
      supports the probate court’s decision-making process.
    </p>

    <hr>

    <h3>Step 1 – Enter Fiduciary Title & Will Information</h3>
    <p>
      Begin by entering the fiduciary’s official title, such as <strong>Administrator</strong> 
      or <strong>Executor</strong>.  
      Then, indicate whether a <strong>Will exists</strong> and whether it has been 
      <strong>admitted to probate</strong>.  
      This determines how the estate will be administered.
    </p>

    <p>
      <img src="/assets/help/Screenshot16.png"
           alt="Fiduciary Information form - title and will details"
           style="max-width: 90%; display: block; margin: 24px auto;">
    </p>

    <hr>

    <h3>Step 2 – Upload Supplemental Applications</h3>
    <p>
      Upload any supplemental documents that support the fiduciary’s appointment, such as 
      waivers or relevant court applications.  
      You will also need to provide <strong>property values</strong>, either manually or through 
      automatic valuation tools available in the form.
    </p>

    <p>
      <img src="/assets/help/Screenshot17.png"
           alt="Supplemental applications upload and property value fields"
           style="max-width: 90%; display: block; margin: 24px auto;">
    </p>

    <hr>

    <h3>Step 3 – Enter Bond, Waivers & Property Information</h3>
    <p>
      If bond requirements are being waived, you must provide a clear and valid 
      <strong>reason for dispensing with bond</strong>.  
      Enter all necessary details regarding:
    </p>

    <ul>
      <li>Waivers of notice</li>
      <li>Right to administer</li>
      <li>Probate of the Will</li>
      <li>Required <strong>Bond Amount</strong> (if applicable)</li>
      <li>Real property value and associated rental income</li>
    </ul>

    <p>
      Include the scheduled <strong>hearing date and time</strong> and specify which 
      individuals have received notices.  
      Confirm notification status for all required <strong>beneficiaries and heirs</strong>.
    </p>

    <p>
      <img src="/assets/help/Screenshot18.png"
           alt="Bond, waivers, property values, and notification fields"
           style="max-width: 90%; display: block; margin: 24px auto;">
    </p>

    <hr>

    <h3>Step 4 – Save the Interview</h3>
    <p>
      When all details are complete and verified, click <strong>Save & Finish</strong>.  
      Your entries will be securely linked to the matter and stored for court review and 
      future reference.
    </p>
  `
},

    'sign-up-work-email.html': {
      title: 'How to Sign Up with Work Email',
      summary: 'Explains how to sign up with a work email.',
      category: 'Sign Up/Sign In',
      content: `
        <h2>Create Your Account</h2>
<p>Follow these simple steps to sign up and start using the application.</p>

<h3>Step 1 – Open the Sign-Up Page</h3>
<p>To get started, open the <strong>Sign Up</strong> page on the application. You’ll see options to sign up — choose <strong>Sign Up with Work Email</strong> to create your account using your professional email address.</p>
<p>
  <img src="/assets/help/Screenshot100.png" alt="Sign Up page" style="max-width: 90%; display: block; margin: 16px auto;">
</p>
<hr>

<h3>Step 2 – Enter Your Details</h3>
<p>After selecting <strong>Sign Up with Work Email</strong>, a short form will appear asking for your basic details. Enter your <strong>First Name</strong>, <strong>Last Name</strong>, <strong>Email</strong>, and create a secure <strong>Password</strong> with at least eight characters. Make sure your password includes one uppercase letter, a number, and a special character like <strong>(! @ # $ % . _ )</strong>.</p>
<p>When all fields are filled, click <strong>Sign Up</strong> to continue.</p>
<p>
  <img src="/assets/help/Screenshot_signupwithworkemail.png" alt="Submit form screenshot" style="max-width: 90%; display: block; margin: 16px auto;">
  <img src="/assets/help/Screenshot101.png" alt="Submit form screenshot" style="max-width: 90%; display: block; margin: 16px auto;">
</p>
<hr>

<h3>Step 3 – Verify Your Email</h3>
<p>Check your inbox for a six-digit verification code. Enter the code in the <strong>Verify Code</strong> field and click <strong>Verify</strong>. If the code doesn’t arrive within a minute or two, click <strong>Resend</strong> to get a new one. This step ensures your account is linked to a valid and secure email address.</p>
<p>
  <img src="/assets/help/Screenshot54.png" alt="Email verification screenshot" style="max-width: 90%; display: block; margin: 16px auto;">
</p>
<hr>

<h3>Step 4 – Complete Firm Details</h3>
<p>Once verification is complete, the application will prompt you to fill in your firm details. Provide your <strong>Firm Name</strong> (for example, <em>Patel Law Firm</em>), <strong>Business Address</strong>, <strong>Phone Number</strong>, and select your <strong>Firm Size</strong> from the available options. After entering all details, click <strong>Complete Profile</strong> to save your information.</p>
<p>
  <img src="/assets/help/Screenshot55.png" alt="Firm details form screenshot" style="max-width: 90%; display: block; margin: 16px auto;">
</p>
<hr>

<h3>Step 5 – Start Using the Application</h3>
<p>That’s it — your account is now ready! You’ll be redirected to the <strong>Home</strong> page, where you can begin exploring the platform, add <strong>Attorneys</strong>, and start creating <strong>Matters</strong> in the system.</p>
<p>
  <img src="/assets/help/Screenshot56.png" alt="Home page screenshot" style="max-width: 90%; display: block; margin: 16px auto;">
</p>

<p><strong>Tip:</strong> Keep your login credentials secure. If you forget your password, use the <strong>Forgot Password</strong> link on the login screen to reset it.</p>

      `
    },
    'sign-in-work-email.html': {
      title: 'How to Sign In with Work Email',
      summary: 'Explains how to sign in with a work email.',
      category: 'Sign Up/Sign In',
      content: `
        <p>Follow these steps to access your account using your work email:</p>
        
        <h3>1. Open the Sign-In Page</h3>
<p>To access your account, open the <strong>Sign In</strong> page on the application. You’ll see a simple login form designed for quick access. Enter your <strong>work email address</strong> and <strong>password</strong>, then click <strong>Sign In</strong> to proceed. Once authenticated, you will be redirected to the <strong>Home</strong> page where you can begin managing attorneys and matters with ease.</p>

<p>
  <img src="/assets/help/Screenshot_signin.png" 
       alt="Sign In page screenshot" 
       style="max-width: 90%; display: block; margin: 24px auto;">
</p>

<hr>
        <h3>2. Enter Your Credentials</h3>
        <ul>
          <li><strong>Email*</strong> – Enter your work email address. <em>(Email is required.)</em></li>
          <li><strong>Password*</strong> – Enter your account password. <em>(Password is required.)</em></li>
        </ul>
        <p>Click <strong>Sign In</strong> to proceed.</p>
        <p>
          <img src="/assets/help/Screenshot57.png" alt="Sign In page screenshot" width="648" height="460" style="max-width: 56.66%;">
        </p>
        
        <h3>3. Sign In with OTP (Alternative Option)</h3>
        <p>If you prefer to sign in using a one-time password:</p>
        <ol>
          <li>Enter your work email address.</li>
          <li>
            Click <strong>Sign in with OTP</strong>.
            <p>
              <img src="/assets/help/Screenshot58.png" alt="Sign in with OTP button" width="182" height="36">
            </p>
          </li>
          <li>Once you submit your email, a <strong>6-digit OTP</strong> will be sent to your inbox.</li>
          <li>
            Enter the OTP on the verification screen and click <strong>Verify</strong>.
            <p>
              <img src="/assets/help/Screenshot54.png" alt="OTP verification screen" width="669" height="606" style="max-width: 48.31%;">
            </p>
          </li>
          <li>After successful verification, you will be redirected to the Home screen.</li>
        </ol>
        
        <h3>4. Access the Application</h3>
        <p>
          After signing in successfully (via password or OTP), you'll be redirected to
          the Home page where you can start creating and managing
          <strong>Attorneys</strong> and <strong>Matters</strong>.
        </p>
        <p>
          <img src="/assets/help/Screenshot56.png" alt="Home page screenshot" width="1912" height="633" style="max-width: 95%;">
        </p>
      `
    },
    'sign-in-sso.html': {
      title: 'How to Sign In with Microsoft SSO',
      summary: 'Explains how to sign in with Microsoft SSO.',
      category: 'Sign Up/Sign In',
      content: `
        <h2>Sign In with Microsoft SSO</h2>
<p>
  You can quickly access the application using your Microsoft work account through
  Single Sign-On (SSO). This allows you to log in securely without creating or remembering
  a separate password for the application.
</p>

<h3>Step 1 – Open the Microsoft SSO Option</h3>
<p>
  To begin, go to the login screen and select <strong>Sign in with Microsoft SSO</strong>.
  This will take you to the Microsoft authentication page where you can continue using your
  existing Microsoft account.
</p>
<p>
  <img src="/assets/help/Screenshot59.png"
       alt="Login screen with Microsoft SSO option"
       style="max-width: 90%; display: block; margin: 24px auto;">
</p>

<hr>

<h3>Step 2 – Enter Your Work Email</h3>
<p>
  On the Microsoft SSO screen, enter your <strong>work email address</strong> in the field provided
  and click <strong>Continue with Microsoft</strong>.
</p>
<p>
  If you need to return to normal login, select <strong>Back to Login</strong>.
</p>
<p>
  Once submitted, Microsoft will verify your account automatically through your
  organization’s secure authentication system.
</p>
<p>
  <img src="/assets/help/Screenshot60.png"
       alt="Microsoft SSO email entry screen"
       style="max-width: 90%; display: block; margin: 24px auto;">
</p>

<hr>

<h3>Step 3 – Access the Application</h3>
<p>
  After verification, you will be redirected to the <strong>Home</strong> screen of the application.
  From here, you can start managing matters, creating new records, and accessing attorney information
  without any additional login steps.
</p>
<p>
  <img src="/assets/help/Screenshot56.png"
       alt="Home screen after Microsoft SSO login"
       style="max-width: 90%; display: block; margin: 24px auto;">
</p>

      `
    },
    'invite-user.html': {
      title: 'How to Invite Users to Our Law Firm',
      summary: 'Explains how to invite users to our law firm.',
      category: 'Invite Users',
      content: `
        <h2><strong>Invite a New User to Join Your Firm</strong></h2>

  <p>
    You can easily invite a new user to join your firm through the Admin panel. 
    This process allows you to onboard team members quickly and ensure they receive proper access to the platform.
  </p>

  <hr>

  <h3>Step 1 – Open the Admin Section</h3>
  <p>
    From the <strong>Home page</strong>, click on <strong>Admin</strong> to open your firm’s administration panel.
  </p>
  <p>
    <img 
      src="/assets/help/Screenshot61.png" 
      alt="Admin section from Home page"
      style="max-width: 90%; display: block; margin: 24px auto;"
    >
  </p>

  <hr>

  <h3>Step 2 – Open Invite User</h3>
  <p>
    Inside the Admin panel, click on <strong>Invite User</strong>.  
    This will open the <strong>Invite New User</strong> form where you can enter user details.
  </p>
  <p>
    <img 
      src="/assets/help/Screenshot62.png" 
      alt="Invite New User form"
      style="max-width: 90%; display: block; margin: 24px auto;"
    >
  </p>

  <hr>

  <h3>Step 3 – Fill in User Details</h3>
  <p>Enter the required information for the new user, including:</p>
  <ul>
    <li><strong>First Name*</strong></li>
    <li><strong>Last Name*</strong></li>
    <li><strong>Email Address*</strong></li>
  </ul>

  <p>
    If you want to invite multiple users at once, click <strong>Add More</strong> to add extra rows.
  </p>
  <p>
    <img 
      src="/assets/help/Screenshot63.png" 
      alt="Add More users option"
      style="max-width: 90%; display: block; margin: 24px auto;"
    >
  </p>

  <hr>

  <h3>Step 4 – Send the Invitation</h3>
  <p>
    Once all details are entered, click <strong>Send Invite</strong> to email the invitation to the new user.
    If you change your mind, you can click <strong>Cancel</strong> to stop the process.
  </p>

  <hr>

  <h3>Step 5 – User Status</h3>
  <p>
    After an invitation is sent, the user will appear in the <strong>Admin section</strong> with the status 
    <strong>Inactive</strong>.
  </p>
  <p>
    They must check their email and accept the invitation.  
    Once they approve it, their account status will update automatically, giving them access to the platform.
  </p>
  <p>
    <img 
      src="/assets/help/Screenshot64.png" 
      alt="User status after invitation"
      style="max-width: 90%; display: block; margin: 24px auto;"
    >
  </p>
      `
    },
    'create-attorney.html': {
      title: 'How to Create an Attorney',
      summary: 'Learn how to create an attorney step by step.',
      category: 'Create Attorney',
      content: `
        <h2><strong>Create an Attorney</strong></h2>

<p>
  You can turn any existing user into an <strong>Attorney</strong> directly from the 
  <strong>Admin Panel</strong> in just a few simple steps. This process ensures the 
  selected user has all required attorney permissions and details linked to their profile.
</p>

<hr>

<h3>Step 1 – Open the Admin Panel</h3>
<p>
  To begin, go to the top menu on your Home page and click <strong>Admin</strong>. 
  From the sidebar, select <strong>User Management</strong> to open the list of all 
  registered users in your system.
</p>

<p>
  <img src="/assets/help/Screenshot61.png"
       alt="Admin panel showing User Management option"
       style="max-width: 90%; display: block; margin: 24px auto;">
</p>

<p>
  <img src="/assets/help/Screenshot65.png"
       alt="User Management in left panel"
       style="max-width: 90%; display: block; margin: 24px auto;">
</p>

<hr>

<h3>Step 2 – Edit the User</h3>
<p>
  Find the user you want to make an attorney within the list. Once located, click the 
  <strong>✏️ (Edit)</strong> icon under the <strong>Actions</strong> column to open the 
  user profile for editing.
</p>



<hr>

<h3>Step 3 – Enter Attorney Details</h3>
<p>
  In the edit form, enter or update the required attorney details such as:
</p>

<ul>
  <li><strong>Attorney Registration Number</strong></li>
  <li><strong>Phone Number</strong></li>
  <li><strong>Address</strong></li>
  <li><strong>Status</strong></li>
</ul>

<p>
  Review the information carefully and click <strong>Update</strong> once you’re done.
</p>

<p>
  <img src="/assets/help/Screenshot67.png"
       alt="Edit user form with attorney details fields"
       style="max-width: 90%; display: block; margin: 24px auto;">
</p>

<hr>

<p><strong>The selected user is now registered as an Attorney.</strong>  
You can confirm their updated role from the User Management list or by viewing their profile in the application.</p>




      `
    },

    'accounting-survey-Disbursement.html': {
      title: 'How to Fill Disbursements',
      summary: 'Explains how to fill disbursements information.',
      category: 'Accounting Survey',
      content: `
    <h2><strong>Disbursements</strong></h2>

    <p>
      In the Disbursements section, you will record every expense, fee, tax payment, and 
      distribution made from the estate. This ensures that all outgoing amounts are fully 
      documented and accounted for during the probate process. Begin by entering the 
      <strong>Attorney Fees</strong>, including the attorney’s name, the service period, 
      and the exact amount paid or to be paid. This helps maintain a clear record of legal 
      costs associated with managing the estate.
    </p>

    <p>
      Next, enter the <strong>Fiduciary Fees</strong>, which include compensation for the 
      administrator or executor. Provide the fiduciary’s name, service period, and fee 
      amount. Accurate reporting here is essential since fiduciary compensation must be 
      transparent and approved as part of the estate settlement.
    </p>

    <p>
      Continue by documenting all <strong>Administration Costs and Expenses</strong> related 
      to the estate. These may include utilities, filing fees, inspections, maintenance costs, 
      and other necessary services. Each expense should include a short description and the 
      amount paid. The system will automatically total these amounts to keep your records 
      organized.
    </p>

    <p>
      You can then record any <strong>Debts and Claims Against the Estate</strong>, such as 
      creditor payments, outstanding medical bills, unpaid loans, and other financial 
      obligations that were settled using estate funds. Include the creditor’s name, the 
      claim amount, and the payment date if available. This keeps beneficiaries and the 
      court informed about how estate liabilities were handled.
    </p>

    <p>
      Add details about any <strong>Taxes</strong> paid from the estate, including both state 
      and federal estate taxes. Provide the paid amounts, due dates, and any supporting 
      documentation if required. Accurate tax reporting is necessary for closing the estate 
      properly and avoiding legal issues.
    </p>

    <p>
      If assets were distributed directly to beneficiaries, enter them under 
      <strong>Assets Distributed to Beneficiaries</strong>. This may include vehicles, 
      valuables, or other personal property. List the beneficiary’s name and the details of 
      what was distributed. For any <strong>Real Property Transfers</strong>, such as land 
      or homes transferred to heirs, record the address and a short description of the 
      property.
    </p>

    <p>
      If there are other financial gifts, payments, or one-time distributions, use the 
      <strong>Other Distributions</strong> section to record them. Specify who received 
      the distribution and the amount. Any remaining expenses or unique financial activities 
      that do not fit into previous categories can be entered under 
      <strong>Other Disbursements</strong>.
    </p>

    <p>
      Once all expenses, payments, and distributions are entered, the system will calculate 
      the total disbursement amount automatically. After reviewing all entries for accuracy, 
      click <strong>Save & Next</strong> to continue to the next step. A complete and clear 
      disbursement summary ensures transparency for beneficiaries and maintains compliance 
      with Ohio probate requirements.
    </p>

    <p>
      <img src="/assets/help/Screenshot41.png" alt="Disbursements form screenshot" 
           style="max-width:90%; display:block; margin:24px auto;">
      <img src="/assets/help/Screenshot42.png" alt="Disbursement details screenshot" 
           style="max-width:90%; display:block; margin:24px auto;">
      <img src="/assets/help/Screenshot43.png" alt="Additional disbursements screenshot" 
           style="max-width:90%; display:block; margin:24px auto;">
      <img src="/assets/help/Screenshot44.png" alt="Totals and summary screenshot" 
           style="max-width:90%; display:block; margin:24px auto;">
      <img src="/assets/help/Screenshot46.png" alt="Save and Next button screenshot" 
           style="max-width:90%; display:block; margin:24px auto;">
    </p>
  `
    },
     'accounting-survey-Documents.html': {
  title: 'How to Fill Additional Assets',
  summary: 'Explains how to add additional assets and save them as pending.',
  category: 'Accounting Survey',
  content: `<h2><strong>Documents Upload</strong></h2>

<p>
  In this section, upload all applicable documents required to support your estate matter. These may include items such as a Bank Statement, an ALTA Statement for a house sale, Expenses and Receipts provided by a fiduciary or beneficiary, Law Firm Invoices and Attorney Fees, or any other supporting documentation relevant to the case. Clear and accurate uploads help maintain proper records and ensure smooth processing.
</p>

<p>
  You can upload files in JPEG, PNG, PDF, or Word formats, with a maximum size of 50 MB per file. Simply drag and drop the documents into the upload area or click <strong>Browse</strong> to select files from your device. 
</p>

<p>
  After attaching all necessary documents, click <strong>Save & Next</strong> to continue. Providing complete and organized documentation supports compliance and helps the estate progress efficiently.
</p>

<p>
  <img src="/assets/help/Screenshot37.png"
       alt="Screenshot37"
       style="max-width: 90%; display: block; margin: 24px auto;">
</p>

<hr>
`
},
    'accounting-survey-Receipts.html': {
  title: 'How to Fill Additional Assets',
  summary: 'Explains how to add additional assets and save them as pending.',
  category: 'Accounting Survey',
  content: `
    <h2><strong>Additional Assets</strong></h2>

    <p>
      The Additional Assets section is designed to help you list any assets not included in 
      earlier steps of the estate process. This may include vehicles, real estate, bank 
      accounts, uncashed checks, businesses, investments, life insurance policies, valuable 
      personal property, or pending settlements that were missed or newly discovered.
    </p>

    <hr>

    <h3>Step 1 – Enter Asset Details</h3>
    <p>
      As you move through the section, provide details only for the asset categories that 
      apply to your case. Each category contains input fields to record the required 
      information. If you have multiple items within the same category, use the 
      <strong>Add More</strong> button to add additional entries.
    </p>

    <p>
      <img src="/assets/help/Screenshot38.png"
           alt="Additional Assets entry page with Add More and Save as Pending buttons"
           style="max-width: 90%; display: block; margin: 24px auto;">
    </p>

    <hr>

    <h3>Step 2 – Save Progress as Needed</h3>
    <p>
      If you are still gathering information or need to return later, click 
      <strong>Save as Pending</strong> to store your progress without submitting the 
      full section. This ensures you don’t lose any entries while completing the rest 
      of the estate inventory.
    </p>

    <p>
      <img src="/assets/help/Screenshot39.png"
           alt="Save as Pending option and partially completed asset list"
           style="max-width: 90%; display: block; margin: 24px auto;">
    </p>

    <hr>

    <h3>Step 3 – Review Before Continuing</h3>
    <p>
      Once all applicable asset details have been entered, review the information to make 
      sure it is complete and accurate. Submitting complete and correct data ensures the 
      estate is valued properly and may help avoid amended filings with the court.
    </p>

    <p>
      <img src="/assets/help/Screenshot40.png"
           alt="Completed Additional Assets list with support contact option"
           style="max-width: 90%; display: block; margin: 24px auto;">
    </p>

    <hr>

    <p>
      If you’re unsure about any asset category or what needs to be reported, our support 
      team is always available for assistance. Providing all necessary information helps 
      ensure the estate is handled according to legal requirements.
    </p>
  `
},
'accounting-survey-user-interview.html': {
  title: 'User Interview (Final Section)',
  summary: 'Explains how to complete the final fiduciary interview section.',
  category: 'Accounting Survey',
  content: `
    <h2><strong>User Interview (Final Section)</strong></h2>

    <p>
      In the final step of the User Interview, you will answer a series of fiduciary 
      account questions that are required to properly close the estate. Begin by 
      indicating whether this filing represents a partial accounting or a final 
      accounting, and specify the accounting period covered. You will then enter 
      the beginning balance of the estate for this period and the remaining balance 
      after all expenses, taxes, and distributions have been deducted.
    </p>

    <p>
      Include any reimbursements made to the fiduciary for costs incurred in handling 
      estate matters. If there are beneficiaries whose addresses are unknown, list 
      them here so the court has accurate information for notifications. You must also 
      confirm which beneficiaries have received their specific bequests and whether 
      they have filed receipts acknowledging acceptance of those distributions.
    </p>

    <p>
      You will also confirm whether the estate is ready to proceed toward closure, 
      and whether beneficiaries consent to any fiduciary fees or reimbursements 
      included in the accounting. This is also where you will report waivers of 
      notice for hearings and any consents that have been obtained as part of the 
      process. If required by local rules or court instructions, attach the 
      certificate of termination for attorney fees and fiduciary fees.
    </p>

    <p>
      Provide complete information about heirs, legatees, and devisees involved in 
      the estate. Next, enter the official notice of hearing, including the date 
      and time assigned for the court’s review of the account. If you have submitted 
      or requested extensions during the accounting period, record those details as 
      well. If the magistrate has issued any rulings regarding fee applications, 
      include that information in this section so the record is complete.
    </p>

    <p>
      Once all questions have been answered and all required documents have been 
      uploaded, click <strong>Save & Finish</strong> to complete the fiduciary 
      interview. This final submission ensures the estate administration record is 
      complete, accurate, and ready for court review.
    </p>

    <p>
      <img src="/assets/help/Screenshot47.png" alt="Fiduciary interview final section screenshot" 
           style="max-width:90%; display:block; margin:24px auto;">
      <img src="/assets/help/Screenshot48.png" alt="Fiduciary review screenshot" 
           style="max-width:90%; display:block; margin:24px auto;">
      <img src="/assets/help/Screenshot49.png" alt="Hearing notice screenshot" 
           style="max-width:90%; display:block; margin:24px auto;">
      <img src="/assets/help/Screenshot50.png" alt="Save & Finish button screenshot" 
           style="max-width:90%; display:block; margin:24px auto;">
    </p>
  `
},

    'inventory-survey-additional-assets.html': {
  title: 'How to Fill Additional Assets',
  summary: 'Explains how to fill additional assets information.',
  category: 'Inventory Survey',
  content: `
    <h2><strong>Additional Assets</strong></h2>

    <p>
      The <strong>Additional Assets</strong> section helps you list any assets that were not 
      included in the earlier steps of the estate process. These may include items that were 
      missed initially, newly discovered, or required extra time for documentation.
    </p>

    <p>
      Examples of additional assets you may enter include:
    </p>

    <ul>
      <li>Vehicles</li>
      <li>Real Estate</li>
      <li>Bank Accounts</li>
      <li>Uncashed Checks</li>
      <li>Businesses</li>
      <li>Investments (stocks, bonds, CDs, etc.)</li>
      <li>Life Insurance Policies</li>
      <li>Valuable Personal Property (jewelry, electronics, collectibles)</li>
      <li>Settlements or Awards</li>
    </ul>

    <hr>

    <h3>Step 1 – Add Only What Applies</h3>
    <p>
      Provide details only for the categories that apply to your situation—there is no need 
      to fill out sections that are not relevant.  
      For each applicable asset category, you can use the <strong>Add More</strong> button to 
      enter multiple items.
    </p>

    
    <hr>

    <h3>Step 2 – Save Your Progress</h3>
    <p>
      If you need extra time to collect information or supporting documents, click 
      <strong>Save as Pending</strong>. This saves your progress without submitting the section, 
      allowing you to return later and finish entering asset details.
    </p>

    <p>
      <img src="/assets/help/Screenshot20.png"
           alt="Additional Assets entry page with Add More and Save as Pending buttons"
           style="max-width: 90%; display: block; margin: 24px auto;">
    </p>


    
  `
},

    'inventory-survey-decedent-debt.html': {
  title: 'How to Fill Decedent Debt',
  summary: 'Explains how to fill decedent debt information.',
  category: 'Inventory Survey',
  content: `
    <h2><strong>Decedent Debt</strong></h2>

    <p>
      In the <strong>Decedent Debt</strong> section, you’ll list any unpaid debts or 
      outstanding expenses left by the deceased. These may include funeral expenses, 
      Medicaid reimbursements, mortgages, property taxes, auto loans, medical bills, 
      credit cards, utilities, personal loans, tax balances, court judgments, 
      child support, or any other outstanding financial obligations.
    </p>

    <p>
      <img src="/assets/help/1000.png"
           alt="Debt entry form with common debt categories and Add More button"
           style="max-width: 90%; display: block; margin: 24px auto;">
    </p>

    <hr>

    <h3>Step 1 – Add Only Applicable Debts</h3>
    <p>
      Enter only the debts that apply in your case—every estate is unique, and not all 
      categories will be relevant.  
      If the decedent had multiple debts, use the <strong>Add</strong> or 
      <strong>Add More</strong> button to list each one individually.
    </p>

    <p>
      Ohio probate law requires all known debts and claims to be documented during the 
      estate administration process. Creditors typically have <strong>six months</strong> 
      from the date of death to formally file a claim against the estate.
    </p>
    <p>
      <img src="/assets/help/1001.png"
           alt="Example of several completed debt entries and support contact note"
           style="max-width: 90%; display: block; margin: 24px auto;">
    </p>

    <hr>

    <h3>Step 2 – Understand How Debts Are Repaid</h3>
    <p>
      The estate—not the heirs—is responsible for repaying outstanding obligations.  
      Certain debts are prioritized first, such as:
    </p>

    <ul>
      <li>Administration costs</li>
      <li>Funeral and burial expenses</li>
      <li>Taxes</li>
      <li>Secured debts (like mortgages or auto loans)</li>
      <li>Unsecured debts (credit cards, utilities, personal loans)</li>
    </ul>

    <p>
      Accurate reporting ensures the estate follows legal requirements and avoids delays.
    </p>

    <p>
      <img src="/assets/help/1002.png"
           alt="Example of several completed debt entries and support contact note"
           style="max-width: 90%; display: block; margin: 24px auto;">
    </p>

    <hr>
<p>
      <img src="/assets/help/1003.png"
           alt="Example of several completed debt entries and support contact note"
           style="max-width: 90%; display: block; margin: 24px auto;">
    </p>
    <h3>Need Help?</h3>
    <p>
      If you’re unsure how to classify or record a particular debt, contact our support 
      team anytime for step-by-step guidance.  
      Clear and complete debt reporting helps ensure fair administration and protects 
      the estate from future disputes or claims.
    </p>
  `
},
'inventory-survey-documents.html': {
  title: 'How to Upload Supporting Documents',
  summary: 'Explains how to upload supporting documents.',
  category: 'Inventory Survey',
  content: `
    <h2><strong>Supporting Documents</strong></h2>

    <p>
      In the <strong>Supporting Documents</strong> section, you’ll upload digital copies of 
      important paperwork needed for the estate matter. These may include 
      <strong>bank statements</strong>, <strong>investment or retirement summaries</strong>, 
      <strong>vehicle titles</strong>, <strong>life insurance policies</strong>, 
      <strong>records of additional assets</strong>, 
      <strong>funeral bills with receipts</strong>, 
      <strong>Medicaid claim forms</strong>, 
      <strong>tax documents</strong>, or any other bills related to estate administration.
      Proper documentation ensures smooth probate processing and supports legal requirements.
    </p>

    <p>
      <img src="/assets/help/1004.png"
           alt="Example of several completed debt entries and support contact note"
           style="max-width: 90%; display: block; margin: 24px auto;">
    </p>

    <hr>

    <h3>Step 1 – Upload Supported File Types</h3>
    <p>
      Files can be uploaded in the following formats:
    </p>
    <ul>
      <li><strong>JPEG</strong></li>
      <li><strong>PNG</strong></li>
      <li><strong>PDF</strong></li>
      <li><strong>Word (DOC / DOCX)</strong></li>
    </ul>

    <p>
      Each file may be up to <strong>50 MB</strong>, with a limit of 
      <strong>20 files per category</strong>.  
      Make sure uploads are clear and legible so your legal team and the court can quickly verify them.
    </p>

      <p>
        <img src="/assets/help/1005.png"
            alt="Allowed formats and file-size instructions on the upload page"
            style="max-width: 90%; display: block; margin: 24px auto;">
      </p>

    <hr>

    <h3>Step 2 – Stay Organized for Smooth Probate</h3>
    <p>
      Uploading complete and well-organized documents—such as deeds, appraisals, statements, 
      and paid bills—helps prevent delays in probate. Keeping everything digital and easy to 
      access ensures all estate information remains accurate and compliant with state requirements.
    </p>

    <p>
      <img src="/assets/help/1006.png"
           alt="Support contact button or help popup near the Documents section"
           style="max-width: 90%; display: block; margin: 24px auto;">
    </p>

    <hr>

    <h3>Need Help?</h3>
    <p>
      If you’re unsure which documents are required for your situation, please contact our 
      support team. We’re available to guide you step-by-step and ensure your estate files 
      meet all court requirements.
    </p>
  `
},
'inventory-survey-user-interview.html': {
  title: 'How to Fill User Interview',
  summary: 'Explains how to fill User Interview information.',
  category: 'Inventory Survey',
  content: `
    <h2><strong>User Interview</strong></h2>

    <p>
      In the <strong>User Interview</strong> section, you’ll provide confirmations about the
      decedent’s assets, transfers, and family allowances—ensuring that estate details are
      accurately recorded for probate and compliance purposes.
    </p>

    <hr>

    <h3>Step 1 – Enter Personal & Real Property Values</h3>
    <p>
      Begin by entering total values for both <strong>tangible</strong> and
      <strong>intangible personal property</strong>.  
      Add the <strong>addresses</strong> and <strong>values</strong> of any real property 
      owned by the decedent.  
      This creates a complete snapshot of the estate’s property assets.
    </p>

    <p>
      <img src="/assets/help/Screenshot_user_interview1.png"
           alt="Personal and Real Property fields in User Interview form"
           style="max-width: 90%; display: block; margin: 24px auto;">
    </p>

    <hr>

    <h3>Step 2 – Record Vehicle Transfers & Fiduciary/Spouse Questions</h3>
    <p>
      If vehicles were transferred to a surviving spouse (within permitted limits), record 
      the make, model, and transferred value.  
      You will also answer fiduciary–spouse-related questions, including whether the 
      fiduciary is the surviving spouse and if notices have been waived.
    </p>

    <p>
      <img src="/assets/help/Screenshot_user_interview2.png"
           alt="Automobile transfer and fiduciary/spouse questions in interview form"
           style="max-width: 90%; display: block; margin: 24px auto;">
    </p>

    <hr>

    <h3>Step 3 – Enter Medicaid, Hearings, Family Allowances & Bonds</h3>
    <p>
      Enter dates for any <strong>Medicaid services</strong> and upcoming 
      <strong>inventory hearings</strong>.  
      Record <strong>family allowance</strong> amounts for the surviving spouse and 
      specify any additional <strong>bond amounts</strong> or waivers.  
      Attach required forms such as the <strong>Schedule of Assets</strong>.
    </p>

    <p>
      <img src="/assets/help/Screenshot_user_interview3.png"
           alt="Family allowances, bonds, and attachment options"
           style="max-width: 90%; display: block; margin: 24px auto;">
    </p>

    <hr>

    <h3>Step 4 – Confirm Notifications & Finish</h3>
    <p>
      Throughout this section, answer <strong>Yes/No</strong> questions and enter 
      specific amounts where required. If supporting documents are available, upload them 
      to keep the matter complete.  
      Confirm that all <strong>beneficiaries</strong> and <strong>heirs</strong> have 
      been properly notified.
    </p>

    <p>
      <img src="/assets/help/Screenshot_user_interview4.png"
           alt="Confirmation of notification status and Save & Finish button"
           style="max-width: 90%; display: block; margin: 24px auto;">
    </p>

    <hr>

    <h3>Need Help?</h3>
    <p>
      If you are unsure how to proceed, please contact our support team for guidance.  
      Submitting complete and accurate information helps avoid delays and ensures proper 
      handling of all probate requirements.
    </p>
  `
},

    'newly-discovered-asset1.html': {
      title: 'How to Fill Newly Discovered Assets',
      summary: 'Explains how to fill newly discovered assets information.',
      category: 'Newly Discovered Assets',
      content: `
    <h2><strong>Newly Discovered Assets</strong></h2>

    <p>
      When additional assets are identified after the original inventory has been submitted, 
      the <strong>Newly Discovered Assets</strong> section allows you to properly report them 
      to the court. Begin by entering the <strong>Date of Filing of Inventory</strong>, which 
      helps establish when the original report was completed.
    </p>

    <p>
      <img src="/assets/help/Screenshot32.png" 
           alt="Field for entering original inventory filing date"
           style="max-width:90%; display:block; margin:24px auto;">
    </p>

    <hr>

    <h3>Step 1 – Add Newly Discovered Vehicles</h3>
    <p>
      If the decedent had vehicles that were not included earlier—such as cars, boats, motorcycles, 
      or watercraft—enter their details here. Include the year, make, model, mileage, serial or title 
      numbers, and any specific characteristics like length or body type for special vehicles. 
      Be sure to note their condition, color, and appraised value. You can upload supporting 
      documents such as the title, appraisal, or bill of sale to complete the record. Once these 
      details are entered, choose <strong>Save as Pending</strong> to continue later or 
      <strong>Filed with Court</strong> if the information is final.
    </p>

    <p>
      <img src="/assets/help/Screenshot33.png" 
           alt="Vehicle entry and document upload section"
           style="max-width:90%; display:block; margin:24px auto;">
    </p>

    <hr>

    <h3>Step 2 – Add Newly Discovered Real Estate</h3>
    <p>
      For additional real estate not previously recorded, provide the full street address, property 
      type (residential, commercial, or undeveloped), parcel number, prior instrument reference 
      if available, and the appraised value. Supporting documents such as deeds, auditor reports, 
      or bank statements can be uploaded. As with other sections, you may save your progress using 
      <strong>Save as Pending</strong> or finalize it with <strong>Filed with Court</strong>.
    </p>

    <p>
      <img src="/assets/help/Screenshot34.png" 
           alt="Real estate entry and upload section"
           style="max-width:90%; display:block; margin:24px auto;">
    </p>

    <hr>

    <h3>Step 3 – Add Other Newly Discovered Assets</h3>
    <p>
      Continue by entering details for any <strong>additional bank accounts</strong> (including the 
      bank name, account number, and balance), <strong>uncashed checks</strong> (payer and amount), 
      and <strong>business interests</strong> such as LLCs or partnerships, including business name, 
      co-owners, and estimated value. For <strong>investments</strong>, record the investment name, 
      account number, current value, number of shares if applicable, and per-unit pricing. 
      <strong>Life insurance</strong> entries should include the policy name, benefit value, and 
      beneficiary information. If you identify <strong>personal property</strong> such as jewelry, 
      antiques, or electronics, provide a short description along with any appraisal value. 
      Likewise, record any <strong>settlements or judgments</strong> that the estate is owed, 
      including expected dates, case names, and anticipated amounts.
    </p>

    <p>
      <img src="/assets/help/Screenshot35.png" 
           alt="Example form entries for bank, business, and investment details"
           style="max-width:90%; display:block; margin:24px auto;">
    </p>

    <p>
      If the discovery of additional assets requires an <strong>additional probate bond</strong>, 
      enter the updated bond amount in the appropriate section so the court can review the change.
    </p>

    <hr>

    <h3>Step 4 – Upload Supporting Documents</h3>
    <p>
      Upload any files that help verify the newly discovered assets. Supported formats include 
      <strong>JPEG, PNG, PDF, and Word</strong> documents, with a maximum size of 
      <strong>50 MB per file</strong>. You may either drag and drop files or click 
      <strong>Browse</strong> to upload them.
    </p>

    

    <hr>

    <h3>Step 5 – Save and Finalize</h3>
    <p>
      Once all information is entered, choose <strong>Save as Pending</strong> if you need more 
      time to complete the form. When the details and documents are final, select 
      <strong>Filed with Court</strong> and click <strong>Save & Finish</strong> to submit. 
      Completing this section ensures that all newly discovered assets are reported in compliance 
      with probate requirements, helping avoid delays and ensuring the estate inventory remains 
      accurate and complete.
    </p>

    <p>
    
  `
    },
    'asset-transferring.html': {
      title: 'How to Transfer Assets',
      summary: 'Explains how to transfer assets.',
      category: 'Asset Transferring',
      content: `
    <h2><strong>Transfer or Sell Assets within a Matter</strong></h2>

<p>
  You can easily transfer or sell assets such as vehicles, real estate, or personal 
  property within any matter in Snapform AI. This feature helps you keep accurate 
  records of asset movements throughout the administration process. To begin, open 
  the specific matter from the Home screen. You will see a complete list of all your 
  active matters select the one in which you want to perform the asset transfer or sale.
</p>

<p>
  <img src="/assets/help/Screenshot5.png" 
       alt="Matter selection on Home screen"
       style="max-width:90%; display:block; margin:24px auto;">
</p>

<p>
  Once inside the matter, you will find several tabs including 
  <strong>Matter Details</strong>, <strong>Survey Forms</strong>, 
  <strong>Legal Forms</strong>, <strong>Asset Transferring</strong>, 
  and <strong>Family Tree</strong>. Click the 
  <strong>Asset Transferring</strong> tab to open the dashboard where all 
  available asset actions are organized.
</p>

<p>
  <img src="/assets/help/Screenshot68.png" 
       alt="Asset Transferring tab"
       style="max-width:90%; display:block; margin:24px auto;">
</p>

<p>
  Assets shown here originate from information entered in the 
  <strong>Survey Forms</strong> section, including <strong>Opening Survey</strong> and <strong>Newly Discovered Assets</strong>.
  If assets have not yet been added, please refer to those sections first to record 
  all vehicles, real estate, and personal property belonging to the matter.
</p>

<p>
  The asset transfer dashboard groups items into categories such as 
  <strong>Available Assets</strong>, <strong>Pending</strong>, and 
  <strong>Completed</strong>. Below these categories, you will see asset types 
  separated into sections including <strong>Personal Assets</strong>, 
  <strong>Real Assets</strong>, and <strong>Vehicles</strong>.
</p>

<p>
  <img src="/assets/help/Screenshot69.png" 
       alt="Vehicles section showing available actions"
       style="max-width:90%; display:block; margin:24px auto;">
</p>

<p>
  To transfer or sell an asset, locate the appropriate section for example, 
  the <strong>Vehicles</strong> section if you are working with a car or similar item. 
  Find the specific asset you want to transfer or sell and click the 
  <strong>Transfer</strong> or <strong>Sell</strong> button next to it.
</p>

  `
    }
  };

  getHelpContent(fileName: string): string {
    return this.helpArticles[fileName]?.content || '<p>Help content not available for this topic.</p>';
  }

  getAllArticles(): HelpArticle[] {
    return Object.values(this.helpArticles);
  }
}
/* sonar.ignore.end */