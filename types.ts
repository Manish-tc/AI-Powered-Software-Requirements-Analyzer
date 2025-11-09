export enum ArtifactType {
  SRS = 'SRS',
  USE_CASE_DIAGRAM = 'USE_CASE_DIAGRAM',
  CLASS_DIAGRAM = 'CLASS_DIAGRAM',
  SEQUENCE_DIAGRAM = 'SEQUENCE_DIAGRAM',
  USER_STORIES = 'USER_STORIES',
  ER_DIAGRAM = 'ER_DIAGRAM',
  REQUIREMENTS_LIST = 'REQUIREMENTS_LIST',
  SCOPE = 'SCOPE',
  TEST_CASES = 'TEST_CASES',
  CODE_BOILERPLATE = 'CODE_BOILERPLATE',
}

export interface Generation {
  id: number;
  timestamp: number;
  requirements: string;
  artifactType: ArtifactType;
  output: string;
}
