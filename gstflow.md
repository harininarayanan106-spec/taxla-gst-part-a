# GST New Registration (Normal Taxpayer): client form content

Source: https://tutorial.gst.gov.in/userguide/registration/Apply_for_Registration_Normal_Taxpayer.htm
Structure: same as the MSME (Udyam) client form (8 steps + Review & Submit).

**Legend:** `*` required · `?` shown only when the condition is met · `†` dropdown options are NOT listed in the tutorial; check them against the live portal before release.

## Header card

| Element | Caption |
|---|---|
| Title | GST registration details |
| Reference | Ref: {application_number} |
| Security note | Your Aadhaar, PAN and bank details are encrypted. Saved numbers are shown partly hidden. |
| Upload link | Upload your documents (PAN, Aadhaar, photo, address proof, bank proof) to save typing |
| Progress | {pct}% complete |
| Step line | Step {n} of 9: {step name} |

## Steps

| # | Step | Step description | GST portal tab |
|---|---|---|---|
| 1 | Business Identity | Legal name, PAN, constitution and State of registration | Part A, Business Details |
| 2 | Promoters & Authorised Signatory | Owner, partner or director details and who will sign | Promoter/Partners, Authorized Signatory, Authorized Representative |
| 3 | Contact Details | Mobile and email that will receive the GST OTPs | Part A, Place of Business contact |
| 4 | Business Premises | Main place of business, other locations and address proof | Principal Place, Additional Places, State Specific Information |
| 5 | Bank Information | Bank accounts used for the business | Bank Accounts |
| 6 | Goods & Services | What you sell, with HSN / SAC codes | Goods and Services |
| 7 | Registration Information | Reason, dates, scheme options and existing registrations | Business Details, State Specific Information |
| 8 | Declarations | Aadhaar authentication choice, consent and self-declaration | Aadhaar Authentication, Verification |
| 9 | Review & Submit | Check your details before sending them to our team | Verification |

---

## Step 1: Business Identity

| Field | Req | Type | Helper text | Placeholder / options | Key |
|---|---|---|---|---|---|
| Legal Name of Business (as per PAN) | * | Text | Enter exactly as in the PAN database | e.g. Acme Traders | `pan_name` |
| Business PAN | * | Text | Business PAN, or proprietor's PAN for a proprietorship | e.g. ABCDE1234F | `pan` |
| Trade Name | | Text | Name on your shop board or bills | e.g. Sri Lakshmi Stores | `business_name` |
| Additional Trade Names | | Repeatable text | You can add up to 9 | Add another trade name | `additional_trade_names` |
| Constitution of Business | * | Dropdown † | Checked against your PAN records | Proprietorship, Partnership, Hindu Undivided Family, Private Limited Company, Public Limited Company, Unlimited Company, One Person Company, Limited Liability Partnership, Foreign LLP, Foreign Company, Society / Club / Trust / AOP, Government Department, Local Authority, Statutory Body, Public Sector Undertaking, Others | `organization_type` |
| State / UT of Registration | * | Dropdown | GST registration is State-wise. This cannot be changed later in the application | Select State / UT | `reg_state` |
| District | * | Dropdown | Select a State / UT first | Choose District | `reg_district` |
| Proof of Constitution of Business | ? | Upload | For Others, Public Sector Undertaking and One Person Company (Certificate of Incorporation) | Choose file | `doc_constitution` |

## Step 2: Promoters & Authorised Signatory

### 2A. Promoter / Partner (repeatable, max 10, button: **Add person**)

