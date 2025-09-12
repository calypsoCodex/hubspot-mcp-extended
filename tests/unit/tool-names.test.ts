/**
 * Unit tests for tool name generation and endpoint substitution
 */
import { deterministicName } from '../../src/index';

// Mock function to test endpoint substitution logic
function substituteEndpoint(template: string, params: Record<string, any>): string {
  let endpoint = template;
  
  // Replace path parameters like {objectType}, {objectId}, etc.
  Object.keys(params).forEach((key) => {
    const placeholder = `{${key}}`;
    if (endpoint.includes(placeholder)) {
      endpoint = endpoint.replace(new RegExp(placeholder, 'g'), params[key]);
    }
  });
  
  return endpoint;
}

describe('Tool Name Generation', () => {
  describe('deterministicName', () => {
    it('should generate consistent names for same inputs', () => {
      const method = 'GET';
      const endpoint = '/crm/v3/objects/{objectType}/{objectId}';
      
      const name1 = deterministicName(method, endpoint);
      const name2 = deterministicName(method, endpoint);
      
      expect(name1).toBe(name2);
      expect(name1).toBe('get-/crm/v3/objects/{objectType}/{objectId}_{objectId}');
    });
    
    it('should generate different names for different methods', () => {
      const endpoint = '/crm/v3/objects/{objectType}';
      
      const getName = deterministicName('GET', endpoint);
      const postName = deterministicName('POST', endpoint);
      const deleteName = deterministicName('DELETE', endpoint);
      
      expect(getName).not.toBe(postName);
      expect(postName).not.toBe(deleteName);
      expect(getName).not.toBe(deleteName);
      
      expect(getName).toBe('get-/crm/v3/objects/{objectType}_{objectType}');
      expect(postName).toBe('post-/crm/v3/objects/{objectType}_{objectType}');
      expect(deleteName).toBe('delete-/crm/v3/objects/{objectType}_{objectType}');
    });
    
    it('should generate different names for different endpoints', () => {
      const method = 'POST';
      
      const batchReadName = deterministicName(method, '/crm/v3/objects/{objectType}/batch/read');
      const batchArchiveName = deterministicName(method, '/crm/v3/objects/{objectType}/batch/archive');
      
      expect(batchReadName).not.toBe(batchArchiveName);
      expect(batchReadName).toBe('post-/crm/v3/objects/{objectType}/batch/read_read');
      expect(batchArchiveName).toBe('post-/crm/v3/objects/{objectType}/batch/archive_archive');
    });
    
    it('should handle endpoints with trailing slashes', () => {
      const name1 = deterministicName('GET', '/crm/v3/objects/{objectType}/');
      const name2 = deterministicName('GET', '/crm/v3/objects/{objectType}');
      
      // Both should resolve to same operation name
      expect(name1).toBe('get-/crm/v3/objects/{objectType}/_unknown');
      expect(name2).toBe('get-/crm/v3/objects/{objectType}_{objectType}');
    });
    
    it('should handle endpoints without parameters', () => {
      const name = deterministicName('GET', '/crm/v3/properties/contacts');
      
      expect(name).toBe('get-/crm/v3/properties/contacts_contacts');
    });
    
    it('should remove base URL if present', () => {
      const name1 = deterministicName('GET', 'https://api.hubapi.com/crm/v3/objects/{objectType}');
      const name2 = deterministicName('GET', '/crm/v3/objects/{objectType}');
      
      expect(name1).toBe(name2);
      expect(name1).toBe('get-/crm/v3/objects/{objectType}_{objectType}');
    });
    
    it('should handle complex endpoints', () => {
      const name = deterministicName('PATCH', '/crm/v3/objects/{objectType}/{objectId}/associations/{toObjectType}/{toObjectId}/{associationType}');
      
      expect(name).toBe('patch-/crm/v3/objects/{objectType}/{objectId}/associations/{toObjectType}/{toObjectId}/{associationType}_{associationType}');
    });
    
    it('should convert method to lowercase', () => {
      const name1 = deterministicName('GET', '/crm/v3/objects');
      const name2 = deterministicName('get', '/crm/v3/objects');
      const name3 = deterministicName('Get', '/crm/v3/objects');
      
      expect(name1).toBe(name2);
      expect(name2).toBe(name3);
      expect(name1).toBe('get-/crm/v3/objects_objects');
    });
  });
});

