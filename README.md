# AI-Enabled Smart Library Management and Resource Recommendation System

A student can search for *Machine Learning with Python*, check how many copies are available, and see when their borrowed books are due. This UCS503P project at Thapar Institute of Engineering and Technology, Patiala, pairs a working student portal with a MySQL data model and a design for AI-assisted library services.

[Project documentation](https://aks1110.github.io/SE_AI-EnabledSmartLibraryManagementSystem/) · [Final presentation (PDF)](project-report-final/Presentation/SE_Smart_Library_Presentation%20%28final%20pdf%29.pdf) · [End-semester project folder](project-report-final/)

## Run the student portal

Use Node.js 22.12 or later with npm. The frontend runs locally with its bundled sample catalogue and student account.

```sh
git clone https://github.com/AKS1110/SE_AI-EnabledSmartLibraryManagementSystem.git
cd SE_AI-EnabledSmartLibraryManagementSystem/code/frontend
npm ci
npm run dev
```

Open the local URL printed by Vite. To check the production build, run `npm run build` in the same directory. Use `npm run preview` to serve that build locally.

## Try the sample account

1. Enter **Find machine learning resources** in Intelligent Search. The sample catalogue returns *Machine Learning with Python* with three available copies.
2. Open **My Borrowed Assets** and return *Clean Code*. Active loans fall from two to one. Its ₹12 charge moves to **Fines to pay**, and the balance stays at ₹18.
3. Select **Pay ₹12** to record settlement in the demo. The remaining ₹6 belongs to *Operating System Concepts*. In **Notifications**, **Mark all read** clears the unread count.

Reloading the page restores the sample account. Search uses local title, author and category matching. The Campus Agent drawer currently gives a preset response.

## Implementation and system design

| Area | What the repository contains |
| --- | --- |
| Student portal | React, TypeScript, Tailwind CSS and Vite. The dashboard calculates loans, overdue days and unpaid fines in browser state. [Frontend source](code/frontend/src/) |
| Database | MySQL schema and seed data for students, books, physical copies, loans, fines, notifications and searches. Each loan identifies the individual copy borrowed. [Schema](code/backend/database/schema.sql) · [Seed data](code/backend/database/seed.sql) |
| Planned services | A FastAPI backend would connect the portal to MySQL. The Library Intelligence Agent would interpret topic requests, the Record Onboarding Agent would validate imports, and the Library Monitoring Agent would support overdue alerts and acquisition decisions. [Deployment diagram](docs/Diagrams/Deployement%20Diagram/Deployment_Diagram.png) |
| Documentation | GitHub Actions builds the MkDocs Material site from `docs/` and publishes it to GitHub Pages. [Publishing workflow](.github/workflows/mkdocs.yml) |

## Reports, diagrams and testing

| Material | Files |
| --- | --- |
| Proposal and prototype | [Project proposal (PDF)](project-proposal/AI-EnabledSmartLibManagementSystem.pdf) · [Prototype report (LaTeX)](project-report-prototype-stage/AI_EnabledSmartLibManagementSystem.tex) |
| End-semester submission | [Final project folder](project-report-final/) · [Presentation slides (PowerPoint)](project-report-final/Presentation/SE_Smart_Library_Presentation%20%28final%20pptx%29.pptx) |
| System models | [All ten diagrams and their descriptions](https://aks1110.github.io/SE_AI-EnabledSmartLibraryManagementSystem/#system-diagrams) · [Original diagram files](docs/Diagrams/) |
| Planning | [Gantt chart (PDF)](docs/gantt_chart-LibraryMgmtSystem.pdf) · [Schedule workbook](docs/gantt_chart-LibraryMgmtSystem.xlsx) · [Team journals](journals/) |
| Testing | [Functional test cases (Excel)](docs/Test_Cases_SmartLibraryMgmtSystem.xlsx). The seven cases cover circulation, search, onboarding and monitoring. Their recorded execution status is **Not run**. |

## Project team

| Name | Roll number | Role |
| --- | --- | --- |
| Arnav Agarwal | 1024160010 | Primary author |
| Aradhya Goyal | 1024160135 | Team member |
| Amanjot Kaur Sidhu | 1024160025 | Team member |

**Lab instructor** — Dr. Jeelani Asif  
**Course** — UCS503P Software Engineering Project, Department of Computer Science and Engineering, TIET Patiala