| Field | Req | Type | Helper text | Placeholder / options | Key |
|---|---|---|---|---|---|
| Full Name | * | Text (first, middle, last) | As per PAN and Aadhaar. The name must match, or authentication can fail | First / Middle / Last name | `p_name` |
| Father's Name | * | Text | | Father's full name | `p_father_name` |
| Date of Birth | * | Date | DD-MM-YYYY | | `p_dob` |
| Gender | * | Dropdown † | | Male, Female, Others | `p_gender` |
| Mobile Number | * | Phone | 10-digit Indian mobile | 9876543210 | `p_mobile` |
| Email Address | * | Email | | name@example.in | `p_email` |
| Telephone (with STD code) | | Phone | Optional | 044 23456789 | `p_telephone` |
| Designation / Status | * | Text | e.g. Proprietor, Partner, Director, Karta | e.g. Director | `p_designation` |
| Designated Partner | ? | Checkbox | LLP and Foreign LLP only. Unticked means ordinary partner | | `p_designated_partner` |
| Director Identification Number (DIN) | ? | Number | Required for Private Limited, Public Limited, Unlimited, One Person Company and LLP Designated Partners | 8-digit DIN | `p_din` |
| Are you a citizen of India? | * | Yes / No | | | `p_indian_citizen` |
| Passport Number | ? | Text | Shown when citizen of India = No | | `p_passport` |
| PAN | * | Text | Personal PAN of this person | ABCDE1234F | `p_pan` |
| Aadhaar Number | * | Masked number | 12 digits. Needed for Aadhaar authentication | XXXX-XXXX-XXXX | `p_aadhaar` |
| Residential Address | * | Address block | Home address in India (same fields as Step 4 address) | | `p_address_*` |
| Photograph | * | Upload | PDF or JPEG, max 100 KB | Choose file | `p_photo` |
| Also Authorised Signatory? | * | Yes / No | If Yes, we copy these details to the signatory section | | `p_is_signatory` |

### 2B. Authorised Signatory (repeatable, max 10)

Same fields as 2A (name, DOB, gender, mobile, email, designation, DIN, citizenship, passport, PAN, Aadhaar, residential address, photograph), plus:

| Field | Req | Type | Helper text | Key |
|---|---|---|---|---|
| Primary Authorised Signatory | * | Checkbox | The main person who receives GST OTPs and signs the application | `s_primary` |
| Proof of Appointment | * | Upload | PDF or JPEG, max 1 MB | `s_appointment_proof` |

Aadhaar helper (businesses other than companies and LLPs): "With Aadhaar, you can e-sign GST returns without a Digital Signature Certificate."

### 2C. Authorised Representative

| Field | Req | Type | Helper text | Options | Key |
|---|---|---|---|---|---|
| Do you have an Authorised Representative? | * | Yes / No | A GST practitioner or other person acting for you | | `has_representative` |
| Representative Type | ? | Radio | | GST Practitioner, Other | `rep_type` |
| Enrolment ID | ? | Text | GST Practitioner only. Details are fetched on the portal | | `rep_enrolment_id` |
| Name, Designation, Mobile, Email | ? | Text | "Other" only | | `rep_*` |

## Step 3: Contact Details

| Field | Req | Type | Helper text | Placeholder | Key |
|---|---|---|---|---|---|
| Primary Mobile Number (OTP Linked) | * | Phone | GST OTPs will be sent here. Use the Primary Authorised Signatory's number | 9876543210 | `mobile` |
| Primary Email Address (OTP Linked) | * | Email | A separate GST OTP is sent here | email@example.in | `email` |
| Business Email Address | * | Email | Official email for the place of business | contact@example.in | `business_email` |
| Business Mobile Number | * | Phone | | 9876543210 | `business_mobile` |
| Business Telephone (with STD code) | | Phone | Optional | 044 23456789 | `business_telephone` |
| Business Fax (with STD code) | | Phone | Optional | | `business_fax` |

Step note: "Keep this phone and email with you. OTPs are valid for only 10 minutes."

## Step 4: Business Premises

### 4A. Principal Place of Business

Section helper: "The main location in this State, usually where your books of accounts are kept."

