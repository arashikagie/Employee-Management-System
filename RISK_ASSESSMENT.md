# **Qualitative Risk Assessment Plan**

## **Employee Management System (EMS)**

| Field                 | Details                                                                                    |
| --------------------- | ------------------------------------------------------------------------------------------ |
| **Course**            | CS 313 – Information Assurance and Security                                                |
| **Deliverable**       | Part 2: Qualitative Risk Assessment Plan                                                   |
| **System**            | Employee Management System (React, TypeScript, Vite, Chakra UI, Supabase)                  |
| **Document Owner**    | EMS Project Team                                                                           |
| **Classification**    | Internal – Academic                                                                        |
| **Version**           | 1.0                                                                                        |
| **Date**              | 23 December 2026                                                                           |
| **Review Cycle**      | Quarterly and whenever a major system, database, authentication, or security change occurs |
| **Related Documents** | `README.md`, project source code, Supabase configuration                                   |

## **Table of Contents**

1. Executive Summary
2. Purpose, Scope & Methodology
3. Task 1 — Context & Asset Identification
4. Task 2 — Threat & Vulnerability Analysis
5. Task 3 — 5×5 Risk Scoring & Prioritization
6. Task 4 — Justification & Defense
7. Risk Treatment & Residual Risk Roadmap
8. Governance, Monitoring & Review
9. Appendices
10. References

## **1. Executive Summary**

This Qualitative Risk Assessment Plan identifies and evaluates the information security risks associated with the Employee Management System (EMS). The system is a web-based application developed using React, TypeScript, Vite, Chakra UI, and Supabase. It provides user authentication, employee record management, and administrator-controlled user management.

The assessment follows the risk management process discussed in the CS 313 course: **Context and Asset Identification, Threat and Vulnerability Analysis, Risk Scoring and Prioritization, Risk Treatment, and Continuous Monitoring.** It uses a 5×5 Likelihood–Impact matrix to determine the severity of each identified risk.

The current employee record structure contains the following information:

- First name
- Middle name
- Last name
- Extension name
- Email address
- Phone number

The previous `department`, `position`, `salary`, and `address` fields are no longer part of the current employee model and are therefore excluded from this assessment.

### **1.1 Key Findings**

1. **Database access control requires verification.** The project README contains example SQL policies that grant broad access to the `ems-employees` and `ems-users` tables. These examples are not proof that the same policies are currently active in the production Supabase project. The deployed policies, table grants, and view permissions must be checked before the database can be considered secure.
2. **Employee operations are handled through a secure Edge Function for administrators.** The `employee-secure` function verifies the user's session, checks administrator status, validates employee information, and performs employee CRUD operations using the service-role client. This is an important security control, but its effectiveness depends on preventing unauthorized direct access to the underlying database tables.
3. **Phone encryption is implemented using AES-256-GCM.** The employee Edge Function encrypts phone numbers using a 32-byte key and a randomly generated 12-byte initialization vector. The encrypted value uses a `v1:` prefix. However, key protection, rotation, recovery, and direct database-write restrictions still require attention.
4. **User invitation delivery is not currently considered an available system capability.** The source code contains the `user-secure` invitation function, but the invitation process encountered Supabase email rate-limit restrictions. The feature must not be treated as reliably operational until invitation delivery is successfully tested under the intended deployment configuration.
5. **Authentication and session security need further hardening.** The Supabase configuration enables signup, sets a minimum password length of six characters, and does not enable MFA. These settings increase the importance of restricting account creation and protecting administrator accounts.
6. **Audit logging and recovery procedures need documented evidence.** Application error messages and function logs are not a replacement for a structured audit trail. Backup configuration, restoration testing, and incident response procedures should also be documented.

### **1.2 Overall Risk Posture**

The EMS already implements several useful security controls, including authenticated access, administrator checks in the employee Edge Function, server-side employee validation, and AES-256-GCM phone encryption.

However, a source-code review alone cannot confirm the actual security of the deployed Supabase database. The live RLS policies, grants, employee view definition, and access behavior must be verified separately.

The most important security priority is to ensure that users cannot bypass the application and access or modify employee and user records through direct API requests. The database must enforce the same access restrictions expected by the application interface.

**Risk assessment limitation:** The ratings in this document are based on the available project source, README examples, and configuration. They should be updated after the live Supabase configuration has been inspected and tested.

## **2. Purpose, Scope & Methodology**

### **2.1 Purpose**

This assessment aims to:

- Identify and classify the information assets used by the Employee Management System.
- Identify realistic threats and vulnerabilities affecting employee records, user accounts, authentication, and system availability.
- Evaluate identified risks using a 5×5 Likelihood–Impact matrix.
- Explain the reasons behind the assigned likelihood and impact ratings.
- Recommend appropriate technical and administrative security controls.
- Establish a remediation and monitoring plan to reduce the possibility of unauthorized access, data exposure, data modification, and service disruption.

### **2.2 Scope and Boundaries**

**In scope:**

- React and TypeScript frontend application.
- Login, logout, session handling, and protected routes.
- Administrator and regular-user access restrictions.
- Supabase Authentication.
- Supabase PostgreSQL tables:
  - `ems-employees`
  - `ems-users`
- The `ems-employees-public` database view used by non-administrator users.
- The `employee-secure` Supabase Edge Function.
- The `user-secure` Supabase Edge Function and its invitation workflow.
- Phone number encryption and decryption.
- Supabase Row Level Security (RLS), table grants, and database permissions.
- Application source code, dependencies, repository, and deployment configuration.
- Secrets and environment variables.
- Backup, recovery, monitoring, and privacy-related procedures.

**Out of scope:**

- Physical security of Supabase and hosting-provider data centers.
- Internal security controls operated exclusively by third-party providers.
- Unrelated university networks and personal devices.
- Security controls of external email providers beyond their integration with the application.

### **2.3 Application and UI Context**

The application provides the following main pages and functions:

| Page / Component  | Access                       | Description                                                                                                                                                                        |
| ----------------- | ---------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `/login`          | Public                       | Allows users to authenticate using their email address and password.                                                                                                               |
| `/dashboard`      | Authenticated users          | Displays the system dashboard and available employee information.                                                                                                                  |
| `/employees`      | Authenticated users          | Displays employee records. Administrators can perform employee CRUD operations through the secure Edge Function.                                                                   |
| `/users`          | Administrators               | Displays registered user accounts and administrator roles.                                                                                                                         |
| `employee-secure` | Authenticated administrators | Handles employee listing, creation, updating, deletion, validation, and phone encryption/decryption.                                                                               |
| `user-secure`     | Authenticated administrators | Contains the server-side user invitation workflow. Invitation delivery is not currently treated as an operational feature because of the encountered email rate-limit restriction. |

The application uses frontend role checks to control navigation and visibility. These checks improve the user interface but must not be treated as the only security mechanism. Database policies and server-side authorization must enforce access restrictions independently.

### **2.4 Methodology**

The assessment follows these steps:

1. Review the project README, Supabase configuration, employee and user types, React hooks, protected routes, and Edge Functions.
2. Identify important assets and classify them according to confidentiality, integrity, and availability.
3. Identify threats and vulnerabilities that could affect the assets.
4. Evaluate each scenario using the 5×5 Likelihood–Impact matrix.
5. Assign a risk score by multiplying likelihood and impact.
6. Prioritize risks according to their scores and possible consequences.
7. Recommend mitigation, avoidance, transfer, or acceptance strategies.
8. Define evidence and testing activities to verify whether the recommended controls are effective.

### **2.5 Key Assumptions and Limitations**

