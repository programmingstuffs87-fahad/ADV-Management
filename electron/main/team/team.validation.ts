export const TeamValidation = {
  validateUserCreate(data: any) {
    const errors: string[] = [];
    if (!data.name) errors.push('Name is required');
    if (!data.username) errors.push('Username/Email is required');
    if (!data.password) errors.push('Password is required');
    if (!data.roleId) errors.push('Role is required');

    if (errors.length > 0) throw new Error(errors.join(', '));

    return {
      name: data.name,
      username: data.username,
      password: data.password,
      roleId: data.roleId,
      email: data.email || data.username,
      phone: data.phone || null,
      specialization: data.specialization || null,
      status: ['active', 'inactive', 'away', 'suspended'].includes(data.status) ? data.status : 'active'
    };
  },

  validateUserUpdate(data: any) {
    return {
      name: data.name,
      username: data.username,
      roleId: data.roleId,
      email: data.email,
      phone: data.phone,
      specialization: data.specialization,
      status: ['active', 'inactive', 'away', 'suspended'].includes(data.status) ? data.status : undefined
    };
  }
};
