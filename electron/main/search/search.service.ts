import { searchRepository, SearchResult } from './search.repository';
import { authService } from '../auth/service';

function hasPermission(permission: string): boolean {
  try {
    authService.requireAuth(permission);
    return true;
  } catch (e) {
    return false;
  }
}

export const searchService = {
  async globalSearch(query: string, limit: number = 10): Promise<SearchResult[]> {
    if (!query || query.trim() === '') return [];
    
    // Ensure user is at least logged in
    authService.requireAuth();
    
    const term = query.trim();
    const tasks: Promise<SearchResult[]>[] = [];

    if (hasPermission('clients.view')) {
      tasks.push(searchRepository.searchClients(term, limit));
    }
    if (hasPermission('cases.view')) {
      tasks.push(searchRepository.searchCases(term, limit));
    }
    if (hasPermission('tasks.view')) {
      tasks.push(searchRepository.searchTasks(term, limit));
    }
    if (hasPermission('hearings.view')) {
      tasks.push(searchRepository.searchHearings(term, limit));
    }
    if (hasPermission('documents.view')) {
      tasks.push(searchRepository.searchDocuments(term, limit));
      tasks.push(searchRepository.searchDocumentPages(term, limit));
    }
    if (hasPermission('finance.view')) {
      tasks.push(searchRepository.searchInvoices(term, limit));
      tasks.push(searchRepository.searchPayments(term, limit));
    }
    if (hasPermission('users.view')) {
      tasks.push(searchRepository.searchUsers(term, limit));
    }
    // We can assume courts and judges can be viewed by cases.view or a dedicated permission. Let's use cases.view
    if (hasPermission('cases.view')) {
      tasks.push(searchRepository.searchCourts(term, limit));
      tasks.push(searchRepository.searchJudges(term, limit));
      tasks.push(searchRepository.searchCaseParties(term, limit));
    }

    const results = await Promise.all(tasks);
    return results.flat().slice(0, limit);
  }
};
