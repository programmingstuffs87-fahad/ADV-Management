export const caseValidation = {
  validateCreate(data: any) {
    const errors: string[] = [];
    
    if (!data.title || typeof data.title !== 'string' || data.title.trim() === '') {
      errors.push('Case title is required');
    }
    
    if (!data.clientId || typeof data.clientId !== 'string') {
      errors.push('Valid client ID is required');
    }

    const validCaseTypes = ['criminal', 'civil', 'family', 'corporate', 'constitutional', 'property', 'tax'];
    if (!data.caseType || !validCaseTypes.includes(data.caseType)) {
      errors.push(`Valid case type is required (${validCaseTypes.join(', ')})`);
    }

    if (errors.length > 0) {
      throw new Error(errors.join(', '));
    }
    
    const validStatuses = ['draft', 'active', 'pending', 'adjourned', 'reserved', 'decided', 'won', 'closed', 'archived'];

    return {
      title: data.title.trim(),
      clientId: data.clientId,
      caseType: data.caseType,
      caseCategory: data.caseCategory?.trim() || null,
      caseSubCategory: data.caseSubCategory?.trim() || null,
      priority: ['high', 'medium', 'low'].includes(data.priority) ? data.priority : 'medium',
      
      court: data.court?.trim() || null,
      courtType: data.courtType?.trim() || null,
      courtLocation: data.courtLocation?.trim() || null,
      courtRoom: data.courtRoom?.trim() || null,
      bench: data.bench?.trim() || null,
      jurisdiction: data.jurisdiction?.trim() || null,
      judge: data.judge?.trim() || null,
      
      opposingParty: data.opposingParty?.trim() || null,
      opposingLawyer: data.opposingLawyer?.trim() || null,
      opposingCounselPhone: data.opposingCounselPhone?.trim() || null,
      opposingCounselEmail: data.opposingCounselEmail?.trim() || null,
      
      filingDate: data.filingDate || null,
      registrationDate: data.registrationDate || null,
      disposalDate: data.disposalDate || null,
      
      status: validStatuses.includes(data.status) ? data.status : 'active',
      statusReason: data.statusReason?.trim() || null,
      
      description: data.description?.trim() || null,
      summary: data.summary?.trim() || null,
      legalIssues: data.legalIssues?.trim() || null,
      reliefSought: data.reliefSought?.trim() || null,
      outcome: data.outcome?.trim() || null,
      outcomeDate: data.outcomeDate || null,
      
      leadAdvocateId: data.leadAdvocateId || null,
      responsibleStaffId: data.responsibleStaffId || null,
      sourceOfCase: data.sourceOfCase?.trim() || null,
      referredBy: data.referredBy?.trim() || null,
      tags: data.tags?.trim() || null,
      
      notes: data.notes?.trim() || null,
    };
  },

  validateUpdate(data: any) {
    const validData: any = {};
    const validStatuses = ['draft', 'active', 'pending', 'adjourned', 'reserved', 'decided', 'won', 'closed', 'archived'];
    const validCaseTypes = ['criminal', 'civil', 'family', 'corporate', 'constitutional', 'property', 'tax'];
    
    if (data.title !== undefined) validData.title = data.title?.trim() || '';
    if (data.clientId !== undefined) validData.clientId = data.clientId;
    if (data.caseType !== undefined && validCaseTypes.includes(data.caseType)) validData.caseType = data.caseType;
    if (data.caseCategory !== undefined) validData.caseCategory = data.caseCategory?.trim() || null;
    if (data.caseSubCategory !== undefined) validData.caseSubCategory = data.caseSubCategory?.trim() || null;
    if (data.priority !== undefined) validData.priority = ['high', 'medium', 'low'].includes(data.priority) ? data.priority : 'medium';

    if (data.court !== undefined) validData.court = data.court?.trim() || null;
    if (data.courtType !== undefined) validData.courtType = data.courtType?.trim() || null;
    if (data.courtLocation !== undefined) validData.courtLocation = data.courtLocation?.trim() || null;
    if (data.courtRoom !== undefined) validData.courtRoom = data.courtRoom?.trim() || null;
    if (data.bench !== undefined) validData.bench = data.bench?.trim() || null;
    if (data.jurisdiction !== undefined) validData.jurisdiction = data.jurisdiction?.trim() || null;
    if (data.judge !== undefined) validData.judge = data.judge?.trim() || null;

    if (data.opposingParty !== undefined) validData.opposingParty = data.opposingParty?.trim() || null;
    if (data.opposingLawyer !== undefined) validData.opposingLawyer = data.opposingLawyer?.trim() || null;
    if (data.opposingCounselPhone !== undefined) validData.opposingCounselPhone = data.opposingCounselPhone?.trim() || null;
    if (data.opposingCounselEmail !== undefined) validData.opposingCounselEmail = data.opposingCounselEmail?.trim() || null;

    if (data.filingDate !== undefined) validData.filingDate = data.filingDate || null;
    if (data.registrationDate !== undefined) validData.registrationDate = data.registrationDate || null;
    if (data.disposalDate !== undefined) validData.disposalDate = data.disposalDate || null;

    if (data.status !== undefined && validStatuses.includes(data.status)) validData.status = data.status;
    if (data.statusReason !== undefined) validData.statusReason = data.statusReason?.trim() || null;

    if (data.description !== undefined) validData.description = data.description?.trim() || null;
    if (data.summary !== undefined) validData.summary = data.summary?.trim() || null;
    if (data.legalIssues !== undefined) validData.legalIssues = data.legalIssues?.trim() || null;
    if (data.reliefSought !== undefined) validData.reliefSought = data.reliefSought?.trim() || null;
    if (data.outcome !== undefined) validData.outcome = data.outcome?.trim() || null;
    if (data.outcomeDate !== undefined) validData.outcomeDate = data.outcomeDate || null;

    if (data.leadAdvocateId !== undefined) validData.leadAdvocateId = data.leadAdvocateId || null;
    if (data.responsibleStaffId !== undefined) validData.responsibleStaffId = data.responsibleStaffId || null;
    if (data.sourceOfCase !== undefined) validData.sourceOfCase = data.sourceOfCase?.trim() || null;
    if (data.referredBy !== undefined) validData.referredBy = data.referredBy?.trim() || null;
    if (data.tags !== undefined) validData.tags = data.tags?.trim() || null;
    if (data.notes !== undefined) validData.notes = data.notes?.trim() || null;

    if (validData.title === '') {
      throw new Error('Case title cannot be empty');
    }

    return validData;
  }
};