- The current employee model contains only the employee name fields, email, and phone number, together with the record ID and creation timestamp.
- The `department`, `position`, `salary`, and `address` fields are excluded because they are no longer part of the current employee model.
- The `employee-secure` Edge Function uses AES-256-GCM for phone number encryption.
- The `ems-employees-public` view is used by non-administrator users, but its deployed SQL definition is not included in the project ZIP.
- The README contains permissive example RLS policies. Their presence does not establish that the same policies are active in the deployed database.
- The actual production database grants and RLS policies must be inspected separately.
- The `user-secure` invitation function remains in the source code, but successful invitation delivery is not confirmed because of the Supabase email rate-limit issue.
- No independent penetration test or formal security audit is included in the available project evidence.
- Backup schedules, restoration tests, and production monitoring arrangements must be verified separately.

## **3. Task 1 — Context & Asset Identification**

### **3.1 System Context and Data Flow**

The EMS uses a React frontend connected to Supabase Authentication, PostgreSQL, PostgREST, and Supabase Edge Functions.

```plaintext
                    User Browser
                         |
                         |
                 React Frontend (EMS)
                         |
             +-----------+-----------+
             |                       |
             |                       |
       Supabase Auth             Supabase API
       Login / Session          PostgREST / RLS
             |                       |
             |                +------+------+
             |                |             |
             |           ems-users    ems-employees
             |                |             |
             |                |       ems-employees-public
             |                |
             +----------------+
                         |
                         |
                 Supabase Edge Functions
                         |
              +----------+----------+
              |                     |
        employee-secure         user-secure
              |                     |
        Employee CRUD          User invitation
        Phone encryption       Admin verification
        Admin verification
              |
              |
       Supabase PostgreSQL
```

**Main trust boundaries:**

1. Browser to Supabase Authentication.
2. Browser to Supabase PostgREST API.
3. Browser to Supabase Edge Functions.
4. Edge Functions to the PostgreSQL database.
5. Source repository to the deployment environment.

The public Supabase anon key is expected to be present in the frontend. It must not be treated as a secret. Database security must therefore depend on correctly configured RLS policies, grants, and server-side authorization.

### **3.2 Baseline Security Controls Implemented**

| Control              | Implementation                                                            | Assessment                                                                                                 |
| -------------------- | ------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------- |
| Authentication       | Supabase email/password authentication                                    | Implemented; password and signup settings need further hardening.                                          |
| Protected routes     | Protected layout checks the current session                               | Implemented; profile verification behavior should be reviewed.                                             |
| Role-based UI access | Administrator status controls access to administrator pages and actions   | Implemented at the interface level; database and server-side enforcement remain necessary.                 |
| Employee CRUD        | `employee-secure` Edge Function handles administrator employee operations | Implemented with JWT and administrator checks.                                                             |
| Phone encryption     | AES-256-GCM encryption in `employee-secure`                               | Implemented on the Edge Function path.                                                                     |
| Employee validation  | Server-side validation in `employee-secure`                               | Implemented for employee operations handled by the function.                                               |
| User listing         | `useUsers.ts` retrieves user profiles from `ems-users`                    | Implemented; access depends on the live database policies.                                                 |
| User invitation      | `user-secure` contains an invitation workflow                             | Present in source code, but successful email delivery is not currently confirmed.                          |
| Secret separation    | Service-role key and phone encryption key are used by the Edge Function   | Appropriate separation in the inspected source; secret rotation and repository scanning need verification. |
| Database RLS         | README includes example RLS policies                                      | Live production policies and grants require independent verification.                                      |

### **3.3 Asset Inventory**

**Classification key:**

- **Public:** Information intended for public access.
- **Internal:** Information intended for authorized organization users.
- **Confidential:** Personal or business information that requires protection.
- **Restricted:** Highly sensitive information, credentials, or security-critical assets.

| ID   | Asset                          | Type / Location                                     | Fields / Description                                                                   | Classification          | CIA Priority                  | Why It Matters                                                                          |
| ---- | ------------------------------ | --------------------------------------------------- | -------------------------------------------------------------------------------------- | ----------------------- | ----------------------------- | --------------------------------------------------------------------------------------- |
| A-01 | `ems-employees`                | Supabase PostgreSQL table                           | Employee ID, names, email, phone, creation timestamp                                   | Confidential            | C: High, I: High, A: High     | Main employee record storage.                                                           |
| A-02 | Employee names                 | `ems-employees` fields                              | `f_name`, `m_name`, `l_name`, `ext_name`                                               | Confidential            | C: Medium, I: High, A: Medium | Identifies employees and must remain accurate.                                          |
| A-03 | Employee email                 | `ems-employees.email`                               | Employee email address                                                                 | Confidential            | C: High, I: High, A: Medium   | Personal contact information that can be used for phishing or identity-related attacks. |
| A-04 | Employee phone                 | `ems-employees.phone`                               | AES-256-GCM encrypted phone number                                                     | Restricted              | C: High, I: High, A: Medium   | Sensitive contact information protected through encryption.                             |
| A-05 | `ems-users`                    | Supabase PostgreSQL table                           | User ID, full name, email, administrator status                                        | Restricted              | C: High, I: High, A: High     | Contains user profiles and administrator authorization information.                     |
| A-06 | `ems-employees-public`         | Supabase database view                              | Employee information retrieved by non-administrator users                              | Confidential / Internal | C: High, I: High, A: Medium   | Must expose only the information approved for regular users.                            |
| A-07 | `employee-secure`              | Supabase Edge Function                              | Employee CRUD, administrator verification, validation, phone encryption and decryption | Restricted              | C: High, I: High, A: High     | Main server-side control for employee operations.                                       |
| A-08 | `user-secure`                  | Supabase Edge Function                              | Administrator verification and user invitation workflow                                | Restricted              | C: High, I: High, A: Medium   | Handles privileged user-management operations.                                          |
| A-09 | Supabase Authentication        | Managed service                                     | Email/password authentication, sessions, JWT, refresh tokens                           | Restricted              | C: High, I: High, A: High     | Controls system identity and access.                                                    |
| A-10 | `PHONE_ENCRYPTION_KEY`         | Edge Function environment secret                    | 32-byte AES-256-GCM key                                                                | Restricted              | C: High, I: High, A: High     | Protects encrypted phone numbers.                                                       |
| A-11 | `SUPABASE_SERVICE_ROLE_KEY`    | Edge Function environment secret                    | Privileged Supabase service-role credential                                            | Restricted              | C: High, I: High, A: High     | Can bypass normal RLS restrictions and must remain server-side.                         |
| A-12 | Supabase anon key              | Frontend environment                                | Public client API key                                                                  | Public                  | C: Low, I: High               | Public by design; security depends on database policies and authorization.              |
| A-13 | Supabase REST API and RLS      | Database API and access-control layer               | Database access, policies, and grants                                                  | Restricted              | C: High, I: High, A: High     | Enforces access restrictions for database requests.                                     |
| A-14 | React frontend                 | Application source                                  | Login, dashboard, employees, users, and UI components                                  | Public / Internal       | C: Medium, I: High, A: High   | Provides the application interface and communicates with Supabase.                      |
| A-15 | Source repository              | GitHub repository                                   | Application source, configuration, dependency files                                    | Internal                | C: High, I: High, A: High     | Source integrity affects application security and deployment.                           |
| A-16 | Dependencies                   | npm packages and lockfile                           | React, Supabase client, Chakra UI, and other packages                                  | Internal                | C: Medium, I: High, A: High   | Vulnerable or malicious dependencies may compromise the application.                    |
| A-17 | Hosting environment            | Static hosting provider                             | Deployed frontend application                                                          | Public                  | C: Low, I: High, A: High      | Provides access to the EMS application.                                                 |
| A-18 | Backups and recovery data      | Supabase and external backup storage, if configured | Database copies and recovery information                                               | Restricted              | C: High, I: High, A: High     | Needed to recover from accidental deletion, corruption, or service disruption.          |
| A-19 | Audit logs and monitoring      | Application and provider logs                       | Authentication, administrative actions, errors, and security events                    | Internal / Restricted   | C: High, I: High, A: High     | Supports incident detection, investigation, and accountability.                         |
| A-20 | Privacy and governance records | Organizational documentation                        | Privacy notice, data retention, access procedures, and incident records                | Confidential            | C: High, I: High, A: Medium   | Supports responsible handling of employee personal information.                         |

