/**
 * auth.entity.ts
 * Domain entities for the authentication feature.
 *
 * These represent the app's own concept of a User and their contracts —
 * decoupled from the raw API response shape (LoginData DTO).
 *
 * If the server renames a field or restructures the response, only the
 * mapper in data/mappers/auth.mapper.ts needs to change — screens and
 * hooks continue working with these stable types.
 */

/** A contract summary returned after login. */
export interface UserContract {
  contractNumber: string;
  status:         string;
  startDate:      string;
  dueDate:        string;
  balanceAmount:  number;
  dueAmount:      number;
  overdueDays:    number;
  term:           number;
  balanceTerm:    number;
}

/** The authenticated user's profile and portfolio overview. */
export interface User {
  userName:          string;
  businessPartnerId: string;
  companyId:         number;
  languageCode:      string;
  languageName:      string | null;
  changePassword:    boolean;
  profilePictureUrl: string;
  fireBaseSenderId:  string;
  balanceAmount:     number;
  currentDue:        number;
  paidAmount:        number;
  totalOutstanding:  number;
  contracts:         UserContract[];
}
