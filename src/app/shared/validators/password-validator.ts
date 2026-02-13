import { AbstractControl, ValidatorFn } from '@angular/forms';

export function passwordValidator(): ValidatorFn {
  return (control: AbstractControl): { [key: string]: any } | null => {
    const password = control.value;
    if (!password) {
      return null;
    }
    // Must be 8-64 characters, at least one uppercase, one number, one symbol (! @ # $ % . _) and no spaces
    const regex = /^(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%\._])(?!.*\s).{8,64}$/;
    return regex.test(password) ? null : { invalidPassword: true };
  };
}
