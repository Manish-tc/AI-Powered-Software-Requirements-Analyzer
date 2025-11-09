import { ArtifactType } from './types';

export interface ArtifactOption {
  id: ArtifactType;
  label: string;
  description: string;
  prompt: string;
}

export const SUPPORTED_LANGUAGES = ['Python', 'TypeScript', 'Java'];

export const EXAMPLE_REQUIREMENTS = `The application is an online platform for a local library.
- Users should be able to register for a new library account using their email and a password.
- Existing users should be able to log in.
- Once logged in, users can search the library's catalog of books by title, author, or genre.
- The search results should be displayed in a clear list, showing the book's cover, title, author, and availability status (available, checked out).
- Users can click on a book to see more details, including a summary and its location in the library.
- From the details page, users can place a hold on a book if it's currently checked out, or check it out if it's available.
- The system needs a separate admin interface.
- Admins should be able to log in to this interface to manage the book catalog (add, edit, remove books) and view all user accounts.
- The system must be secure and protect user data.
- The user interface should be responsive and work on both desktop and mobile browsers.`;

export const ARTIFACT_OPTIONS: ArtifactOption[] = [
  {
    id: ArtifactType.SRS,
    label: 'SRS Document',
    description: 'Generate a full Software Requirements Specification document.',
    prompt: `You are an expert system analyst. Based on the following user requirements, generate a comprehensive Software Requirements Specification (SRS) document that loosely follows the IEEE 830 standard. The output must be in well-structured Markdown format. Include sections for Introduction (Purpose, Scope), Overall Description (Product Perspective, User Characteristics, Constraints), System Features, and Non-functional Requirements. Be detailed and professional.

Requirements:
---
{requirements}
---`,
  },
  {
    id: ArtifactType.USER_STORIES,
    label: 'User Stories',
    description: 'Create Agile user stories with acceptance criteria.',
    prompt: `You are an expert Agile product owner. Based on the following user requirements, generate a set of User Stories with clear Acceptance Criteria. Format the output in Markdown. For each story, use the format: '**As a** [user type], **I want to** [goal] **so that** [benefit].' followed by a bulleted list of acceptance criteria.

Requirements:
---
{requirements}
---`,
  },
    {
    id: ArtifactType.TEST_CASES,
    label: 'Test Cases',
    description: 'Generate BDD-style test cases for QA.',
    prompt: `You are a meticulous QA Engineer. Based on the user requirements, generate a set of test cases in Behavior-Driven Development (BDD) format using Gherkin syntax (Given, When, Then). Group the test cases by feature. The output should be in a clear, well-structured Markdown format inside a code block.

Requirements:
---
{requirements}
---`,
  },
  {
    id: ArtifactType.CODE_BOILERPLATE,
    label: 'Code Boilerplate',
    description: 'Generate starter code in a selected language.',
    prompt: `You are an expert software developer specializing in {language}. Based on the user requirements, generate foundational boilerplate code. This should include data models (classes or interfaces), main service classes with method stubs, and a basic project structure outline. The code should be well-commented and follow idiomatic {language} conventions. Output the code in a single, well-structured Markdown code block.

Requirements:
---
{requirements}
---`,
  },
  {
    id: ArtifactType.USE_CASE_DIAGRAM,
    label: 'Use Case Diagram',
    description: 'Visualize actor-system interactions with a UML Use Case diagram.',
    prompt: `You are an expert UML modeler. Based on the user requirements, generate the syntax for a UML Use Case Diagram using Mermaid.js. The output must be ONLY the Mermaid code inside a single Markdown code block with the 'mermaid' language identifier (e.g., \`\`\`mermaid\n...\`\`\`). Do not include any explanation or other text outside the code block.

Requirements:
---
{requirements}
---`,
  },
  {
    id: ArtifactType.CLASS_DIAGRAM,
    label: 'Class Diagram',
    description: 'Model the static structure of the system with a UML Class diagram.',
    prompt: `You are an expert software architect. Based on the user requirements, generate the syntax for a UML Class Diagram using Mermaid.js. It should show the main classes, their attributes, methods, and relationships. The output must be ONLY the Mermaid code inside a single Markdown code block with the 'mermaid' language identifier (e.g., \`\`\`mermaid\n...\`\`\`). Do not include any explanation or other text outside the code block.

Requirements:
---
{requirements}
---`,
  },
    {
    id: ArtifactType.SEQUENCE_DIAGRAM,
    label: 'Sequence Diagram',
    description: 'Illustrate object interactions in a time sequence.',
    prompt: `You are an expert system designer. Based on the user requirements, generate the syntax for a UML Sequence Diagram for a key scenario (e.g., a user logging in) using Mermaid.js. The output must be ONLY the Mermaid code inside a single Markdown code block with the 'mermaid' language identifier (e.g., \`\`\`mermaid\n...\`\`\`). Do not include any explanation or other text outside the code block.

Requirements:
---
{requirements}
---`,
  },
  {
    id: ArtifactType.ER_DIAGRAM,
    label: 'ER Diagram',
    description: 'Design a database schema with an Entity-Relationship diagram.',
    prompt: `You are an expert database designer. Based on the user requirements, generate the syntax for an Entity-Relationship (ER) Diagram using Mermaid.js. Identify entities, their attributes, and relationships. The output must be ONLY the Mermaid code inside a single Markdown code block with the 'mermaid' language identifier (e.g., \`\`\`mermaid\n...\`\`\`). Do not include any explanation or other text outside the code block.

Requirements:
---
{requirements}
---`,
  },
  {
    id: ArtifactType.REQUIREMENTS_LIST,
    label: 'Functional/Non-Functional',
    description: 'List and categorize all functional and non-functional requirements.',
    prompt: `You are a meticulous requirements engineer. Based on the following user requirements, extract and categorize all functional and non-functional requirements. Present them as two separate, well-organized Markdown lists.

Requirements:
---
{requirements}
---`,
  },
  {
    id: ArtifactType.SCOPE,
    label: 'Project Scope',
    description: 'Define the project scope, deliverables, and constraints.',
    prompt: `You are a senior project manager. Based on the following user requirements, define the Project Scope. Create a Markdown document with three sections: 1. **In Scope:** A bulleted list of key features and deliverables. 2. **Out of Scope:** A bulleted list of what will not be included. 3. **Constraints & Assumptions:** A bulleted list of any identified constraints or assumptions.

Requirements:
---
{requirements}
---`,
  },
];