### **3.4 Employee Data Classification**

The current employee record model is limited to the following fields:

| Field        | Description                       | Classification | Security Consideration                                                     |
| ------------ | --------------------------------- | -------------- | -------------------------------------------------------------------------- |
| `id`         | Unique employee record identifier | Internal       | Must not be modified by unauthorized users.                                |
| `f_name`     | Employee first name               | Confidential   | Personal information requiring access control.                             |
| `m_name`     | Employee middle name              | Confidential   | Personal information requiring access control.                             |
| `l_name`     | Employee last name                | Confidential   | Personal information requiring access control.                             |
| `ext_name`   | Employee name extension           | Confidential   | Personal information requiring access control.                             |
| `email`      | Employee email address            | Confidential   | Must not be exposed to unauthorized users.                                 |
| `phone`      | Encrypted employee phone number   | Restricted     | Must remain encrypted in database storage and protected during decryption. |
| `created_at` | Record creation timestamp         | Internal       | Supports record tracking and administration.                               |

The following fields are excluded from the current assessment because they are no longer part of the employee model:

- `department`
- `position`
- `salary`
- `address`

Any future addition of these or other fields must trigger an update to the asset inventory, data classification, and risk register.

## **4. Task 2 — Threat & Vulnerability Analysis**

### **4.1 Threat Actors and Sources**

The following threat actors and sources were considered:

- **Unauthenticated attacker:** Attempts to access database records or authentication endpoints without a valid user account.
- **Regular authenticated user:** Attempts to access administrator functions or information beyond the user's permissions.
- **Compromised administrator account:** An attacker obtains administrator credentials or an active administrator session.
- **Malicious insider:** An authorized user intentionally accesses, changes, or discloses employee information without a legitimate purpose.
- **Accidental user error:** An authorized user unintentionally changes or deletes records.
- **Third-party or dependency threat:** A vulnerable or malicious package affects the frontend or deployment process.
- **Service provider disruption:** An outage or account issue affects the application's availability.

### **4.2 Identified Vulnerabilities**

| ID   | Asset / Component       | Vulnerability or Weakness                                                                                                    | Possible Threat                            | Existing Control                                                         | Possible Consequence                                                                            | Related Risks |
| ---- | ----------------------- | ---------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------ | ------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------- | ------------- |
| V-01 | `ems-employees`         | Actual production RLS policies and grants are not included in the repository and must be verified.                           | Unauthorized API user                      | Employee operations use an Edge Function for administrators.             | Direct database access may bypass application restrictions if policies are permissive.          | R-01, R-02    |
| V-02 | `ems-users`             | Administrator status is stored in a database field and must be protected against unauthorized modification.                  | Regular user or attacker                   | Edge Functions check `is_admin` before privileged operations.            | Unauthorized administrator access if database permissions are misconfigured.                    | R-03          |
| V-03 | `ems-employees-public`  | The deployed view definition and its grants are not included in the repository.                                              | Unauthorized user                          | Non-administrator employee listing uses the view.                        | Exposure of information beyond the intended public employee fields.                             | R-04          |
| V-04 | Supabase Authentication | Signup is enabled in the supplied configuration.                                                                             | Unaffiliated user                          | Protected routes require a valid session.                                | Unapproved accounts may obtain authenticated application access.                                | R-05          |
| V-05 | Supabase Authentication | Minimum password length is six characters and MFA is disabled in the supplied configuration.                                 | Credential attacker                        | Supabase authentication and session handling.                            | Account compromise, especially if an administrator account is targeted.                         | R-06          |
| V-06 | `employee-secure`       | Phone encryption depends on a single environment key.                                                                        | Attacker or operational error              | AES-256-GCM encryption and server-side secret storage.                   | Phone data may be exposed if the key is compromised or become unrecoverable if the key is lost. | R-07          |
| V-07 | Employee CRUD           | Direct database writes could bypass the Edge Function if table permissions allow them.                                       | Unauthorized API user                      | Employee writes are routed through `employee-secure` in the application. | Plaintext phone values, invalid records, or unauthorized modifications.                         | R-08          |
| V-08 | `user-secure`           | User invitation delivery depends on Supabase email service limits and deployment configuration.                              | Service limitation or operational failure  | Server-side administrator verification and validation.                   | User onboarding may fail or become unavailable.                                                 | R-09          |
| V-09 | `ProtectedLayout`       | A valid session and an active authorized profile should be checked separately.                                               | Unapproved authenticated account           | Session verification and administrator status handling.                  | A user without a valid application profile may reach parts of the authenticated interface.      | R-05          |
| V-10 | Administrator access    | Administrator accounts have access to sensitive employee information.                                                        | Compromised account or malicious insider   | Administrator verification in the Edge Function.                         | Unauthorized viewing or modification of employee records.                                       | R-10          |
| V-11 | Audit and monitoring    | No complete structured application audit trail is established by the inspected source.                                       | Malicious user or insider                  | Function error logging.                                                  | Suspicious activities may not be detected or investigated effectively.                          | R-11          |
| V-12 | Privacy governance      | Privacy notice, retention procedures, and incident response documentation are not established in the inspected repository.   | Accidental non-compliance or complaint     | General application access controls.                                     | Privacy compliance and accountability issues.                                                   | R-12          |
| V-13 | Service-role key        | The service-role key has high privileges and must remain secret.                                                             | Attacker or malicious contributor          | Key is used in server-side Edge Functions.                               | Database compromise if the key is exposed.                                                      | R-13          |
| V-14 | Session and JWT         | No application-level idle timeout is evidenced in the inspected source.                                                      | Session theft or shared-device misuse      | Supabase session management and refresh-token rotation.                  | Unauthorized use of an active session.                                                          | R-14          |
| V-15 | npm dependencies        | The project uses a dependency tree that requires regular vulnerability review.                                               | Malicious package or supply-chain attacker | Dependency lockfile.                                                     | Application compromise or data exposure.                                                        | R-15          |
| V-16 | GitHub repository       | Repository and deployment permissions must be protected.                                                                     | Compromised contributor or token           | Git-based source control.                                                | Unauthorized code changes or deployment.                                                        | R-16          |
| V-17 | Edge Functions          | Wildcard CORS is configured in the inspected function source, and application-level per-user rate limiting is not evidenced. | Automated abuse or excessive requests      | JWT verification and administrator checks.                               | Increased function usage, cost, or service degradation.                                         | R-17          |
| V-18 | Hosting and database    | The system depends on external hosting and Supabase services.                                                                | Provider outage or account disruption      | Managed cloud services.                                                  | Temporary loss of application availability.                                                     | R-18          |
| V-19 | Backups                 | Backup configuration and successful restoration tests are not evidenced in the project source.                               | Accidental deletion or database failure    | Provider-managed backup features may be available.                       | Data loss or prolonged recovery.                                                                | R-19          |
| V-20 | Frontend rendering      | User-provided values are displayed in application tables and forms.                                                          | Cross-site scripting attacker              | React's default output escaping.                                         | Session compromise or unauthorized actions if an injection weakness is introduced.              | R-20          |

### **4.3 Asset–Threat Pairing Summary**