| Field | Req | Type | Helper text | Placeholder / options | Key |
|---|---|---|---|---|---|
| Building / Flat / Door No. | * | Text | | e.g. 12A | `addr_flat` |
| Floor No. † | | Text | Optional | | `addr_floor` |
| Name of Premises / Building | | Text | | Sri Lakshmi Complex | `addr_premises` |
| Road / Street | * | Text | | | `addr_road` |
| Locality / Sub-Locality | * | Text | Should match your PIN code | | `addr_locality` |
| City / Town / Village | * | Text | | | `addr_city` |
| State / UT | * | Read-only | Taken from Step 1 | | `addr_state` |
| District | * | Dropdown | | | `addr_district` |
| PIN Code | * | Number | 6-digit postal code | 600001 | `addr_pincode` |
| Map Location | | Map pin / lat-long | Search by address or PIN, drag the pin, then Confirm. Buttons: **Confirm**, **Reset Address** | 13.08, 80.27 | `addr_geo` |
| State Jurisdiction (Sector / Circle / Ward) | * | Dropdown | Our team can fill this if you are not sure | | `state_jurisdiction` |
| Centre Jurisdiction (Commissionerate, Division, Range) | * | 3 dropdowns | Our team can fill this if you are not sure | | `centre_*` |
| Nature of Possession of Premises | * | Dropdown † | | Own, Rented, Leased, Consent, Shared, Others | `possession_type` |
| Proof of Principal Place of Business | * | Upload | PDF or JPEG, max 1 MB. See the table below | Choose file | `doc_ppob` |
| SEZ Approval Proof for Premises | ? | Upload | SEZ Unit / Developer only. PDF or JPEG, max 1 MB | | `doc_sez_premises` |
| Business Activities at this Premises | * | Checkboxes † | Select all that apply | Factory / Manufacturing, Wholesale, Retail, Warehouse / Depot, Office / Sale Office, Supplier of Services, Export, Import, Works Contract, Leasing, Bonded Warehouse, EOU / STP / EHTP, Recipient of Goods or Services, Others | `premises_activities` |
| Do you have an Additional Place of Business? | * | Yes / No | | | `has_additional_place` |

**Which proof to upload** (helper under the upload):

| Premises | Upload |
|---|---|
| Own | Latest property tax receipt, or municipal khata copy, or electricity bill |
| Rented / Leased | Valid rent or lease agreement, plus the owner's ownership document (tax receipt / khata / electricity bill) |
| Consent / Shared / Other | Consent letter, plus the consenter's ownership document (khata / electricity bill) |
| More than one document | Merge into one file, choose **Others**, then proof type **Legal Ownership document** |

### 4B. Additional Places of Business (shown when Yes; repeatable)

Same address, contact, possession, activity and proof fields as 4A. Max 2 documents per place, PDF or JPEG, 1 MB. The same address cannot be both principal and additional. Button: **Add place**.

### 4C. Electricity details

| Field | Req | Type | Helper text | Key |
|---|---|---|---|---|
| Electricity Board / Unit | ? | Dropdown | | `electricity_board` |
| Consumer (CA) Number | ? | Text | Required in Andhra Pradesh, Assam, Gujarat, Odisha, Rajasthan, Maharashtra and Madhya Pradesh. Copy it from your electricity bill | `ca_number` |

## Step 5: Bank Information (optional, up to 10 accounts)

Step note: "The account must be linked to the business PAN. You can also add bank details after GSTIN is granted."

| Field | Req | Type | Helper text | Placeholder / options | Key |
|---|---|---|---|---|---|
| Number of Business Bank Accounts | | Number | Then add each account | e.g. 1 | `bank_count` |
| Account Number | | Number | Digits only | 3047845896 | `bank_account` |
| Type of Account | | Dropdown † | Must match the account number | Savings, Current, Cash Credit, Overdraft, Others | `bank_account_type` |
| IFS Code | | Text | 11-character IFSC. Bank and branch fill from this | SBIN0001624 | `ifsc` |
| Bank Name | | Auto | From IFSC | | `bank_name` |
| Branch | | Auto | From IFSC | | `branch` |
| Bank Proof | | Upload † | Cancelled cheque, passbook first page or statement | Choose file | `doc_bank` |

## Step 6: Goods & Services

Step note: "Add your top 5 goods and top 5 services."

| Field | Req | Type | Helper text | Placeholder | Key |
|---|---|---|---|---|---|
| Search Goods (HSN) | ? | Search + list, max 5 | Type the first 4 digits or a product name | e.g. 6105 or cotton | `hsn_codes` |
| Search Services (SAC) | ? | Search + list, max 5 | Type the first 4 digits or a service name | e.g. 9954 | `sac_codes` |

