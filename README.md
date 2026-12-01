# AI-Enabled Smart Library Management and Resource Recommendation System

**UCS503P — Software Engineering Project**  
**Thapar Institute of Engineering and Technology, Patiala**

[![Project Status](https://img.shields.io/badge/Status-Prototype-blue)](https://github.com/AKS1110/SE_AI-EnabledSmartLibraryManagementSystem)
[![Python](https://img.shields.io/badge/Python-3.11%2B-blue)](https://www.python.org/)
[![React](https://img.shields.io/badge/Frontend-React-61DAFB)](https://react.dev/)
[![FastAPI](https://img.shields.io/badge/Backend-FastAPI-009688)](https://fastapi.tiangolo.com/)
[![MySQL](https://img.shields.io/badge/Database-MySQL-4479A1)](https://www.mysql.com/)

## Project Overview

The **AI-Enabled Smart Library Management and Resource Recommendation System** is a web-based platform that combines conventional library operations with controlled AI-assisted resource discovery. It supports students in finding relevant resources and helps library staff manage catalogue records, circulation, returns, overdue items, and fines.

## Key Features

- Book and library resource catalogue management.
- Student/member record management.
- Direct catalogue search for a specific title, author, ISBN, or other identifying detail.
- Natural-language discovery for students who describe a topic or learning need.
- Availability-aware resource suggestions.
- Bulk record validation and potential duplicate detection.
- Book issue and return management.
- Deterministic overdue detection and fine calculation.
- Notifications for due-date and overdue events.

**Two search modes:** Direct catalogue lookup uses conventional search logic for specific books. Natural-language requests use the Library Intelligence Agent when interpretation or recommendations are useful.

## System Architecture

The application follows a modular three-tier architecture with a controlled AI agent layer.

```mermaid
flowchart TB
    U[Student / Administrator] --> UI[React Web Interface]
    UI --> API[FastAPI Backend and REST APIs]
    API --> DB[(MySQL Database)]
    API <--> LI[Library Intelligence Agent]
    API <--> RO[Record Onboarding Agent]
    API <--> LM[Library Monitoring Agent]
    LI --> DB
    RO --> DB
    LM --> DB
```

AI agents access application data through controlled backend APIs and tools; they do not receive unrestricted SQL access. Issue/return transactions, overdue detection, and fine calculation remain under deterministic backend/database control.

## AI Agent Responsibilities

| Agent | Responsibility |
|---|---|
| **Library Intelligence Agent** | Interprets natural-language resource requests, searches the catalogue, checks availability, and presents relevant suggestions. |
| **Record Onboarding Agent** | Validates incoming records, checks required fields, identifies potential duplicates, and prepares valid records for controlled insertion. |
| **Library Monitoring Agent** | Monitors due dates and overdue issues and supports fine and notification workflows. |

## Technology Stack

| Component | Technology |
|---|---|
| Frontend | React |
| Backend | Python 3.11+, FastAPI |
| Database | MySQL |
| AI integration | LangChain / OpenAI API |
| Data validation | Pydantic |
| API communication | REST |
| Version control | Git and GitHub |
| CI/CD | GitHub Actions |
| Documentation | MkDocs Material |

## Repository Structure

```text
SE_AI-EnabledSmartLibraryManagementSystem/
├── .github/workflows/             # GitHub Actions workflows
├── code/
│   └── frontend/                  # Frontend application
├── docs/
│   ├── Diagrams/
│   │   ├── Class Diagram/
│   │   ├── Data Flow Diagrams/
│   │   ├── ER Diagram/
│   │   ├── Sequence Diagram/
│   │   ├── Swimlane Diagram/
│   │   └── Use Case Diagram/
│   ├── index.md                   # Documentation home
│   ├── Test_Cases_*.xlsx          # Test case workbook
│   └── gantt_chart-*              # Project schedule
├── journals/                      # Weekly development journals
├── project-proposal/
├── project-report-prototype-stage/
├── project-report-final/
├── mkdocs.yml
├── README.md
└── LICENSE
```

The repository structure may evolve during implementation.

## System Diagrams

All diagrams are maintained under [`docs/Diagrams/`](docs/Diagrams/).

### Use Case Diagram

![Use Case Diagram](docs/Diagrams/Use%20Case%20Diagram/Use%20Case%20Diagram.png)

### Data Flow Diagrams

| Diagram | Description |
|---|---|
| [Level 0 — Context DFD](docs/Diagrams/Data%20Flow%20Diagrams/DFD_Level0.png) | System boundary and external interactions |
| [Level 1 — System DFD](docs/Diagrams/Data%20Flow%20Diagrams/DFD_Level1.png) | Major system processes and data stores |
| [Level 2 — Intelligent Search DFD](docs/Diagrams/Data%20Flow%20Diagrams/Level_2_DFD.png) | Detailed intelligent-search workflow |

### Design Diagrams

- [Entity Relationship Diagram](docs/Diagrams/ER%20Diagram/ER_Diagram.png)
- [Class Diagram](docs/Diagrams/Class%20Diagram/ClassDiagram.png)
- [Sequence Diagram](docs/Diagrams/Sequence%20Diagram/SequenceDiagram.png)
- [Activity / Swimlane Diagram](docs/Diagrams/Swimlane%20Diagram/SwimLane_Diagram.png)

## Testing and Evaluation

The project includes a test-case workbook. Evaluation targets defined for the project include:

| Metric | Target |
|---|---:|
| Resource discovery time | ≤ 10 seconds |
| Duplicate detection precision | ≥ 90% |
| Overdue detection coverage | ≥ 99% |
| Recommendation accuracy | ≥ 90% |
| Median API response time | ≤ 500 ms |
| Automated test coverage | ≥ 70% |

These are evaluation targets, not claims of achieved results.

## Documentation

The project documentation includes the proposal, system design, diagrams, test cases, project schedule, reports, and individual development journals.

**[Open the Project Documentation](https://aks1110.github.io/SE_AI-EnabledSmartLibraryManagementSystem/)**

## Team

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
