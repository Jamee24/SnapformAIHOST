import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { CommonModule } from '@angular/common';
import { IconsComponent } from '@kingprobate/modules/icons';
import { FooterComponent, ToastService, AuthLeftScreenComponent } from '@kingprobate/modules/shared/ui';
import { ApiService } from 'src/services/apiService.service';
import { CREATE_TENANT_FETCH } from 'modules/matter/src/lib/GraphQL/mutation';
import * as jspdf from 'jspdf';
import html2canvas from 'html2canvas';
import { TrimInputDirective } from '../../dir/trimInput';
import { NgxMaskDirective, provideNgxMask } from 'ngx-mask';
import { DropdownComponent } from 'modules/shared/ui/src/lib/dropdown/dropdown.component';
import { AuthService } from '../../services/auth.service';
import { CurrentUserService } from 'src/services/current-user.service';

@Component({
  selector: 'lib-sso-signup',
  templateUrl: './sso-signup.component.html',
  styleUrls: ['./sso-signup.component.scss'],
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    ReactiveFormsModule,
    IconsComponent,
    FooterComponent,
    AuthLeftScreenComponent,
    NgxMaskDirective,
    TrimInputDirective,
    DropdownComponent
  ],
  providers: [
    provideNgxMask()
  ]
})
export class SsoSignupComponent implements OnInit {
  signupForm: FormGroup;
  isLoading = false;
  isPdfLoading = false;

  constructor(
    private fb: FormBuilder,
    private router: Router,
    private toastService: ToastService,
    private apiService: ApiService,
    private authService: AuthService,
    private currentUserService: CurrentUserService,
  ) {
    this.signupForm = this.fb.group({
      firstName: ['', Validators.required],
      lastName: ['', Validators.required],
      email: ['', [Validators.required, Validators.pattern(/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/)]],
      // phoneNumber: ['', [Validators.required, Validators.maxLength(14)]],
      lawFirmName: ['', Validators.required],
      // firmSize: [''],
      address: ['', Validators.required],
      clientId: ['', [Validators.required, Validators.pattern(/^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i)]],
      tenantId: ['', [Validators.required, Validators.pattern(/^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i)]]
    });
  }

  ngOnInit(): void {
    this.apiService.setLoading(false);
  }

  get firstName() { return this.signupForm.get('firstName'); }
  get lastName() { return this.signupForm.get('lastName'); }
  get email() { return this.signupForm.get('email'); }
  get lawFirmName() { return this.signupForm.get('lawFirmName'); }
  // get phoneNumber() { return this.signupForm.get('phoneNumber'); }
  // get firmSize() { return this.signupForm.get('firmSize'); }
  get address() { return this.signupForm.get('address'); }
  get clientId() { return this.signupForm.get('clientId'); }
  get tenantId() { return this.signupForm.get('tenantId'); }

  async onSignUpWithMicrosoft() {
    if (!this.signupForm.valid) {
      this.signupForm.markAllAsTouched();
      return;
    }
    
    // optional guards (basic GUID format checks)
    const tenantId = this.tenantId?.value as string;
    const clientId = this.clientId?.value as string;
    const email    = this.email?.value as string;
    const guidRe = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

    if (!guidRe.test(tenantId)) {
      this.tenantId?.setErrors({ invalidGuid: true });
      this.isLoading = false;
      return;
    }
    if (!guidRe.test(clientId)) {
      this.clientId?.setErrors({ invalidGuid: true });
      this.isLoading = false;
      return;
    }

    this.isLoading = true;

    try {
      // 0) Your existing “user already exists / domain allowed” check
      const existingTenant = await this.checkUserExists();
      if (existingTenant) {
        this.email?.setErrors({ emailInUse: true });
        this.toastService.error('Domain not allowed. Please contact support.', 'Error');
        return;
      }

      // 1) Configure authority and validate it (NO REDIRECT YET)
      const authority = `https://login.microsoftonline.com/${tenantId}`;
      this.currentUserService.setTenantAuthConfig({
        clientId,
        authority,
        redirectUri: window.location.origin
      });

      const v = await this.currentUserService.validateSsoAuthority(authority);
      if (!v.ok) {
        this.toastService.error(v.message || 'Microsoft tenant not reachable.', 'Error', 8000);
        if (v.reason === 'invalid_tenant') this.signupForm.get('tenantId')?.setErrors({ invalidTenant: true });
        this.isLoading = false;
        return;
      }

      // 2) Do your app work BEFORE redirect
      await this.addTenantWithUserDetails();
      await this.createTenant();

      // 3) Now start the redirect (navigation happens immediately)
      const start = await this.currentUserService.startMsalRedirect(email);
      if (!start.ok) {
        this.toastService.error(start.message || 'Unable to start Microsoft login.', 'Error', 8000);
        return;
      }
    } catch (error: any) {
      const errorMessage = error?.message || 'Unable to sign up with Microsoft. Please try again.';
      this.toastService.error(errorMessage, 'Error');
    } finally {
      // In case redirect did not happen (e.g., error), make sure UI resets
      this.isLoading = false;
    }
  }

