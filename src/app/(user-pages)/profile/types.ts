export type AddressItem = {
  id: number;
  city: string;
  state: string;
  postal_code: string;
  country: string;
  address_line_1: string;
  address_line_2?: string;
  user_id?: number;
  created_at?: string;
  updated_at?: string;
  title: string;
  address: string;
};

export type AddressFormState = {
  city: string;
  state: string;
  postal_code: string;
  country: string;
  address_line_1: string;
  address_line_2: string;
};

export type ProfileState = {
  name: string;
  email: string;
  phone: string;
  dob: string;
  gender: string;
};