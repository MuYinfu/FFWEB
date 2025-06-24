interface Role {
  id: number;
  name: string;
  description: string;
  permissions?: string[];
}

interface Inheritance {
  childId: number;
  parentId: number;
}

/**
 * 检查用户是否拥有特定权限
 * @param userRoles 用户拥有的角色 ID 列表
 * @param allRoles 所有角色的数据
 * @param allInheritances 所有继承关系数据
 * @param requiredPermission 需要检查的权限字符串
 * @returns 用户是否拥有该权限
 */
export function hasPermission(
  userRoles: number[],
  allRoles: Role[],
  allInheritances: Inheritance[],
  requiredPermission: string
): boolean {
  // 1. 获取用户所有角色（包括继承的角色，虽然当前设计是以角色为中心计算权限，但这里预留用户多角色的处理）
  // For now, let's assume userRoles is a list of direct roles.
  // The permission calculation will be role-based, and we'll check if any of the user's roles grant the permission.

  // Helper function to get all permissions for a single role, considering inheritance
  const getRolePermissions = (roleId: number, roles: Role[], inheritances: Inheritance[]): string[] => {
    const role = roles.find(r => r.id === roleId);
    if (!role) {
      return [];
    }

    let permissions = [...(role.permissions || [])];
    const childInheritances = inheritances.filter(inh => inh.childId === roleId);

    // Recursively get permissions from parent roles
    childInheritances.forEach(inh => {
      const parentPermissions = getRolePermissions(inh.parentId, roles, inheritances);
      permissions = [...permissions, ...parentPermissions];
    });

    // Return unique permissions
    return Array.from(new Set(permissions));
  };

  // 2. 检查用户的每个角色是否拥有所需权限
  for (const roleId of userRoles) {
    const rolePermissions = getRolePermissions(roleId, allRoles, allInheritances);
    if (rolePermissions.includes(requiredPermission)) {
      return true;
    }
  }

  // If none of the user's roles grant the permission
  return false;
}

// Example Usage (can be removed later)
/*
const sampleRoles: Role[] = [
  { id: 1, name: 'Admin', description: 'Admin Role', permissions: ['user:manage', 'role:manage'] },
  { id: 2, name: 'Editor', description: 'Editor Role', permissions: ['content:edit'] },
  { id: 3, name: 'Viewer', description: 'Viewer Role', permissions: ['content:view'] },
];

const sampleInheritances: Inheritance[] = [
  { childId: 2, parentId: 1 }, // Editor inherits from Admin
  { childId: 3, parentId: 2 }, // Viewer inherits from Editor
];

const user1Roles = [3]; // User 1 is a Viewer
const user2Roles = [2]; // User 2 is an Editor
const user3Roles = [1]; // User 3 is an Admin

console.log(`User 1 has 'content:view': ${hasPermission(user1Roles, sampleRoles, sampleInheritances, 'content:view')}`); // Should be true
console.log(`User 1 has 'content:edit': ${hasPermission(user1Roles, sampleRoles, sampleInheritances, 'content:edit')}`); // Should be true (inherited from Editor)
console.log(`User 1 has 'user:manage': ${hasPermission(user1Roles, sampleRoles, sampleInheritances, 'user:manage')}`); // Should be true (inherited from Admin via Editor)

console.log(`User 2 has 'content:edit': ${hasPermission(user2Roles, sampleRoles, sampleInheritances, 'content:edit')}`); // Should be true
console.log(`User 2 has 'user:manage': ${hasPermission(user2Roles, sampleRoles, sampleInheritances, 'user:manage')}`); // Should be true (inherited from Admin)

console.log(`User 3 has 'user:manage': ${hasPermission(user3Roles, sampleRoles, sampleInheritances, 'user:manage')}`); // Should be true
console.log(`User 3 has 'content:view': ${hasPermission(user3Roles, sampleRoles, sampleInheritances, 'content:view')}`); // Should be false (Admin doesn't inherit from lower roles in this sample)
*/ 
