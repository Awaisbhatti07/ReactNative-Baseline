export interface User {
  id: number;
  username: string;
  email: string;
  firstName: string;
  lastName: string;
  gender: string;
  image: string;
  phone?: string;
  birthDate?: string;
  age?: number;
  address?: UserAddress;
  company?: UserCompany;
}

export interface UserAddress {
  address: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
}

export interface UserCompany {
  name: string;
  department: string;
  title: string;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

export interface LoginResponse extends User {
  accessToken: string;
  refreshToken: string;
}
