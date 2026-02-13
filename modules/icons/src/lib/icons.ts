import { speakerIcon } from './icons/speaker';
import { InjectionToken } from '@angular/core';
import { ChevronOutline, Chevron, AngleLeft, AngleRight, AngleUp, ArrowDown, ArrowLeft, ArrowRight, ArrowUp, CaretDown, CaretDownRounded } from './icons/arrow';
import { Calendar, CalendarOutline } from './icons/calendar';
import { Close, Complete, Incomplete } from './icons/close';
import { CheckCircle, CheckCircleFilled, CheckCircleFilledLarge, CheckMark } from './icons/check';
import { Download } from './icons/download';
import { CompleteOutline, EditPen } from './icons/edit';
import { EllipsisVertical, EllipsisVerticalBold } from './icons/ellipsis';
import { Filter } from './icons/filter';
import { OrganizationProfile, Profile, ProfileOutline, User, UserActive, UserOutline } from './icons/profile';
import { Link } from './icons/link';
import { FileFilled, FileOutline, Outlook } from './icons/files';
import { Plus } from './icons/plus';
import { Print, Printer } from './icons/print';
import { Search } from './icons/search';
import { UnitedStates } from './icons/flags';
import { Envelope, ResendEnvelope } from './icons/envelope';
import { Logout } from './icons/logout';
import { BuildingOffice, Firm, Office, Organization } from './icons/firm';
import { InfoCircle, InfoOutline } from './icons/info';
import { Smiling } from './icons/smiling';
import { Activity, ActivityBar } from './icons/activity';
import { ListFilled } from './icons/list';
import { ExclamationFilled } from './icons/error';
import { MouseCursorPlus } from './icons/mouse';
import { TrashOutline } from './icons/delete';
import { Sort } from './icons/sort';
import { Loader } from './icons/loader';
import { EyeClosed, EyeOpen } from './icons/eye';
import { KeyIcon } from './icons/key‐icon';
import { otpMail } from './icons/otp-mail';
import { snapFormLogo } from './icons/snapForm-logo';
import { Billing, BillingOutline } from './icons/billing';
import { usFlag } from './icons/us-flag';
import { Phone } from './icons/phone';
import { Location, LocationCircle, LocationFilled } from './icons/location';
import { Crown } from './icons/crown';
import { uploadFileIcon } from './icons/uploadFile';
import { downloadFile } from './icons/download-file';
import { checkTickGreen } from './icons/checkmark-green';
import { greenPopupTick } from './icons/green-tick';
import { Reject } from './icons/reject';
import { Approve } from './icons/approve';
import { MyProfile } from './icons/myprofile';
import { ChangePassword } from './icons/changepassword';
import { dangerWhite } from './icons/danger-white';
import { ThreeDotsIcon } from './icons/3-dots';
import { cancelled_signed, info_signed, sent_signed, success_signed, viewed_signed } from './icons/signed-status';


export const Icons = new Map([
  ['angle-left', AngleLeft],
  ['angle-right', AngleRight],
  ['angle-up', AngleUp],
  ['chevron-outline', ChevronOutline],
  ['chevron', Chevron],
  ['arrow-left', ArrowLeft],
  ['arrow-right', ArrowRight],
  ['arrow-up', ArrowUp],
  ['arrow-down', ArrowDown],
  ['activity', Activity],
  ['activity-bar', ActivityBar],
  ['calendar', Calendar],
  ['calendar-outline', CalendarOutline],
  ['close', Close],
  ['complete', Complete],
  ['incomplete', Incomplete],
  ['check-circle', CheckCircle],
  ['check-circle-filled', CheckCircleFilled],
  ['check-circle-filled-large', CheckCircleFilledLarge],
  ['check', CheckMark],
  ['caret-down-rounded', CaretDownRounded],
  ['caret-down', CaretDown],
  ['download', Download],
  ['edit-pen', EditPen],
  ['envelope', Envelope],
  ['ellipsis-vertical', EllipsisVertical],
  ['exclamation-filled', ExclamationFilled],
  ['file-outline', FileOutline],
  ['filter', Filter],
  ['firm', Firm],
  ['file-filled', FileFilled],
  ['building', BuildingOffice],
  ['office', Office],
  ['organization', Organization],
  ['info-outline', InfoOutline],
  ['info-circle', InfoCircle],
  ['link', Link],
  ['list-filled', ListFilled],
  ['logout', Logout],
  ['mouse-cursor-plus', MouseCursorPlus],
  ['outlook', Outlook],
  ['organization-profile', OrganizationProfile],
  ['print', Print],
  ['printer', Printer],
  ['plus', Plus],
  ['profile', Profile],
  ['profile-outline', ProfileOutline],
  ['search', Search],
  ['smiling', Smiling],
  ['sort', Sort],
  ['trash-outline', TrashOutline],
  ['user', User],
  ['user-active', UserActive],
  ['user-outline', UserOutline],
  ['united-state', UnitedStates],
  ['loader', Loader],
  ['eye-closed', EyeClosed],
  ['eye-open', EyeOpen],
  ['key-icon', KeyIcon],
  ['otp-verify', otpMail],
  ['snapForm-logo', snapFormLogo],
  ['billing', Billing],
  ['billing-outline', BillingOutline],
  ['us-flag', usFlag],
  ['phone', Phone],
  ['location', Location],
  ['location-circle', LocationCircle],
  ['location-filled', LocationFilled],
  ['crown', Crown],
  ['browse', uploadFileIcon],
  ['downloadFile', downloadFile],
  ['checkTickGreen', checkTickGreen],
  ['greenPopupTick', greenPopupTick],
  ['reject', Reject],
  ['approve', Approve],
  ['myprofile', MyProfile],
  ['changepassword', ChangePassword],
  ['speaker', speakerIcon],
  ['danger-white', dangerWhite],
  ['three-dots', ThreeDotsIcon],
  ['complete-outline', CompleteOutline],
  ['resend-envelope', ResendEnvelope],
  
  ['cancelled_signed', cancelled_signed],
  ['success_signed', success_signed],
  ['viewed_signed', viewed_signed],
  ['sent_signed', sent_signed],
  ['info_signed', info_signed],
  ['EllipsisVerticalBold', EllipsisVerticalBold]
    
]);


export const ICONS = new InjectionToken('ICONS');