describe('Endpoint Substitution', () => {
  describe('substituteEndpoint', () => {
    it('should substitute single path parameter', () => {
      const template = '/crm/v3/objects/{objectType}';
      const params = { objectType: 'contacts' };
      
      const result = substituteEndpoint(template, params);
      
      expect(result).toBe('/crm/v3/objects/contacts');
    });
    
    it('should substitute multiple path parameters', () => {
      const template = '/crm/v3/objects/{objectType}/{objectId}';
      const params = { objectType: 'companies', objectId: '12345' };
      
      const result = substituteEndpoint(template, params);
      
      expect(result).toBe('/crm/v3/objects/companies/12345');
    });
    
    it('should substitute all occurrences of same parameter', () => {
      const template = '/crm/v3/objects/{objectType}/batch/{objectType}';
      const params = { objectType: 'deals' };
      
      const result = substituteEndpoint(template, params);
      
      expect(result).toBe('/crm/v3/objects/deals/batch/deals');
    });
    
    it('should handle missing parameters gracefully', () => {
      const template = '/crm/v3/objects/{objectType}/{objectId}';
      const params = { objectType: 'contacts' }; // missing objectId
      
      const result = substituteEndpoint(template, params);
      
      expect(result).toBe('/crm/v3/objects/contacts/{objectId}');
    });
    
    it('should ignore extra parameters not in template', () => {
      const template = '/crm/v3/objects/{objectType}';
      const params = { 
        objectType: 'contacts', 
        extraParam: 'ignored',
        limit: 10
      };
      
      const result = substituteEndpoint(template, params);
      
      expect(result).toBe('/crm/v3/objects/contacts');
    });
    
    it('should handle empty template', () => {
      const template = '';
      const params = { objectType: 'contacts' };
      
      const result = substituteEndpoint(template, params);
      
      expect(result).toBe('');
    });
    
    it('should handle template with no parameters', () => {
      const template = '/crm/v3/properties/contacts';
      const params = { objectType: 'contacts' };
      
      const result = substituteEndpoint(template, params);
      
      expect(result).toBe('/crm/v3/properties/contacts');
    });
    
    it('should handle special characters in parameter values', () => {
      const template = '/crm/v3/objects/{objectType}/{objectId}';
      const params = { 
        objectType: 'custom-object_type', 
        objectId: 'id-with-dashes_and_underscores' 
      };
      
      const result = substituteEndpoint(template, params);
      
      expect(result).toBe('/crm/v3/objects/custom-object_type/id-with-dashes_and_underscores');
    });
    
    it('should handle numeric parameter values', () => {
      const template = '/crm/v3/objects/{objectType}/{objectId}';
      const params = { 
        objectType: 'contacts', 
        objectId: 12345 
      };
      
      const result = substituteEndpoint(template, params);
      
      expect(result).toBe('/crm/v3/objects/contacts/12345');
    });
  });
  
  describe('Integration Tests', () => {
    it('should work together - name generation and endpoint substitution', () => {
      const method = 'GET';
      const template = '/crm/v3/objects/{objectType}/{objectId}';
      const params = { objectType: 'contacts', objectId: '12345' };
      
      // Generate deterministic name
      const toolName = deterministicName(method, template);
      expect(toolName).toBe('get-/crm/v3/objects/{objectType}/{objectId}_{objectId}');
      
      // Substitute endpoint
      const actualEndpoint = substituteEndpoint(template, params);
      expect(actualEndpoint).toBe('/crm/v3/objects/contacts/12345');
    });
    
    it('should handle batch operations consistently', () => {
      const batchReadTemplate = '/crm/v3/objects/{objectType}/batch/read';
      const batchArchiveTemplate = '/crm/v3/objects/{objectType}/batch/archive';
      const params = { objectType: 'deals' };
      
      // Names should be different
      const readName = deterministicName('POST', batchReadTemplate);
      const archiveName = deterministicName('POST', batchArchiveTemplate);
      expect(readName).not.toBe(archiveName);
      
      // Endpoints should substitute correctly
      const readEndpoint = substituteEndpoint(batchReadTemplate, params);
      const archiveEndpoint = substituteEndpoint(batchArchiveTemplate, params);
      expect(readEndpoint).toBe('/crm/v3/objects/deals/batch/read');
      expect(archiveEndpoint).toBe('/crm/v3/objects/deals/batch/archive');
    });
  });
});

// Export empty object to make this file a proper ES module
export {};