| Asset Group                            | Primary Threats                                 | Key Vulnerabilities |
| -------------------------------------- | ----------------------------------------------- | ------------------- |
| `ems-employees`                        | Unauthorized reading, modification, or deletion | V-01, V-07          |
| `ems-users` and administrator roles    | Unauthorized privilege changes                  | V-02                |
| `ems-employees-public`                 | Excessive exposure of employee information      | V-03                |
| Supabase Authentication                | Unapproved signup and account compromise        | V-04, V-05, V-09    |
| `employee-secure` and encryption key   | Key compromise and encryption bypass            | V-06, V-07          |
| `user-secure`                          | Invitation delivery failure                     | V-08                |
| Administrator accounts                 | Unauthorized privileged access                  | V-10, V-14          |
| Audit and privacy governance           | Undetected incidents and compliance issues      | V-11, V-12          |
| Service-role key and source repository | Secret exposure and malicious code changes      | V-13, V-16          |
| Dependencies and Edge Functions        | Supply-chain and availability threats           | V-15, V-17          |
| Hosting and backups                    | Service disruption and data loss                | V-18, V-19          |
| Frontend                               | Cross-site scripting and session exposure       | V-20                |

## **5. Task 3 — 5×5 Risk Scoring & Prioritization**

### **5.1 Likelihood Scale (1–5)**

| Rating | Label          | Description                                                                              |
| ------ | -------------- | ---------------------------------------------------------------------------------------- |
| 1      | Rare           | Very unlikely to occur; strong and verified controls are in place.                       |
| 2      | Unlikely       | Possible, but requires special access, conditions, or significant effort.                |
| 3      | Possible       | Could occur; a known threat or weakness exists, but some controls are present.           |
| 4      | Likely         | Expected to occur because the weakness is easily accessible or controls are ineffective. |
| 5      | Almost Certain | Expected to occur or is already occurring; no effective control is present.              |

### **5.2 Impact Scale (1–5)**

| Rating | Label        | Description                                                                                                                 |
| ------ | ------------ | --------------------------------------------------------------------------------------------------------------------------- |
| 1      | Negligible   | Minimal effect on the system; no meaningful data exposure or operational disruption.                                        |
| 2      | Minor        | Limited internal impact; small inconvenience or easily recoverable issue.                                                   |
| 3      | Moderate     | Noticeable operational disruption, limited personal data exposure, or internal complaints.                                  |
| 4      | Major        | Significant employee information exposure, account compromise, legal concerns, or substantial recovery effort.              |
| 5      | Catastrophic | Full database or administrator compromise, major personal data breach, or severe loss of system availability and integrity. |

### **5.3 Risk Score and Action Thresholds**

**Risk Score = Likelihood (L) × Impact (I)**

| Score | Rating       | Required Action                                                          | Target                 |
| ----- | ------------ | ------------------------------------------------------------------------ | ---------------------- |
| 1–4   | **Low**      | Monitor and accept with documented approval.                             | Quarterly review       |
| 5–9   | **Medium**   | Apply appropriate security improvements and monitor the risk.            | Within 90 days         |
| 10–15 | **High**     | Prioritize remediation and assign a responsible owner.                   | Within 30 days         |
| 16–25 | **Critical** | Immediate escalation and urgent corrective action before production use. | Immediate / 0–72 hours |

### **5.4 5×5 Risk Matrix**

Rows represent Likelihood, while columns represent Impact. Each cell shows the resulting score and risk rating.

| Likelihood \ Impact    | 1 – Negligible | 2 – Minor  | 3 – Moderate | 4 – Major     | 5 – Catastrophic |
| ---------------------- | -------------- | ---------- | ------------ | ------------- | ---------------- |
| **5 – Almost Certain** | 5 (Medium)     | 10 (High)  | 15 (High)    | 20 (Critical) | 25 (Critical)    |
| **4 – Likely**         | 4 (Low)        | 8 (Medium) | 12 (High)    | 16 (Critical) | 20 (Critical)    |
| **3 – Possible**       | 3 (Low)        | 6 (Medium) | 9 (Medium)   | 12 (High)     | 15 (High)        |
| **2 – Unlikely**       | 2 (Low)        | 4 (Low)    | 6 (Medium)   | 8 (Medium)    | 10 (High)        |
| **1 – Rare**           | 1 (Low)        | 2 (Low)    | 3 (Low)      | 4 (Low)       | 5 (Medium)       |

### **5.5 Risk Register — Current-State Assessment**

The following scores reflect the source-code and configuration review. Risks involving live database policies are treated as unresolved until the deployed Supabase configuration is verified.