At least one goods or service entry should be required (our rule; the tutorial does not state it). Under Composition Category A (manufacturers), restricted goods return "No Results Found".

## Step 7: Registration Information

### 7A. Reason and dates

| Field | Req | Type | Helper text | Options | Key |
|---|---|---|---|---|---|
| Reason to Obtain Registration | * | Dropdown † | | Crossing the turnover threshold, Voluntary basis, Inter-State supply, Supply through e-commerce, Reverse charge liability, Transfer / succession of business, Death of proprietor, Merger / amalgamation, Demerger, Change in constitution, Input Service Distributor, SEZ Unit, SEZ Developer, Corporate Debtor under CIRP (IRP/RP), Others | `reg_reason` |
| Date of Commencement of Business | * | Date | For IRP/RP, the date of appointment | | `commencement_date` |
| Date on which Liability to Register Arose | ? | Date | Apply within 30 days of this date to be registered from it. Not needed for voluntary registration | | `liability_date` |

### 7B. Scheme options

| Field | Req | Type | Helper text | Key |
|---|---|---|---|---|
| Do you want the Composition Scheme? | * | Yes / No | Only if your turnover stays under the composition limit. Our team will confirm | `composition` |
| Composition Category | ? | Radio A / B | B = person eligible under section 10(2A) | `composition_category` |
| Category A Type | ? | Checkboxes (at least 1) † | Manufacturers (not of notified goods), restaurant services, other eligible suppliers | `composition_a_types` |
| Composition Declaration | ? | Checkbox | | `composition_declaration` |
| Are you a Casual Taxable Person? | * | Yes / No | Apply at least 5 days before starting business | `casual` |
| Estimated Supplies / Estimated Net Tax Liability | ? | Amount | Casual only. Advance tax is paid by challan | `casual_supplies`, `casual_tax` |
| Are you an SEZ Unit? | * | Yes / No | | `sez_unit` |
| Are you an SEZ Developer? | * | Yes / No | | `sez_developer` |
| E-commerce Operator liable under Section 9(5)? | * | Yes / No | | `ecom_9_5` |
| Physical presence in this State? | ? | Yes / No | 9(5) only. If No, give a representative below | `ecom_presence` |
| Representative Name, Mobile, Email, PAN | ? | Text | 9(5) without presence | `ecom_rep_*` |
| Option under Rule 14A | * | Yes / No + declaration | Yes only if monthly output tax liability is Rs 2.5 lakh or less. Needs Aadhaar authentication | `rule_14a` |
| Option under Rule 14B | * | Yes / No + declaration | For e-commerce-only sellers with no physical presence in this State, an active GSTIN elsewhere on the same PAN, and monthly output tax on supplies to registered persons of Rs 2.5 lakh or less | `rule_14b` |
| Home State GSTIN | ? | Text (15) | Rule 14B only. Same PAN, active, regular, different State | `home_gstin` |
| E-commerce Operator GSTIN | ? | Text (15) | Rule 14B only. The operator must approve your warehouse address | `eco_gstin` |

Rules to enforce: 14A and 14B cannot both be Yes. 14B cannot be combined with Composition, Casual, SEZ or 9(5). SEZ Unit and SEZ Developer cannot both be Yes, and either one disables Composition and Casual.

### 7C. SEZ details (SEZ only, all required)

Name of SEZ · Designation of Approving Authority · SEZ Entity ID · Approval Order Number · Approval Date of Order · Period of Validity (From / To; "To" no more than 10 years from today).

### 7D. Existing registrations (repeatable, button: **Add**)

| Field | Req | Type | Helper text | Key |
|---|---|---|---|---|
| Type of Registration | | Dropdown † | GSTIN, Central Sales Tax, Central Excise, Service Tax, Professional Tax, CIN / FCRN etc. | `exist_type` |
| Registration Number | ? | Text | Professional Tax: max 25 characters. CIN is required for One Person Company | `exist_number` |
| Date of Registration | ? | Date | DD-MM-YYYY. For GSTIN, the approval date must match | `exist_date` |

