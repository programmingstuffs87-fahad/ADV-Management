export const FinanceValidation = {
  validateInvoice(data: any) {
    const errors: string[] = [];
    if (!data.clientId) errors.push('Client ID is required');
    if (!data.issueDate) errors.push('Issue date is required');
    if (!data.dueDate) errors.push('Due date is required');
    if (!data.items || !Array.isArray(data.items) || data.items.length === 0) errors.push('At least one item is required');
    
    if (errors.length > 0) throw new Error(errors.join(', '));

    return {
      clientId: data.clientId,
      caseId: data.caseId || null,
      invoiceNumber: data.invoiceNumber || ('INV-' + Date.now()),
      issueDate: data.issueDate,
      dueDate: data.dueDate,
      status: ['draft', 'issued', 'partially-paid', 'paid', 'overdue', 'void', 'cancelled'].includes(data.status) ? data.status : 'draft',
      subtotal: Math.round(Number(data.subtotal) * 100) || 0,
      discount: Math.round(Number(data.discount) * 100) || 0,
      tax: Math.round(Number(data.tax) * 100) || 0,
      total: Math.round(Number(data.total) * 100) || 0,
      amountPaid: Math.round(Number(data.amountPaid) * 100) || 0,
      balanceDue: Math.round(Number(data.balanceDue) * 100) || 0,
      notes: data.notes || '',
      items: data.items.map((i: any) => ({
        description: i.description,
        quantity: i.quantity || 1,
        unitPrice: Math.round(Number(i.unitPrice) * 100) || 0,
        lineTotal: Math.round(Number(i.lineTotal) * 100) || 0,
        category: i.category || null
      }))
    };
  },

  validatePayment(data: any) {
    const errors: string[] = [];
    if (!data.clientId) errors.push('Client ID is required');
    if (!data.amount || data.amount <= 0) errors.push('Amount must be greater than zero');
    if (!data.paymentDate) errors.push('Payment date is required');
    if (!['cash', 'bank-transfer', 'cheque', 'online'].includes(data.method)) errors.push('Invalid payment method');
    
    if (errors.length > 0) throw new Error(errors.join(', '));

    return {
      clientId: data.clientId,
      caseId: data.caseId || null,
      amount: Math.round(Number(data.amount) * 100), // convert to paisa
      paymentDate: data.paymentDate,
      method: data.method,
      status: ['paid', 'pending', 'overdue'].includes(data.status) ? data.status : 'paid',
      description: data.description || '',
      notes: data.notes || '',
      referenceNumber: data.referenceNumber || null
    };
  },

  validateExpense(data: any) {
    const errors: string[] = [];
    if (!data.amount || data.amount <= 0) errors.push('Amount must be greater than zero');
    if (!data.date) errors.push('Expense date is required');
    if (!['court-fee', 'travel', 'office', 'document', 'misc'].includes(data.category)) errors.push('Invalid expense category');
    
    if (errors.length > 0) throw new Error(errors.join(', '));

    return {
      category: data.category,
      amount: Math.round(Number(data.amount) * 100), // convert to paisa
      date: data.date,
      description: data.description || '',
      caseId: data.caseId || null,
      clientId: data.clientId || null,
      paymentMethod: data.paymentMethod || null,
      referenceNumber: data.referenceNumber || null,
      notes: data.notes || ''
    };
  },

  validateFilter(filter: any) {
    const valid: any = {};
    if (filter.caseId) valid.caseId = filter.caseId;
    if (filter.clientId) valid.clientId = filter.clientId;
    if (filter.status) valid.status = filter.status;
    if (filter.search) valid.search = filter.search;
    return valid;
  }
};