| Risk ID  | Asset and Threat Scenario                                                                                                                                                 | Likelihood   | Impact           | Score  | Rating and Action                       | Justification / Rationale                                                                                                                                                                                                                                                    |
| -------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------ | ---------------- | ------ | --------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **R-01** | `ems-employees` — Unauthorized users access employee records directly through the Supabase REST API if deployed RLS policies or grants are too permissive.                | 3 (Possible) | 5 (Catastrophic) | **15** | **High** — Remediate within 30 days     | The README contains example policies that allow broad public access. The live policies are not included in the ZIP, so exposure cannot be confirmed. If these permissions are active, an attacker may bypass the frontend and access employee records.                       |
| **R-02** | `ems-employees-public` — Non-administrator users receive more employee information than intended because the database view exposes excessive columns.                     | 3 (Possible) | 4 (Major)        | **12** | **High** — Remediate within 30 days     | The application uses this view for non-administrator employee listing, but its deployed definition is not available in the repository. The view must be inspected to confirm that only approved information is returned.                                                     |
| **R-03** | `ems-users` — Unauthorized modification of `is_admin` allows a regular user to gain administrator privileges.                                                             | 3 (Possible) | 5 (Catastrophic) | **15** | **High** — Remediate within 30 days     | Administrator status is stored in `ems-users` and is checked by the Edge Functions. If a user can modify this field through direct database access, the server-side administrator check may trust an unauthorized role change. Live UPDATE permissions must be tested.       |
| **R-04** | Supabase Authentication — Unapproved users create accounts because signup is enabled in the supplied configuration.                                                       | 3 (Possible) | 3 (Moderate)     | **9**  | **Medium** — Remediate within 90 days   | The configuration enables signup even though the application does not provide a normal public registration page. An account created through an available authentication endpoint may still obtain a valid session. Access must also require an approved application profile. |
| **R-05** | Supabase Authentication — Weak passwords or lack of MFA allow an attacker to compromise an administrator account.                                                         | 3 (Possible) | 4 (Major)        | **12** | **High** — Remediate within 30 days     | The supplied configuration sets a minimum password length of six characters and does not enable MFA. An administrator account compromise could expose or modify employee information.                                                                                        |
| **R-06** | `PHONE_ENCRYPTION_KEY` — Key compromise or loss exposes encrypted phone numbers or makes them unrecoverable.                                                              | 2 (Unlikely) | 5 (Catastrophic) | **10** | **High** — Remediate within 30 days     | The key is used by the Edge Function and is not intended for frontend exposure. However, the application depends on this key to decrypt stored phone numbers. A documented backup, recovery, and rotation procedure is needed.                                               |
| **R-07** | `ems-employees` — Direct database writes bypass the validation and encryption performed by `employee-secure`.                                                             | 3 (Possible) | 4 (Major)        | **12** | **High** — Remediate within 30 days     | The application routes employee CRUD operations through the Edge Function, where validation and phone encryption are applied. If direct INSERT or UPDATE permissions remain available, a separate API request may bypass these controls.                                     |
| **R-08** | `user-secure` — User invitation delivery fails because of email rate limits or incorrect deployment configuration.                                                        | 4 (Likely)   | 2 (Minor)        | **8**  | **Medium** — Remediate within 90 days   | The invitation function exists in the source, but the invitation process encountered a Supabase email rate-limit error. The feature should not be relied upon until delivery and the production redirect configuration are successfully tested.                              |
| **R-09** | Protected layout — A user with a valid Supabase session but no valid application profile may still reach authenticated parts of the interface.                            | 3 (Possible) | 3 (Moderate)     | **9**  | **Medium** — Remediate within 90 days   | The inspected protected-layout logic should be reviewed to ensure that a valid session alone is not sufficient. The application should verify that an active `ems-users` profile exists before granting access to protected pages.                                           |
| **R-10** | Administrator account — An authorized administrator misuses access to view, modify, or disclose employee information.                                                     | 2 (Unlikely) | 4 (Major)        | **8**  | **Medium** — Remediate within 90 days   | Administrators can retrieve employee information through the secure function. Without detailed audit records and clear access procedures, inappropriate use may be difficult to detect or investigate.                                                                       |
| **R-11** | Audit logging — Unauthorized activity cannot be fully traced because structured application audit records are not evidenced in the source.                                | 3 (Possible) | 3 (Moderate)     | **9**  | **Medium** — Remediate within 90 days   | Error logging is present, but error messages do not provide a complete record of who performed each administrative action. Structured logs should record relevant events without storing sensitive plaintext data.                                                           |
| **R-12** | Privacy governance — Employee personal information is processed without clearly documented privacy notices, retention procedures, and incident response responsibilities. | 3 (Possible) | 4 (Major)        | **12** | **High** — Remediate within 30 days     | The repository does not establish a complete privacy governance package. The organization should document the purpose of collection, access restrictions, retention, disposal, and incident response procedures.                                                             |
| **R-13** | `SUPABASE_SERVICE_ROLE_KEY` — Exposure of the service-role key allows an attacker to perform privileged database operations.                                              | 2 (Unlikely) | 5 (Catastrophic) | **10** | **High** — Remediate within 30 days     | The key is used by server-side Edge Functions and must never be included in frontend code or the public repository. If exposed, it could bypass normal database access restrictions.                                                                                         |
| **R-14** | Session and JWT — A stolen or unattended authenticated session is used by another person.                                                                                 | 2 (Unlikely) | 4 (Major)        | **8**  | **Medium** — Remediate within 90 days   | Supabase manages sessions and refresh-token rotation is enabled in the supplied configuration. However, an application-level idle timeout is not evidenced, so shared-device and session-theft risks remain.                                                                 |
| **R-15** | npm dependencies — A vulnerable or malicious package compromises the frontend application.                                                                                | 2 (Unlikely) | 4 (Major)        | **8**  | **Medium** — Remediate within 90 days   | The application depends on third-party npm packages. A compromised dependency could affect application behavior or expose user sessions. Regular dependency scanning and package review are recommended.                                                                     |
| **R-16** | GitHub repository and deployment — Unauthorized source-code changes affect the deployed application.                                                                      | 2 (Unlikely) | 4 (Major)        | **8**  | **Medium** — Remediate within 90 days   | The source repository is part of the deployment process. Compromised accounts, access tokens, or unreviewed changes may introduce malicious code or security weaknesses.                                                                                                     |
| **R-17** | Supabase Edge Functions — Repeated requests cause excessive function usage or service degradation.                                                                        | 3 (Possible) | 2 (Minor)        | **6**  | **Medium** — Remediate within 90 days   | The inspected functions use wildcard CORS, and application-level per-user rate limiting is not evidenced. JWT verification and administrator checks reduce unauthorized access but do not fully prevent excessive requests from valid users.                                 |
| **R-18** | Hosting and Supabase services — Provider outage or account disruption makes the EMS temporarily unavailable.                                                              | 2 (Unlikely) | 3 (Moderate)     | **6**  | **Medium** — Remediate within 90 days   | The application depends on external hosting and Supabase services. A provider outage may prevent users from accessing employee records and administrative functions.                                                                                                         |
| **R-19** | Database backups — Accidental deletion, corruption, or service failure causes employee data loss when restoration procedures are unavailable or untested.                 | 2 (Unlikely) | 5 (Catastrophic) | **10** | **High** — Remediate within 30 days     | The project source does not provide evidence of a tested backup and recovery procedure. Database restoration must be tested to confirm that employee records can be recovered.                                                                                               |
| **R-20** | React frontend — Malicious input causes cross-site scripting or unsafe script execution.                                                                                  | 1 (Rare)     | 4 (Major)        | **4**  | **Low** — Monitor and maintain controls | React automatically escapes ordinary rendered text, which reduces the likelihood of common injection issues. Continued validation and secure rendering practices are still necessary.                                                                                        |

### **5.6 Risk Profile Summary**

| Rating    | Score Range | Count  | Risk IDs                                                   |
| --------- | ----------- | ------ | ---------------------------------------------------------- |
| Critical  | 16–25       | 0      | None                                                       |
| High      | 10–15       | 9      | R-01, R-02, R-03, R-05, R-06, R-07, R-12, R-13, R-19       |
| Medium    | 5–9         | 10     | R-04, R-08, R-09, R-10, R-11, R-14, R-15, R-16, R-17, R-18 |
| Low       | 1–4         | 1      | R-20                                                       |
| **Total** |             | **20** |                                                            |

**Important interpretation:** The absence of a Critical score does not mean the database is confirmed secure. R-01 and R-03 remain High because the deployed database permissions have not been verified from the supplied source. If testing confirms that anonymous or regular users can access or modify restricted records, the affected risks must be rescored immediately.

### **5.7 Prioritized Remediation Order**

| Priority                                      | Target         | Risks                                                | Required Actions                                                                                                                                                                                                                  |
| --------------------------------------------- | -------------- | ---------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **P0 — Database and Access Verification**     | Immediate      | R-01, R-02, R-03, R-07, R-09                         | Inspect deployed RLS policies and grants; test anonymous and regular-user access; confirm the employee view exposes only approved columns; prevent unauthorized modification of administrator roles; verify active user profiles. |
| **P1 — Authentication and Sensitive Data**    | Within 30 days | R-05, R-06, R-12, R-13, R-19                         | Strengthen administrator authentication; document encryption-key rotation and recovery; protect service-role credentials; prepare privacy documentation; test database restoration.                                               |
| **P2 — Monitoring and Application Hardening** | Within 90 days | R-04, R-08, R-10, R-11, R-14, R-15, R-16, R-17, R-18 | Review signup settings; verify invitation delivery before enabling the feature; implement audit logging; improve session protection; scan dependencies; protect repository access; apply rate limits; document service recovery.  |
| **P3 — Continuous Review**                    | Ongoing        | R-20 and all treated risks                           | Maintain secure rendering, conduct periodic testing, and reassess risks after application or database changes.                                                                                                                    |

## **6. Task 4 — Justification & Defense**

### **6.1 Why This Risk Assessment Plan Was Created**

This risk assessment was created to identify possible security weaknesses in the Employee Management System and determine which issues should receive attention first.

The main reasons are:

1. **To protect employee information.** The system stores employee names, email addresses, and phone numbers. These details must be protected from unauthorized access, disclosure, and modification.
2. **To identify security weaknesses.** Reviewing the application helps identify possible problems involving authentication, administrator permissions, database policies, encryption, and application availability.
3. **To prioritize security improvements.** The 5×5 risk matrix helps determine which problems require immediate attention and which can be handled through regular monitoring.
4. **To establish appropriate security controls.** Each identified risk is connected to a recommended solution, responsible person, and verification activity.
5. **To support privacy and accountability.** The assessment encourages proper handling of personal information and supports compliance with the Philippine Data Privacy Act of 2012 (RA 10173).

### **6.2 Why a Qualitative 5×5 Method Was Chosen**

The qualitative 5×5 method was selected because:

- The project does not have sufficient historical security incident data to calculate reliable financial loss estimates.
- The system is relatively small and does not require a complicated quantitative risk model.
- The matrix provides a clear and understandable way to compare different security risks.
- It considers both the possibility of an incident and the seriousness of its consequences.
- It helps the project team prioritize limited time and resources.

The method also makes the assessment easier to explain during an academic presentation or security review.

### **6.3 Rationale for Likelihood and Impact Assignments**

**Likelihood** represents how possible it is for a particular security incident to occur.

