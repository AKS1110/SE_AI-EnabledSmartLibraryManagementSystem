# AI-Enabled Smart Library Management and Resource Recommendation System

**UCS503P Software Engineering Project · Thapar Institute of Engineering and Technology, Patiala**

A library catalogue can tell a student that a title exists. The next question is whether a copy is on the shelf. This project connects resource discovery with copy availability, loan dates and fines. Its runnable prototype lets a student explore those decisions using a sample account.

[View the final presentation (PDF)](https://github.com/AKS1110/SE_AI-EnabledSmartLibraryManagementSystem/blob/master/project-report-final/Presentation/SE_Smart_Library_Presentation%20%28final%20pdf%29.pdf) · [Run the student portal](https://github.com/AKS1110/SE_AI-EnabledSmartLibraryManagementSystem/blob/master/README.md#run-the-student-portal) · [Browse the project repository](https://github.com/AKS1110/SE_AI-EnabledSmartLibraryManagementSystem)

## Student portal walkthrough

| Action | What the student sees |
| --- | --- |
| Search for **Find machine learning resources** | *Machine Learning with Python* appears with three of three copies available in the sample catalogue. |
| Open **My Borrowed Assets** | The account has two active loans, one overdue book and ₹18 outstanding. The demo uses a 14-day loan period and charges ₹2 per late day. |
| Return *Clean Code* | Its six overdue days produce a ₹12 charge. Returning the book takes it off the active-loan list and fixes the charge at the return date. |
| Select **Pay ₹12** | The displayed balance falls to ₹6, the unpaid amount on a book returned earlier. |
| Select **Mark all read** in Notifications | The unread count falls from two to zero. |

The React portal keeps these changes in browser memory. Reloading restores the sample data. Its search ranks local catalogue entries, and its Campus Agent drawer returns a preset reply. The integrated design below describes how these features would use shared library records.

## System architecture

In the three-tier design, students and staff use a React web client. A FastAPI application service validates requests and applies circulation rules, while MySQL stores the library records. The repository includes the student frontend and the SQL schema and seed scripts. Connecting them through an authenticated API is the next integration step.

The data model separates a title in `books` from a physical copy in `assets`. A `loans` record identifies the student and the specific copy borrowed. A `fines` record refers to one loan, so the library can explain the charge even after the copy returns to circulation. [MySQL schema](https://github.com/AKS1110/SE_AI-EnabledSmartLibraryManagementSystem/blob/master/code/backend/database/schema.sql)

### Planned AI services

| Service | Library task |
| --- | --- |
| Library Intelligence Agent | Interpret a topic request such as “beginner books on machine learning”, retrieve catalogue matches and check stock. A known title, author or ISBN can go directly to catalogue lookup. |
| Record Onboarding Agent | Validate an incoming batch of member or catalogue records, identify possible duplicates and send flagged entries to staff for review. |
| Library Monitoring Agent | Check overdue loans, prepare reminders and identify resources with high demand and low availability for a librarian’s acquisition review. |

The design routes agent requests through predefined backend tools. The application owns copy allocation, return dates and fine calculations. [Final presentation, slides 6–9](https://github.com/AKS1110/SE_AI-EnabledSmartLibraryManagementSystem/blob/master/project-report-final/Presentation/SE_Smart_Library_Presentation%20%28final%20pdf%29.pdf)

## System diagrams

Expand a diagram to preview it, then select the image to open the full-size original.

### Who uses the library?

The use-case model connects students and librarians to discovery, member records, circulation, fines and notifications.

<details markdown="1">
<summary>Use-case diagram</summary>

[![Students, librarians and three supporting agents connected to library use cases](Diagrams/Use%20Case%20Diagram/Use%20Case%20Diagram.png)](Diagrams/Use%20Case%20Diagram/Use%20Case%20Diagram.png)

</details>

### How does a search become a loan?

The swimlanes follow the student’s decision to borrow after reviewing results. The three data flow diagrams move from the system boundary to the processes and data stores involved in a resource search.

<details markdown="1">
<summary>Activity and swimlane diagram</summary>

[![Swimlanes for the student, web interface, backend, intelligence agent, database and library staff](Diagrams/Swimlane%20Diagram/SwimLane_Diagram.png)](Diagrams/Swimlane%20Diagram/SwimLane_Diagram.png)

</details>

<details markdown="1">
<summary>Level 0 DFD · system context</summary>

[![Library system boundary and information exchanged with users and agents](Diagrams/Data%20Flow%20Diagrams/DFD_Level0.png)](Diagrams/Data%20Flow%20Diagrams/DFD_Level0.png)

</details>

<details markdown="1">
<summary>Level 1 DFD · system processes</summary>

[![Search, records management, circulation, fine tracking and monitoring processes](Diagrams/Data%20Flow%20Diagrams/DFD_Level1.png)](Diagrams/Data%20Flow%20Diagrams/DFD_Level1.png)

</details>

<details markdown="1">
<summary>Level 2 DFD · intelligent search</summary>

[![Query parsing, catalogue retrieval and recommendation generation](Diagrams/Data%20Flow%20Diagrams/Level_2_DFD.png)](Diagrams/Data%20Flow%20Diagrams/Level_2_DFD.png)

</details>

### How are records and services connected?

The ER and class diagrams describe the data and the objects that use it. The sequence and collaboration diagrams trace the messages behind a transaction. The deployment diagram places the browser, application service and database on their intended hosts.

<details markdown="1">
<summary>Entity–relationship diagram</summary>

[![Conceptual relationships between students, issues, titles, employees, fines, notifications and search logs](Diagrams/ER%20Diagram/ER_Diagram.png)](Diagrams/ER%20Diagram/ER_Diagram.png)

</details>

<details markdown="1">
<summary>Class diagram</summary>

[![Library domain classes and supporting agents with attributes and relationships](Diagrams/Class%20Diagram/ClassDiagram.png)](Diagrams/Class%20Diagram/ClassDiagram.png)

</details>

<details markdown="1">
<summary>Sequence diagram</summary>

[![Time-ordered messages for search, issue, monitoring and return](Diagrams/Sequence%20Diagram/SequenceDiagram.png)](Diagrams/Sequence%20Diagram/SequenceDiagram.png)

</details>

<details markdown="1">
<summary>Collaboration diagram</summary>

[![Numbered messages between the portal, agents, backend and database](Diagrams/Collaboration%20Diagram/Collaboration_Diagram.png)](Diagrams/Collaboration%20Diagram/Collaboration_Diagram.png)

</details>

<details markdown="1">
<summary>Deployment diagram</summary>

[![Target deployment of the web client, API, database, scheduler and external services](Diagrams/Deployement%20Diagram/Deployment_Diagram.png)](Diagrams/Deployement%20Diagram/Deployment_Diagram.png)

</details>

## Testing and evaluation

The workbook specifies seven integration cases. **TC-01A/B** cover issue and return, **TC-02A/B** cover topic search and exact-title routing, **TC-03** covers duplicate handling, and **TC-04A/B** cover overdue fines and acquisition recommendations. All seven are recorded as **Not run**. The student walkthrough above describes observed frontend behaviour with sample data. [Test-case workbook (Excel)](Test_Cases_SmartLibraryMgmtSystem.xlsx)

The workbook’s overdue scenario uses a ₹5 daily rate. For a loan five days late, its expected fine is ₹25. The browser demo applies ₹2 per day, which gives ₹10 for the same interval.

| Evaluation target | Goal |
| --- | ---: |
| Resource discovery time | ≤ 10 seconds |
| Median response time for common non-AI API calls | ≤ 500 ms |
| Duplicate detection precision | ≥ 90% |
| Detection of known overdue loans | ≥ 99% |
| Accuracy of high-demand, low-stock recommendations | ≥ 90% |
| Automated coverage of critical backend logic | ≥ 70% |

## Project materials

| Stage | Materials |
| --- | --- |
| Proposal | [Project proposal (PDF)](https://github.com/AKS1110/SE_AI-EnabledSmartLibraryManagementSystem/blob/master/project-proposal/AI-EnabledSmartLibManagementSystem.pdf) |
| Prototype | [Prototype report (LaTeX)](https://github.com/AKS1110/SE_AI-EnabledSmartLibraryManagementSystem/blob/master/project-report-prototype-stage/AI_EnabledSmartLibManagementSystem.tex) · [Prototype presentation (PDF)](https://github.com/AKS1110/SE_AI-EnabledSmartLibraryManagementSystem/blob/master/project-report-prototype-stage/AI_EnabledSmartLibManagement%28ppt%29.pdf) |
| End-semester evaluation | [Final project folder](https://github.com/AKS1110/SE_AI-EnabledSmartLibraryManagementSystem/tree/master/project-report-final) · [Final presentation (PDF)](https://github.com/AKS1110/SE_AI-EnabledSmartLibraryManagementSystem/blob/master/project-report-final/Presentation/SE_Smart_Library_Presentation%20%28final%20pdf%29.pdf) · [PowerPoint slides](https://github.com/AKS1110/SE_AI-EnabledSmartLibraryManagementSystem/blob/master/project-report-final/Presentation/SE_Smart_Library_Presentation%20%28final%20pptx%29.pptx) |
| Schedule and progress | [Gantt chart (PDF)](gantt_chart-LibraryMgmtSystem.pdf) · [Schedule workbook](gantt_chart-LibraryMgmtSystem.xlsx) · [Development journals](https://github.com/AKS1110/SE_AI-EnabledSmartLibraryManagementSystem/tree/master/journals) |

## Project team

| Name | Roll number | Role |
| --- | --- | --- |
| Arnav Agarwal | 1024160010 | Primary author |
| Aradhya Goyal | 1024160135 | Team member |
| Amanjot Kaur Sidhu | 1024160025 | Team member |

**Lab instructor** — Dr. Jeelani Asif  
**Department** — Computer Science and Engineering, Thapar Institute of Engineering and Technology, Patiala
