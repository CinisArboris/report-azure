export class AzureValidator {
  static isValidOrganization(organization: string): boolean {
    return !!organization && organization.trim().length > 0 && /^[a-zA-Z0-9-]+$/.test(organization);
  }

  static isValidToken(token: string): boolean {
    // Azure DevOps PAT tokens son strings base64, generalmente de longitud variable
    // Verificación básica: no vacío y sin espacios
    return !!token && token.trim().length > 0 && !/\s/.test(token);
  }

  static isValidProjectId(projectId: string): boolean {
    // Azure DevOps project IDs son GUIDs
    const guidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
    return guidRegex.test(projectId);
  }

  static isValidRepositoryId(repositoryId: string): boolean {
    // Similar a project ID, puede ser GUID o string
    return !!repositoryId && repositoryId.trim().length > 0;
  }

  static validateConfiguration(config: { organization?: string; token?: string }): {
    valid: boolean;
    errors: string[];
  } {
    const errors: string[] = [];

    if (!config.organization || !this.isValidOrganization(config.organization)) {
      errors.push('La organización de Azure DevOps no es válida');
    }

    if (!config.token || !this.isValidToken(config.token)) {
      errors.push('El token de Azure DevOps no es válido');
    }

    return {
      valid: errors.length === 0,
      errors
    };
  }

  static isValidDateRange(startDate: Date, endDate: Date): boolean {
    return startDate < endDate;
  }

  static isValidDays(days: number): boolean {
    return days > 0 && days <= 365;
  }
}

