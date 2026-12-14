export type Role = {
  /** Giá trị ghi vào `user.role` */
  id: string;
  name: string;
  description: string;
  permissions: string[];
};

/** Một dòng trên trang "Vai trò và quyền hạn". */
export type RoleRow = Role & {
  /** Số tài khoản đang mang vai trò này */
  memberCount: number;
};

/** Những gì form vai trò gửi lên. */
export type RoleInput = {
  name: string;
  description: string;
  permissions: string[];
};

export const MAX_ROLE_NAME = 60;
export const MAX_ROLE_DESCRIPTION = 300;