  async createTenant() {
    const apiGateWayUrl = this.apiService.ConfigurationModel?.apiGateWayUrl || '';
    const encodedText = btoa('getListOfTenant');

    const tenant: any = {};
    tenant.firstName = this.firstName?.value || '';
    tenant.lastName = this.lastName?.value || '';
    tenant.extension = this.email?.value;
    tenant.tenantName = this.lawFirmName?.value;
    tenant.clientId = this.clientId?.value;
    tenant.tenantId = this.tenantId?.value;
    tenant.address = this.address?.value;
    tenant.isActive = true;
    tenant.isPaid = false;
    tenant.authority = `https://login.microsoftonline.com/${this.tenantId?.value}`;
    // tenant.phoneNumber = this.phoneNumber?.value;

    const environmentName = localStorage.getItem('env');
    if (environmentName === 'STAGE') {
      tenant.redirectURL = 'https://lawfirm.66.181.74.116.nip.io/';
    } else if (environmentName === 'PROD') {
      tenant.redirectURL = 'https://app.pkesq.com/';
    } else {
      tenant.redirectURL = window.location.origin + '/login/sso';
    }

    const response = await fetch(apiGateWayUrl, {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        tenantId: '',
        Authorization: 'Bearer ' + encodedText
      },
      body: JSON.stringify({
        query: CREATE_TENANT_FETCH,
        variables: {
          input: tenant,
        },
      }),
    });