- A score of 1 is used when an incident is rare because effective controls reduce the possibility of occurrence.
- A score of 2 is used when an incident requires special access or specific conditions.
- A score of 3 is used when a known weakness exists but some security controls are present.
- A score of 4 is used when an incident is likely because the weakness is accessible or insufficiently controlled.
- A score of 5 is used when an incident is almost certain or no effective protection exists.

**Impact** represents the seriousness of the consequences if the incident occurs.

- A score of 1 represents negligible effects.
- A score of 2 represents minor operational or organizational effects.
- A score of 3 represents moderate disruption or limited exposure of information.
- A score of 4 represents major exposure of personal information, account compromise, or significant operational consequences.
- A score of 5 represents catastrophic consequences such as full database compromise or severe data loss.

### **6.4 Explanation of Selected Risk Ratings**

| Risk                                                | Score | Explanation                                                                                                                                                                                                                                            |
| --------------------------------------------------- | ----- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| R-01 — Unauthorized employee database access        | 15    | The README contains permissive example database policies. If similar policies remain active in production, unauthorized users may access employee information. The impact is catastrophic because the employee database contains personal information. |
| R-02 — Excessive information in the employee view   | 12    | The non-administrator page uses a database view. Its actual deployed definition must be checked to ensure that it does not expose restricted information.                                                                                              |
| R-03 — Unauthorized administrator role modification | 15    | Administrator status is used by the Edge Functions to determine access. If unauthorized users can change this value, they may gain privileged access.                                                                                                  |
| R-05 — Weak authentication settings                 | 12    | The supplied configuration uses a six-character minimum password length and does not enable MFA. These settings increase the risk of administrator account compromise.                                                                                 |
| R-06 — Encryption key compromise or loss            | 10    | The encryption key is not intended to be public, making compromise less likely. However, losing or exposing it may affect all encrypted phone records.                                                                                                 |
| R-07 — Direct database-write bypass                 | 12    | Employee validation and encryption are performed by the Edge Function. Direct database writes must be restricted so that users cannot bypass those controls.                                                                                           |
| R-12 — Privacy governance gaps                      | 12    | The repository does not contain a complete privacy governance package. Missing documentation may create accountability and compliance problems.                                                                                                        |
| R-19 — Untested database recovery                   | 10    | A database failure or accidental deletion could cause serious data loss if a successful restoration procedure has not been established and tested.                                                                                                     |
| R-20 — Cross-site scripting                         | 4     | React's normal rendering behavior helps prevent common script injection. The risk remains possible if unsafe rendering methods or vulnerable dependencies are introduced.                                                                              |

### **6.5 Defense of the Chosen Security Controls**

| Risk(s)                | Recommended Control                                | Reason for Choosing the Control                                                                                                                      | Verification Evidence                                                                     |
| ---------------------- | -------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------- |
| R-01, R-02, R-03, R-07 | **Database RLS and least-privilege access**        | Database permissions must enforce access restrictions even when a user bypasses the frontend.                                                        | Supabase policy review, grants review, and negative access tests.                         |
| R-04, R-05, R-09       | **Authentication and profile verification**        | Only approved users with valid application profiles should access protected pages. Stronger authentication reduces the chance of account compromise. | Authentication configuration, profile verification tests, and administrator MFA records.  |
| R-06, R-13             | **Encryption-key and secret management**           | Sensitive credentials and encryption keys must remain protected and recoverable.                                                                     | Secret configuration review, rotation procedure, and key recovery test.                   |
| R-08                   | **Reliable invitation workflow**                   | The invitation feature should only be enabled when email delivery and account setup work correctly.                                                  | Successful invitation test using the intended production redirect URL.                    |
| R-10, R-11             | **Audit logging and administrator accountability** | Administrative activities should be traceable to support investigations and discourage misuse.                                                       | Audit log samples and monitoring test results.                                            |
| R-12                   | **Privacy governance documentation**               | The system handles employee personal information and requires documented privacy responsibilities and procedures.                                    | Privacy notice, data inventory, retention procedure, and incident response documentation. |
| R-14                   | **Session protection**                             | Session controls reduce the possibility of unauthorized use of an unattended or compromised account.                                                 | Session expiration, logout, and token revocation tests.                                   |
| R-15, R-16             | **Dependency and repository security**             | The application depends on third-party packages and a source repository that must be protected against malicious changes.                            | Dependency scan results, repository access settings, and reviewed changes.                |
| R-17, R-18             | **Rate limiting and availability monitoring**      | These controls help reduce excessive requests and improve awareness of service disruptions.                                                          | Rate-limit test, function monitoring, and provider status review.                         |
| R-19                   | **Backup and restoration procedures**              | Backups are useful only when the organization can successfully restore them.                                                                         | Timestamped restoration test and documented recovery procedure.                           |
| R-20                   | **Secure frontend rendering**                      | React's default escaping should be maintained, and unsafe rendering methods should be avoided.                                                       | Code review and input-rendering tests.                                                    |

### **6.6 Why Phone Encryption Does Not Remove All Phone-Related Risks**

The EMS uses AES-256-GCM encryption to protect phone numbers when employee records are processed through the `employee-secure` Edge Function.

The implementation uses:

- A 32-byte encryption key.
- A randomly generated 12-byte initialization vector.
- AES-GCM authenticated encryption.
- A `v1:` prefix to identify the encrypted value format.
- Server-side decryption when an administrator retrieves employee information.

This is an important security control, but encryption alone does not protect the entire application.

The following risks remain:

1. Direct database writes must be restricted to prevent bypassing the encryption process.
2. The encryption key must remain secret and must have a recovery and rotation procedure.
3. Decrypted phone numbers are returned to the administrator's browser when the administrator retrieves employee records.
4. Access to decrypted information should be limited to authorized administrators.

Therefore, phone encryption must work together with database access control, administrator verification, and proper key management.

### **6.7 Limitations of the Assessment**

- The assessment is based on source-code and configuration review, not an independent penetration test.
- The actual deployed Supabase RLS policies and grants are not fully represented in the project ZIP.
- The SQL definition of `ems-employees-public` is not included in the repository.
- The user invitation workflow has not been confirmed as operational because of the encountered email rate-limit restriction.
- Backup schedules and restoration capabilities require separate verification.
- The risk scores may change after the live database configuration and deployed application are tested.

## **7. Risk Treatment & Residual Risk Roadmap**

### **7.1 Risk Treatment Strategies**

The following strategies are used to address identified risks:

| Strategy     | Description                                                           | Application in EMS                                                                                     |
| ------------ | --------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------ |
| **Mitigate** | Reduce the likelihood or impact of a risk through security controls.  | Improve RLS, strengthen authentication, protect encryption keys, and implement audit logging.          |
| **Avoid**    | Remove the activity or condition that creates the risk.               | Disable unnecessary signup or avoid enabling an invitation workflow that has not been properly tested. |
| **Transfer** | Share certain risks with a qualified third party.                     | Use provider-supported service protections and appropriate contractual arrangements.                   |
| **Accept**   | Acknowledge a remaining risk and monitor it with documented approval. | Accept only low residual risks after the appropriate controls have been implemented.                   |

### **7.2 Remediation Packages**

