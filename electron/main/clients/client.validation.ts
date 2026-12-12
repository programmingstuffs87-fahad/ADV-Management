export const clientValidation = {
  validateCreate(data: any) {
    const errors: string[] = [];
    
    if (!data.name || typeof data.name !== 'string' || data.name.trim() === '') {
      errors.push('Client name is required');
    }
    
    if (!data.type || !['individual', 'corporate'].includes(data.type)) {
      errors.push('Valid client type is required');
    }
    
    if (data.email && !/^\S+@\S+\.\S+$/.test(data.email)) {
      errors.push('Invalid email format');
    }
    
    if (errors.length > 0) {
      throw new Error(errors.join(', '));
    }
    
    return {
      name: data.name.trim(),
      type: data.type,
      status: ['active', 'inactive', 'archived'].includes(data.status) ? data.status : 'active',
      
      fatherOrHusbandName: data.fatherOrHusbandName?.trim() || null,
      gender: ['male', 'female', 'other'].includes(data.gender) ? data.gender : null,
      dateOfBirth: data.dateOfBirth?.trim() || null,
      cnic: data.cnic?.trim() || null,
      passportNumber: data.passportNumber?.trim() || null,
      occupation: data.occupation?.trim() || null,
      nationality: data.nationality?.trim() || null,
      
      phone: data.phone?.trim() || null,
      secondaryPhone: data.secondaryPhone?.trim() || null,
      whatsapp: data.whatsapp?.trim() || null,
      email: data.email?.trim() || null,
      alternateContact: data.alternateContact?.trim() || null,
      preferredCommunication: ['phone', 'email', 'whatsapp', 'sms'].includes(data.preferredCommunication) ? data.preferredCommunication : null,
      
      address: data.address?.trim() || null,
      permanentAddress: data.permanentAddress?.trim() || null,
      city: data.city?.trim() || null,
      district: data.district?.trim() || null,
      province: data.province?.trim() || null,
      country: data.country?.trim() || null,
      
      source: data.source?.trim() || null,
      assignedLawyerId: data.assignedLawyerId || null,
      notes: data.notes?.trim() || null,
      internalRemarks: data.internalRemarks?.trim() || null,
    };
  },

  validateUpdate(data: any) {
    const errors: string[] = [];
    const validData: any = {};
    
    if (data.name !== undefined) {
      if (typeof data.name !== 'string' || data.name.trim() === '') errors.push('Client name cannot be empty');
      else validData.name = data.name.trim();
    }
    
    if (data.type !== undefined) {
      if (!['individual', 'corporate'].includes(data.type)) errors.push('Valid client type is required');
      else validData.type = data.type;
    }
    
    if (data.email !== undefined) {
      if (data.email && !/^\S+@\S+\.\S+$/.test(data.email)) errors.push('Invalid email format');
      else validData.email = data.email?.trim() || null;
    }

    if (data.status !== undefined) validData.status = ['active', 'inactive', 'archived'].includes(data.status) ? data.status : 'active';
    
    if (data.fatherOrHusbandName !== undefined) validData.fatherOrHusbandName = data.fatherOrHusbandName?.trim() || null;
    if (data.gender !== undefined) validData.gender = ['male', 'female', 'other'].includes(data.gender) ? data.gender : null;
    if (data.dateOfBirth !== undefined) validData.dateOfBirth = data.dateOfBirth?.trim() || null;
    if (data.cnic !== undefined) validData.cnic = data.cnic?.trim() || null;
    if (data.passportNumber !== undefined) validData.passportNumber = data.passportNumber?.trim() || null;
    if (data.occupation !== undefined) validData.occupation = data.occupation?.trim() || null;
    if (data.nationality !== undefined) validData.nationality = data.nationality?.trim() || null;
    
    if (data.phone !== undefined) validData.phone = data.phone?.trim() || null;
    if (data.secondaryPhone !== undefined) validData.secondaryPhone = data.secondaryPhone?.trim() || null;
    if (data.whatsapp !== undefined) validData.whatsapp = data.whatsapp?.trim() || null;
    if (data.alternateContact !== undefined) validData.alternateContact = data.alternateContact?.trim() || null;
    if (data.preferredCommunication !== undefined) validData.preferredCommunication = ['phone', 'email', 'whatsapp', 'sms'].includes(data.preferredCommunication) ? data.preferredCommunication : null;
    
    if (data.address !== undefined) validData.address = data.address?.trim() || null;
    if (data.permanentAddress !== undefined) validData.permanentAddress = data.permanentAddress?.trim() || null;
    if (data.city !== undefined) validData.city = data.city?.trim() || null;
    if (data.district !== undefined) validData.district = data.district?.trim() || null;
    if (data.province !== undefined) validData.province = data.province?.trim() || null;
    if (data.country !== undefined) validData.country = data.country?.trim() || null;
    
    if (data.source !== undefined) validData.source = data.source?.trim() || null;
    if (data.assignedLawyerId !== undefined) validData.assignedLawyerId = data.assignedLawyerId || null;
    if (data.notes !== undefined) validData.notes = data.notes?.trim() || null;
    if (data.internalRemarks !== undefined) validData.internalRemarks = data.internalRemarks?.trim() || null;
    if (data.photoPath !== undefined) validData.photoPath = data.photoPath || null;

    if (errors.length > 0) {
      throw new Error(errors.join(', '));
    }
    
    return validData;
  }
};
