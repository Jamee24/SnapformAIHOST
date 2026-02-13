export interface User {
  id?: string | number;       
  name: string;
  email: string;
  password?: string;          
  role?: string;              // e.g., 'admin', 'user'
  token?: string;             
  createdAt?: Date | string;  
  updatedAt?: Date | string;  
}
