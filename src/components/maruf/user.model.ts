export interface User{
  firstName: string;
  lastName: string;
  username: string;
  role:string,
  gender:string,
  objectStateDefinition:string,
  organizationUnit:string,
  preference:string,
  password:string;
  confirmPassword:string;
 
}
export interface Log{
    code: string;
    password:string;
    // verifyToken:string|null;

   
  }