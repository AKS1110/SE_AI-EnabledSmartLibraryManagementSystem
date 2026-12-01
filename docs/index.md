# AI-Enabled Smart Library Management and Resource Recommendation System

**UCS503P — Software Engineering Project**  
Thapar Institute of Engineering and Technology, Patiala

[View source repository](https://github.com/AKS1110/SE_AI-EnabledSmartLibraryManagementSystem) · [View README](https://github.com/AKS1110/SE_AI-EnabledSmartLibraryManagementSystem/blob/master/README.md)

---

## Project Overview

The **AI-Enabled Smart Library Management and Resource Recommendation System** is a web-based platform that combines conventional library operations with controlled AI-assisted resource discovery.

The system supports students in finding relevant library resources and provides library staff with tools to manage catalogue records, student information, circulation, returns, overdue items, fines, and notifications.

The project combines a conventional library management workflow with a controlled AI layer. Routine database operations remain deterministic, while AI is used where natural-language interpretation and resource recommendations add value.

## Core Features

| Feature | Description |
|---|---|
| Catalogue management | Maintain book and library resource records. |
| Student management | Maintain student and member information. |
| Direct catalogue search | Find a specific book using its title, author, ISBN, or other identifying details. |
| Natural-language discovery | Describe a subject or learning requirement and receive relevant resource suggestions. |
| Availability-aware recommendations | Include catalogue and circulation availability when presenting results. |
| Record onboarding | Validate bulk records and identify potential duplicates. |
| Circulation management | Record book issue and return transactions. |
| Overdue monitoring | Identify overdue issues using backend/database rules. |
| Fine management | Calculate and maintain applicable fines. |
| Notifications | Generate notifications for due-date and overdue events. |

### Two Search Modes

The system distinguishes between two types of resource search:

1. **Direct catalogue search:** Used when a student knows the specific book or identifying information. This uses conventional catalogue-search logic without unnecessary AI processing.
2. **Natural-language discovery:** Used when a student describes what they want to learn or the type of resource they need. The Library Intelligence Agent interprets the request and helps identify relevant catalogue items.

## System Architecture

The application follows a modular three-tier architecture consisting of a React web interface, a FastAPI backend, and a MySQL database, with a controlled AI agent layer.

### Architecture Components

| Component | Responsibility |
|---|---|
| Student / Administrator Interface | Provides the web interface for library users and staff. |
| Backend REST API | Handles authentication, validation, business rules, and communication with the database and agents. |
| MySQL Database | Stores student, employee, catalogue, circulation, fine, notification, and search-related records. |
| AI Agent Layer | Provides controlled natural-language discovery, record onboarding, and monitoring assistance. |

AI agents interact with application data through predefined backend APIs and tools. They do not receive unrestricted SQL access. Issue/return transactions, overdue detection, and fine calculation remain under deterministic backend/database control.

## AI Agent Layer

### Library Intelligence Agent

- Interprets natural-language resource requests.
- Extracts relevant topics, keywords, and categories.
- Searches the library catalogue through controlled backend APIs.
- Checks resource availability.
- Presents relevant resource suggestions.

### Record Onboarding Agent

- Accepts incoming student or resource records.
- Validates required fields and record formats.
- Identifies potential duplicate records.
- Prepares valid records for controlled database insertion.

### Library Monitoring Agent

- Supports monitoring of due dates and overdue issues.
- Uses backend rules for overdue detection and fine calculation.
- Supports the generation of notification entries.
- Helps staff review relevant circulation events.

## Technology Stack

| Layer | Technology |
|---|---|
| Frontend | React |
| Backend | Python 3.11+, FastAPI |
| Database | MySQL |
| AI integration | LangChain / OpenAI API |
| Data validation | Pydantic |
| Communication | REST APIs |
| Version control | Git and GitHub |
| CI/CD | GitHub Actions |
| Documentation | MkDocs Material |

## System Design Diagrams

The following diagrams document the system requirements, data movement, database structure, and object interactions. Select a diagram to view it at full size.

### Use Case Diagram

[![Use Case Diagram](Diagrams/Use%20Case%20Diagram/Use%20Case%20Diagram.png)](Diagrams/Use%20Case%20Diagram/Use%20Case%20Diagram.png)

### Data Flow Diagrams

#### Level 0 — Context Diagram

[![Level 0 DFD](Diagrams/Data%20Flow%20Diagrams/DFD_Level0.png)](Diagrams/Data%20Flow%20Diagrams/DFD_Level0.png)

#### Level 1 — System DFD

[![Level 1 DFD](Diagrams/Data%20Flow%20Diagrams/DFD_Level1.png)](Diagrams/Data%20Flow%20Diagrams/DFD_Level1.png)

#### Level 2 — Intelligent Search DFD

[![Level 2 DFD](Diagrams/Data%20Flow%20Diagrams/Level_2_DFD.png)](Diagrams/Data%20Flow%20Diagrams/Level_2_DFD.png)

### Entity Relationship Diagram

[![Entity Relationship Diagram](Diagrams/ER%20Diagram/ER_Diagram.png)](Diagrams/ER%20Diagram/ER_Diagram.png)

### Class Diagram

[![Class Diagram](Diagrams/Class%20Diagram/ClassDiagram.png)](Diagrams/Class%20Diagram/ClassDiagram.png)

### Sequence Diagram

[![Sequence Diagram](Diagrams/Sequence%20Diagram/SequenceDiagram.png)](Diagrams/Sequence%20Diagram/SequenceDiagram.png)

### Activity / Swimlane Diagram

[![Swimlane Diagram](Diagrams/Swimlane%20Diagram/SwimLane_Diagram.png)](Diagrams/Swimlane%20Diagram/SwimLane_Diagram.png)

## Testing and Evaluation

The project includes a test-case workbook covering the system's planned functional and workflow validation. The following values are project evaluation targets, not claims of achieved results.

| Evaluation Metric | Target |
|---|---:|
| Resource discovery time | ≤ 10 seconds |
| Duplicate detection precision | ≥ 90% |
| Overdue detection coverage | ≥ 99% |
| Recommendation accuracy | ≥ 90% |
| Median API response time | ≤ 500 ms |
| Automated test coverage | ≥ 70% |

## Development Approach

Development follows an incremental software engineering process:

1. Requirements analysis and project planning.
2. Database and backend foundation.
3. Core library workflows and frontend integration.
4. AI-assisted functionality integration.
5. Testing, evaluation, and refinement.
6. Deployment and documentation.

GitHub Actions is used to automate documentation deployment. The project also maintains a development schedule and individual weekly journals to record progress.

## Project Documentation

The repository contains the project proposal, prototype and final report material, system diagrams, test cases, project schedule, and individual development journals.

- [Source Code Repository](https://github.com/AKS1110/SE_AI-EnabledSmartLibraryManagementSystem)
- [README and Project Setup](https://github.com/AKS1110/SE_AI-EnabledSmartLibraryManagementSystem/blob/master/README.md)
- [Project Test Cases](https://github.com/AKS1110/SE_AI-EnabledSmartLibraryManagementSystem/tree/master/docs)
- [Project Schedule and Gantt Chart](https://github.com/AKS1110/SE_AI-EnabledSmartLibraryManagementSystem/tree/master/docs)

## Project Team

| Roll Number | Name | Role |
|---|---|---|
| 1024160010 | **Arnav Agarwal** | Primary Author |
| 1024160135 | Aradhya Goyal | Team Member |
| 1024160025 | Amanjot Kaur Sidhu | Team Member |

**Lab Instructor:** Dr. Jeelani Asif  
**Course:** UCS503P — Software Engineering Project  
**Institution:** Thapar Institute of Engineering and Technology, Patiala

---

**Project Status:** Prototype

© 2026 Arnav Agarwal, Aradhya Goyal, and Amanjot Kaur Sidhu.