    const responseBody = await response.json();
    if (!responseBody.data?.createTenant) {
      throw new Error('Failed to create tenant');
    }
  }
  async checkUserExists() {
    try {
      const tenant = await this.authService.getTenantByEmailWithAbort(
        this.email?.value,
        new AbortController().signal
      );
      return tenant; // Returns tenant if exists, null if not
    } catch (error) {
      return null; // User doesn't exist, allow signup
    }
  }
  // Clear email error when user types
  onEmailChange() {
    if (this.email?.hasError('emailInUse')) {
      this.email.setErrors(null);
    }
  }
  // addTenant API
  async addTenantWithUserDetails() {
    const variables = {
      user: {
        firstName: this.firstName?.value || '',
        lastName: this.lastName?.value || '',
        email: this.email?.value,
        tenantName: this.lawFirmName?.value,
        address: this.address?.value,
        password: '',
        username: this.email?.value,
        tenantId: this.tenantId?.value,
        phoneNumber: '',
        tenantSize: '',
        enabled: true,
        role: 'Admin',
        status: 'Active',
        sourceType: 'SSO'
      },
    };

    return new Promise((resolve, reject) => {
      this.authService.addFirmDetails(variables).subscribe({
        next: (response) => {
          const result = response?.data?.addTenant;
          if (result?.success) {
            console.log('Tenant details added successfully');
            // Start trial for SSO user after successful signup
            setTimeout(() => {
              this.authService.startTrial(1).subscribe({
                error: (err) => console.error(err)
              });
            }, 5000);
            resolve(response);
          } else {
            const errorMessage = result?.message || 'Failed to add tenant details';
            reject(new Error(errorMessage));
          }
        },
        error: (error) => {
          console.error('Error adding tenant details:', error);
          reject(error);
        }
      });
    });
  }
  onSelectDropdown(selectedValue: string): void {
    this.signupForm.get('firmSize')?.setValue(selectedValue);
  }
  onBackToRegister() {
    this.router.navigate(['/register']);
  }
  pdfPage() {
    this.isPdfLoading = true;
    let pdf: any;
    let doc = new jspdf.jsPDF();
    var htmlData = document.querySelector('.firstPageInner') as HTMLDataElement;
    var A4_WIDTH = 595.28; // A4 width in portrait mode
    var A4_HEIGHT = 940.00; // A4 height in portrait mode
    var margin = 15; // Margin size
    var contentWidth = A4_WIDTH - 2 * margin;
    var contentHeight = A4_HEIGHT - 2 * margin;
    // Add the new CSS class if .PageWrapper exists
    let pageWrapper = document.querySelector('.PageWrapper');
    if (pageWrapper) {
      pageWrapper.classList.add('pdf-adjusted');
    }
    const self = this;
    html2canvas(htmlData, { allowTaint: true }).then(function (canvas) {
      let position = 0;
      const imgWidth = contentWidth;
      const imgHeight = (canvas.height * contentWidth) / canvas.width;
      pdf = new jspdf.jsPDF('p', 'pt', [A4_WIDTH, A4_HEIGHT]); // Set portrait orientation
      pdf.addImage(canvas, 'PNG', margin, margin, imgWidth, imgHeight, '', 'FAST');
      // Add text at the bottom of the PDF
      pdf.setFontSize(8);
      pdf.setTextColor(0, 0, 0); // Set text color (red)
      pdf.setFont('bold'); // Set font weight to bold
      pdf.addPage();
      var htmlData2 = document.querySelector('.SecondPageInner') as HTMLDataElement;
      html2canvas(htmlData2, { allowTaint: true }).then(function (canvas2) {
        let position = 0;
        const imgWidth = contentWidth;
        const imgHeight = (canvas2.height * contentWidth) / canvas2.width;
        // Add text at the bottom of the PDF
        pdf.setFontSize(8);
        pdf.setTextColor(0, 0, 0); // Set text color (red)
        pdf.setFont('bold'); // Set font weight to bold
        pdf.addImage(canvas2, 'PNG', margin, margin, imgWidth, imgHeight, '', 'FAST');
        pdf.addPage();
        var htmlData3 = document.querySelector('.ThirdPageInner') as HTMLDataElement;
        html2canvas(htmlData3, { allowTaint: true }).then(function (canvas3) {
          let position = 0;
          const imgWidth = contentWidth;
          const imgHeight = (canvas3.height * contentWidth) / canvas3.width;
          pdf.addImage(canvas3, 'PNG', margin, margin, imgWidth, imgHeight, '', 'FAST');
          pdf.addPage();
          // Add text at the bottom of the PDF
          pdf.setFontSize(8);
          pdf.setTextColor(0, 0, 0); // Set text color (red)
          pdf.setFont('bold'); // Set font weight to bold
          var htmlData4 = document.querySelector('.FourthPageInner') as HTMLDataElement;
          html2canvas(htmlData4, { allowTaint: true }).then(function (canvas4) {
            let position = 0;
            const imgWidth = contentWidth;
            const imgHeight = (canvas4.height * contentWidth) / canvas4.width;
            pdf.addImage(canvas4, 'PNG', margin, margin, imgWidth, imgHeight, '', 'FAST');
            // Add text at the bottom of the PDF
            pdf.setFontSize(8);
            pdf.setTextColor(0, 0, 0); // Set text color (red)
            pdf.setFont('bold'); // Set font weight to bold
            pdf.save('UserOnboardingManual.pdf');
            self.isPdfLoading = false;
          });
          if (pageWrapper) {
            pageWrapper.classList.remove('pdf-adjusted');
          }
        });
      });
    });
  }
}