### 7E. Other licences

| Field | Req | Type | Key |
|---|---|---|---|
| State Excise Licence No. | | Text | `excise_licence_no` |
| Excise Licence Holder Name | | Text | `excise_holder_name` |

IRP/RP applicants also upload the CIRP notification and the appointment order (`doc_cirp`).

## Step 8: Declarations

| Field | Req | Type | Caption | Key |
|---|---|---|---|---|
| Aadhaar Authentication | * | Yes / No (default Yes) | "Do you want Aadhaar authentication?" Helper: "Choosing No means a visit to a GST Suvidha Kendra for photo capture and document verification." | `aadhaar_auth` |
| Persons to Authenticate | ? | Multi-select | Primary Authorised Signatory and one promoter / partner / director / Karta | `aadhaar_persons` |
| e-KYC Documents | ? | Upload | PDF or JPEG, max 2 MB per person | `doc_ekyc` |
| Place of Filing | * | Text | "City from which you are applying" | `filing_place` |
| Signing Signatory | * | Dropdown | Choose from the authorised signatories | `signing_signatory` |
| Signing Method | * | Radio | DSC (compulsory for companies and LLPs), Aadhaar e-Sign, EVC (OTP) | `signing_method` |

**Authentication consent** (checkbox *):
> I consent to Aadhaar authentication for the persons listed, and I understand I must complete it through the link sent to my mobile and email within the time allowed.

**Self declaration** (checkbox *, draft wording; get it reviewed):
> I declare that the information given above is true and correct to the best of my knowledge and that nothing has been concealed. I authorise TAXLA to prepare and file my GST registration application.

## Step 9: Review & Submit

| Element | Caption |
|---|---|
| Heading | Review & submit |
| Complete | {done} of {total} required details are filled. Everything required is filled in. |
| Incomplete | {done} of {total} required details are filled. You can submit now and our team will contact you for anything missing, or go back and complete the remaining fields. |
| Buttons | Back · Save draft · Save & continue · Submit details |
| Saved toast | Saved. |
| Success title | Thank you, your details are submitted |
| Success text | Our team will review your information for application {application_number}. We will contact you for the GST OTPs. You can reopen this link until {expiry}. |
| Link error | Link not available. This link is invalid or has expired. |

## Upload messages

| Case | Caption |
|---|---|
| Blank file | The document uploaded is blank. Kindly upload the document again. |
| Unclear file | The uploaded document may not be clearly legible. Click Retry to upload again, or Continue to use this document. |

---

## For the filing team (not shown to the client)

1. **Part A:** gst.gov.in > Services > Registration > New Registration > "Taxpayer". Enter State, District, legal name, PAN, email, mobile and CAPTCHA. Check the list of existing GSTINs on the PAN.
2. **OTP:** separate mobile and email OTPs, 10 minutes each. Note the **TRN**.
3. **Part B:** log in with TRN (one common OTP). My Saved Applications > Edit. If prompted, auto-populate from an existing GSTIN needs the signatory's OTP.
4. Fill the tabs, using **Save & Continue** on each.
5. **Verification:** Submit with DSC or EVC. DSC needs emSigner running.
6. **Aadhaar:** each selected person completes the emailed / SMS link, or books a biometric slot at a GSK. The link and the process have a 15-day limit.
7. **ARN** arrives by email and SMS. Track at Services > Registration > Track Application Status.

**Deadline:** an unsubmitted TRN is deleted after 15 days.

## Open points to check before building

- The tutorial contradicts itself on bank accounts: one note says optional since 27 Dec 2018, another says a new Bank Accounts tab was introduced from November 2026. This draft keeps the step optional.
- All `†` option lists come from general knowledge of the portal, not from the tutorial.
- Required marks on personal and address fields are mostly this draft's choice; the tutorial states few of them.
- The tutorial also describes **Multi-State Registration** (one Master TRN for several States). It is not covered here.