| Package                                       | Related Risks          | Treatment           | Recommended Controls                                                                                                                                          | Responsible Role                        | Target                                             | Verification Evidence                                                  |
| --------------------------------------------- | ---------------------- | ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------- | -------------------------------------------------- | ---------------------------------------------------------------------- |
| **P-1 Database Access Control**               | R-01, R-02, R-03, R-07 | Mitigate            | Review all RLS policies and grants; restrict direct table access; protect administrator role changes; verify the employee view's exposed columns.             | Lead Developer / Supabase Administrator | Immediate verification; remediation within 30 days | Policy and grant review, view definition, and access tests.            |
| **P-2 Authentication and Account Security**   | R-04, R-05, R-09, R-14 | Mitigate            | Review public signup settings; require valid application profiles; strengthen password requirements; enable MFA for administrators; improve session handling. | Lead Developer / Supabase Administrator | Within 30 days                                     | Authentication settings, administrator MFA records, and session tests. |
| **P-3 Encryption and Secret Management**      | R-06, R-13             | Mitigate            | Protect encryption and service-role keys; document rotation and recovery; prevent secrets from entering frontend code or the public repository.               | Supabase Administrator / Lead Developer | Within 30 days                                     | Secret configuration review, rotation procedure, and recovery test.    |
| **P-4 User Invitation Reliability**           | R-08                   | Mitigate / Avoid    | Keep invitation delivery unavailable until the email rate limit and production redirect configuration are resolved and tested.                                | Lead Developer / Supabase Administrator | Before re-enabling invitations                     | Successful invitation and account setup test.                          |
| **P-5 Audit and Privacy Governance**          | R-10, R-11, R-12       | Mitigate            | Implement structured audit logs; document administrator responsibilities; prepare privacy notice, retention procedures, and incident response procedures.     | Project Owner / Privacy Lead            | Within 30 days                                     | Audit records, privacy documentation, and incident response procedure. |
| **P-6 Application and Supply-Chain Security** | R-15, R-16, R-20       | Mitigate            | Review dependencies; perform vulnerability scanning; protect repository access; review code changes; maintain secure frontend rendering.                      | Lead Developer                          | Within 90 days                                     | Dependency scan, repository settings, and code review records.         |
| **P-7 Availability and Recovery**             | R-17, R-18, R-19       | Mitigate / Transfer | Apply reasonable request limits; monitor provider availability; document backup schedules and perform restoration tests.                                      | Supabase Administrator / IT Owner       | Within 30–90 days                                  | Rate-limit test, monitoring records, and restoration test report.      |

### **7.3 Expected Residual Risk After Treatment**

The following table presents the **target residual risk** after the recommended controls have been properly implemented and verified. These are planned estimates, not confirmed results.

| Risk ID | Residual Likelihood | Residual Impact | Residual Score | Residual Rating |
| ------- | ------------------- | --------------- | -------------- | --------------- |
| R-01    | 1                   | 5               | 5              | Medium          |
| R-02    | 1                   | 4               | 4              | Low             |
| R-03    | 1                   | 5               | 5              | Medium          |
| R-04    | 1                   | 3               | 3              | Low             |
| R-05    | 2                   | 4               | 8              | Medium          |
| R-06    | 1                   | 5               | 5              | Medium          |
| R-07    | 1                   | 4               | 4              | Low             |
| R-08    | 2                   | 2               | 4              | Low             |
| R-09    | 1                   | 3               | 3              | Low             |
| R-10    | 2                   | 4               | 8              | Medium          |
| R-11    | 2                   | 3               | 6              | Medium          |
| R-12    | 2                   | 4               | 8              | Medium          |
| R-13    | 1                   | 5               | 5              | Medium          |
| R-14    | 1                   | 4               | 4              | Low             |
| R-15    | 1                   | 4               | 4              | Low             |
| R-16    | 1                   | 4               | 4              | Low             |
| R-17    | 2                   | 2               | 4              | Low             |
| R-18    | 2                   | 3               | 6              | Medium          |
| R-19    | 1                   | 5               | 5              | Medium          |
| R-20    | 1                   | 4               | 4              | Low             |

**Target residual risk profile:**

| Rating    | Count  |
| --------- | ------ |
| Critical  | 0      |
| High      | 0      |
| Medium    | 9      |
| Low       | 11     |
| **Total** | **20** |

The remaining Medium risks require continued monitoring and documented approval. Their impact may remain significant even after their likelihood has been reduced.

### **7.4 30 / 60 / 90-Day Roadmap**

| Period                     | Activities                                                                                                                                                                                                             |
| -------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Immediate / 0–72 hours** | Review deployed RLS policies and grants; confirm that anonymous users cannot access restricted employee records; verify that regular users cannot modify administrator roles.                                          |
| **Days 4–30**              | Improve administrator authentication; review signup settings; protect encryption and service-role keys; document privacy procedures; establish structured audit logging; perform an initial database restoration test. |
| **Days 31–60**             | Review the employee view definition; strengthen session handling; test direct database access restrictions; improve monitoring and administrator accountability.                                                       |
| **Days 61–90**             | Perform dependency scanning; review repository security; test rate limits; document recovery procedures; retest remaining risks and update the register.                                                               |
| **Ongoing**                | Conduct quarterly risk reviews, review database policies after changes, monitor application errors and security events, and reassess the system after new features are introduced.                                     |

## **8. Governance, Monitoring & Review**

### **8.1 Roles and Responsibilities**

| Role                   | Responsibility                                                                                         |
| ---------------------- | ------------------------------------------------------------------------------------------------------ |
| Project Owner          | Approves security priorities, remediation schedules, and risk acceptance decisions.                    |
| Lead Developer         | Implements application security improvements, reviews source code, and performs technical testing.     |
| Supabase Administrator | Manages database policies, permissions, Edge Function secrets, and database recovery settings.         |
| Privacy Lead / DPO     | Oversees privacy documentation, personal information handling, and incident response responsibilities. |
| System Administrator   | Monitors system availability, hosting configuration, and operational issues.                           |
| Internal Reviewer      | Reviews security evidence and confirms whether recommended controls are implemented effectively.       |

### **8.2 Monitoring and Key Risk Indicators**

The following indicators should be monitored regularly:

- Number of unresolved High and Critical risks.
- Results of database access and RLS testing.
- Number of administrator accounts with MFA enabled.
- Failed login attempts and suspicious authentication activity.
- Employee record creation, modification, and deletion activities.
- Errors reported by Supabase Edge Functions.
- Encryption-key and service-role secret management status.
- Dependency vulnerability findings.
- Database backup and restoration test results.
- Application availability and provider incidents.
- Privacy-related complaints and security incidents.

### **8.3 Change Management Rule**

Any major change to the Employee Management System must trigger a review of the risk assessment.

Examples include:

- Adding new employee fields.
- Changing the employee or user database structure.
- Modifying RLS policies or database grants.
- Changing administrator permissions.
- Updating authentication settings.
- Adding a new Edge Function.
- Changing encryption or key-management methods.
- Adding new external integrations.
- Changing the hosting or deployment environment.

The review must include:

1. Updating the asset inventory.
2. Reviewing the sensitivity of new or modified information.
3. Identifying new threats and vulnerabilities.
4. Recalculating affected risk scores.
5. Updating treatment plans.
6. Collecting evidence that the new controls work.

## **9. Appendices**

### **Appendix A — Current Control Inventory and Implementation Evidence**

