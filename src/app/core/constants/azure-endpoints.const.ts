export const AZURE_API_ENDPOINTS = {
  BASE_URL: 'https://dev.azure.com',
  API_VERSION: '7.1',
  
  PROJECTS: (organization: string) => 
    `${AZURE_API_ENDPOINTS.BASE_URL}/${organization}/_apis/projects?api-version=${AZURE_API_ENDPOINTS.API_VERSION}`,
  
  PROJECT: (organization: string, projectId: string) =>
    `${AZURE_API_ENDPOINTS.BASE_URL}/${organization}/_apis/projects/${projectId}?api-version=${AZURE_API_ENDPOINTS.API_VERSION}`,
  
  REPOSITORIES: (organization: string, projectId: string) =>
    `${AZURE_API_ENDPOINTS.BASE_URL}/${organization}/${projectId}/_apis/git/repositories?api-version=${AZURE_API_ENDPOINTS.API_VERSION}`,
  
  BUILD_DEFINITIONS: (organization: string, projectId: string) =>
    `${AZURE_API_ENDPOINTS.BASE_URL}/${organization}/${projectId}/_apis/build/definitions?api-version=${AZURE_API_ENDPOINTS.API_VERSION}`,
  
  BUILDS: (organization: string, projectId: string, params?: string) => {
    const baseUrl = `${AZURE_API_ENDPOINTS.BASE_URL}/${organization}/${projectId}/_apis/build/builds?api-version=${AZURE_API_ENDPOINTS.API_VERSION}`;
    return params && params.trim() ? `${baseUrl}&${params}` : baseUrl;
  },
  
  BUILD: (organization: string, projectId: string, buildId: string) =>
    `${AZURE_API_ENDPOINTS.BASE_URL}/${organization}/${projectId}/_apis/build/builds/${buildId}?api-version=${AZURE_API_ENDPOINTS.API_VERSION}`
} as const;

