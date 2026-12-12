export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: {
    code?: string;
    message: string;
    details?: any;
  } | string;
}

export interface UserSession {
  userId: string;
  roleId: string;
  roleName: string;
  permissions: string[];
  isLocked: boolean;
  loginTime: string;
}