| Control ID | Control                            | Evidence in Project                                      | Status                                                                   | Related Risks          |
| ---------- | ---------------------------------- | -------------------------------------------------------- | ------------------------------------------------------------------------ | ---------------------- |
| C-01       | Email/password authentication      | Supabase authentication integration and login components | Implemented; settings require improvement                                | R-04, R-05             |
| C-02       | Protected application routes       | Protected layout and route components                    | Implemented; profile verification should be reviewed                     | R-09                   |
| C-03       | Administrator route restrictions   | `AdminRoute.tsx` and navigation components               | Implemented at UI level                                                  | R-03, R-10             |
| C-04       | Employee CRUD authorization        | `supabase/functions/employee-secure/index.ts`            | Implemented with JWT and administrator verification                      | R-01, R-03, R-07       |
| C-05       | Phone encryption                   | AES-256-GCM implementation in `employee-secure`          | Implemented on the Edge Function path                                    | R-06, R-07             |
| C-06       | Employee server-side validation    | Employee validation inside `employee-secure`             | Implemented for function-based operations                                | R-07                   |
| C-07       | Non-administrator employee listing | `src/hooks/useEmployees.ts` uses `ems-employees-public`  | Implemented; deployed view permissions require verification              | R-02                   |
| C-08       | User profile listing               | `src/hooks/useUsers.ts` retrieves data from `ems-users`  | Implemented; depends on database permissions                             | R-03                   |
| C-09       | User invitation workflow           | `supabase/functions/user-secure/index.ts`                | Source exists; invitation delivery not confirmed                         | R-08                   |
| C-10       | Service-role key separation        | Edge Function server-side configuration                  | Implemented in inspected source; rotation and scanning need verification | R-13                   |
| C-11       | Supabase RLS                       | README SQL examples and deployed Supabase configuration  | Live policies and grants require verification                            | R-01, R-02, R-03, R-07 |
| C-12       | Audit logging                      | Edge Function error logging                              | Partial; structured audit trail not evidenced                            | R-10, R-11             |
| C-13       | Dependency management              | npm package files and lockfile                           | Present; regular security scanning should be established                 | R-15                   |
| C-14       | Repository security                | GitHub source repository                                 | Requires access and branch-protection review                             | R-16                   |
| C-15       | Database backup and recovery       | Supabase platform and database configuration             | Backup and restoration evidence required                                 | R-19                   |
| C-16       | Secure frontend rendering          | React components                                         | React's default escaping is used; continued review required              | R-20                   |

### **Appendix B — Business Impact Analysis and Business Continuity**

The following recovery objectives are proposed targets. They must be reviewed and approved by the project owner and system administrator before being treated as official operational commitments.

| Business Function / Asset | Proposed MTD | Proposed RTO | Proposed RPO   | Recovery Strategy                                                             |
| ------------------------- | ------------ | ------------ | -------------- | ----------------------------------------------------------------------------- |
| Authentication and Login  | 8 hours      | 4 hours      | 1 hour         | Monitor Supabase availability and maintain administrator recovery procedures. |
| Employee Records and CRUD | 24 hours     | 8 hours      | 1 hour         | Maintain database backups and test restoration procedures.                    |
| User Administration       | 48 hours     | 24 hours     | 24 hours       | Maintain secure administrator access and documented recovery steps.           |
| Frontend Application      | 4 hours      | 1 hour       | Not applicable | Restore the frontend from the source repository and redeploy.                 |
| Audit Records             | 24 hours     | 8 hours      | 1 hour         | Maintain protected copies of important audit records.                         |

**Definitions:**

- **MTD (Maximum Tolerable Downtime):** The longest acceptable period that a business function can remain unavailable.
- **RTO (Recovery Time Objective):** The target time for restoring a system or service.
- **RPO (Recovery Point Objective):** The maximum acceptable amount of data loss measured in time.

**Backup and recovery recommendations:**

1. Maintain regular database backups.
2. Keep a separate protected backup copy when supported by the available service plan.
3. Restrict access to backup files.
4. Document the restoration procedure.
5. Perform periodic restoration tests.
6. Record the date, duration, result, and responsible person for each test.

A backup should not be considered reliable until its restoration has been tested successfully.

### **Appendix C — Audit Evidence and Compliance Mapping**

| Requirement / Control Objective                   | EMS Control                                | Related Risks          | Evidence to Collect                                |
| ------------------------------------------------- | ------------------------------------------ | ---------------------- | -------------------------------------------------- |
| Protection of personal information under RA 10173 | Access control and data protection         | R-01, R-02, R-03, R-12 | RLS review, access tests, privacy documentation    |
| Secure authentication                             | Password policy, MFA, session protection   | R-04, R-05, R-09, R-14 | Authentication configuration and testing records   |
| Protection of sensitive information               | AES-256-GCM phone encryption               | R-06, R-07             | Encryption code review and encrypted data samples  |
| Protection of privileged credentials              | Service-role and encryption-key management | R-06, R-13             | Secret configuration and key-management procedures |
| Accountability and monitoring                     | Structured audit logging                   | R-10, R-11             | Audit log samples and monitoring results           |
| Secure application development                    | Dependency and repository security         | R-15, R-16, R-20       | Dependency scan results and code review records    |
| System availability                               | Provider monitoring and recovery planning  | R-17, R-18, R-19       | Availability reports and restoration test records  |

### **Appendix D — Assumptions, Limitations, and Verification Items**

| ID   | Assumption / Limitation                                                             | Verification Action                                                                                                            |
| ---- | ----------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| A-01 | The actual production RLS policies may differ from the README examples.             | Inspect deployed policies and grants in Supabase.                                                                              |
| A-02 | The employee public view exposes only approved employee fields.                     | Inspect the deployed view definition and test its returned columns.                                                            |
| A-03 | Administrator role changes are restricted to authorized operations.                 | Test whether regular users can modify `is_admin` through direct API requests.                                                  |
| A-04 | Phone encryption is correctly applied through the employee Edge Function.           | Review create and update operations and inspect stored encrypted values.                                                       |
| A-05 | The encryption key is stored only in a protected server-side environment.           | Review Edge Function secret configuration and repository contents.                                                             |
| A-06 | The service-role key is not exposed to the frontend or public repository.           | Review environment variables and search the repository for accidental secret exposure.                                         |
| A-07 | User invitation delivery is not confirmed as operational.                           | Resolve the email rate-limit issue and test invitation delivery using the production redirect URL before enabling the feature. |
| A-08 | The system does not have a complete structured audit trail in the inspected source. | Review available logs and implement audit records for important administrative actions.                                        |
| A-09 | Backup and recovery capabilities are not confirmed by project source code.          | Inspect the Supabase backup configuration and conduct a restoration test.                                                      |
| A-10 | No independent penetration test is included in the available evidence.              | Perform authorized security testing of authentication, database access, and application permissions.                           |
| A-11 | Risk scores are qualitative estimates.                                              | Review scores after security testing and production configuration verification.                                                |

### **Appendix E — Glossary**

- **AES-256-GCM:** An authenticated encryption method that provides confidentiality and integrity protection.
- **API:** Application Programming Interface used by software components to communicate.
- **CIA Triad:** Confidentiality, Integrity, and Availability.
- **CRUD:** Create, Read, Update, and Delete operations.
- **DPO:** Data Protection Officer.
- **Edge Function:** Server-side function that executes outside the user's browser.
- **JWT:** JSON Web Token used to represent authenticated sessions.
- **MFA:** Multi-Factor Authentication.
- **PII:** Personally Identifiable Information.
- **RA 10173:** Republic Act No. 10173, also known as the Data Privacy Act of 2012.
- **RLS:** Row Level Security, a PostgreSQL feature that controls which rows users may access.
- **RPO:** Recovery Point Objective.
- **RTO:** Recovery Time Objective.
- **SPA:** Single-Page Application.
- **SPI:** Sensitive Personal Information.
- **XSS:** Cross-Site Scripting, a security vulnerability involving the execution of malicious scripts in a user's browser.

## **10. References**

1. Congress of the Philippines. (2012). *Republic Act No. 10173: Data Privacy Act of 2012*. Official Gazette of the Republic of the Philippines.
2. National Institute of Standards and Technology. (2010). *Contingency Planning Guide for Federal Information Systems* (NIST SP 800-34 Rev. 1).
3. CS 313 Course Module. *Risk Management and Compliance: Risk Assessment, Security Audits, and Business Continuity Planning*.
4. ISO. (2018). *ISO 31000: Risk Management — Guidelines*.
5. ISO/IEC. (2022). *ISO/IEC 27001: Information Security Management Systems — Requirements*.
6. OWASP Foundation. (2021). *OWASP Top 10: The Ten Most Critical Web Application Security Risks*.
7. Supabase Documentation. *Authentication, Row Level Security, Database, and Edge Functions*.
8. Employee Management System Project Repository. `README.md`, `supabase/config.jsonc`, `supabase/functions/employee-secure/index.ts`, `supabase/functions/user-secure/index.ts`, and the `src/` application source code.
