## Week 1 (Aug 3 – Aug 9): Project Ideation & Brainstorming

* Participated in structured team brainstorming sessions to evaluate potential software engineering problem statements, comparing manual academic workflows against automation-ready campus domains.
* Defined the core scope, target user groups (students and library staff), and high-level operational goals to ensure the project balanced practical utility with software engineering rigor.
* Finalized the project concept: an **AI-Enabled Smart Library Management System** integrated with autonomous agents to streamline discovery, onboarding, and circulation tasks.

---

## Week 2 (Aug 10 – Aug 16): Agent Responsibilities & Task Definition

* Established architectural boundaries between deterministic backend operations and AI-assisted decision-making so agents operate safely through validated interfaces rather than direct database access.
* Defined and refined the specific roles, inputs, outputs, and task boundaries for the three autonomous AI agents:
  * **Campus Intelligence Agent**: Handling natural-language search assistance, topic intent extraction, and availability-aware resource recommendations.
  * **Student Onboarding Agent**: Managing bulk student and catalog record ingestion, schema validation, and duplicate detection prior to database insertion.
  * **Monitoring & Notification Agent**: Tracking book circulation demand, auditing active loans for overdues, triggering rule-based fine calculations, and dispatching alerts.

---

## Week 3 (Aug 17 – Aug 23): Use Case Diagram & Level 0 DFD

* **UML Use Case Diagram**: Designed the system-wide use case diagram defining functional interactions between human actors (`Students`, `Librarians`), AI agents, and core platform modules, mapping `<<include>>` and `<<extend>>` dependencies for search fallbacks, bulk validation, and fine calculation.
* **Level 0 DFD (Context Diagram)**: Modeled the centralized system boundary and mapped high-level input and output data flows between external entities, autonomous agents, and the core library management platform.
* Cross-checked functional requirements against use cases to verify that every administrative and student-facing workflow had clear entry points and system responses.

---

## Week 4 (Aug 24 – Aug 30): Level 1 & Level 2 Data Flow Diagrams

* **Level 1 DFD**: Decomposed the central system into four primary functional processes (`1.0 Search & Intelligent Assistance`, `2.0 Records & Resource Management`, `3.0 Circulation & Fine Tracking`, `4.0 Return Process`) and defined persistent data stores (`D1: Catalog/Users`, `D2: Circulation/Fines`, `D3: Notification Queue`).
* **Level 2 DFD (Process 1.0)**: Decomposed `Search & Intelligent Assistance` into modular sub-processes (`1.1 Parse Query`, `1.2 Query Catalog`, `1.3 Generate Recommendations`) structured to support both direct catalog search and conversational agent flows.
* Verified data conservation across diagram levels to ensure all input/output flows in Level 1 and Level 2 reconciled cleanly with the Level 0 Context Diagram.

---

## Week 5 (Aug 31 – Sep 6): Feature Brainstorming & Gantt Chart Scheduling

* **Dual Search Mechanism Ideation**: Brainstormed and finalized the separation of search workflows into two distinct modalities: a deterministic database search bar for fast, exact catalog queries (by title, author, or ISBN) and a semantic recommendation engine driven by the **Campus Intelligence Agent** for open-ended academic prompts.
* **Master Schedule & Gantt Tracking**: Developed the project Gantt chart schedule, mapping out comprehensive task breakdowns, milestones, dependencies, and overlapping timelines from initial ideation through modeling, database design, testing, and final integration.

---

## Week 6 (Sep 7 – Sep 13): Database & Schema Design Suggestions

* **Schema Simplification Proposal**: Reviewed the inherited asset-tracking schema and proposed removing non-book specialization tables (such as machinery and software), keeping only the `books` and `assets` tables while deferring broader campus asset expansion to future work.
* **Database & `books` / `assets` Schema**: Defined the updated separation across `schema.sql` and `seed.sql`, where `books` stores catalog title metadata (`book_id`, `isbn`, `title`, `author`, `publisher`, `category`), `assets` tracks individual physical book copies (`asset_id`, `book_id`, `status`, shelf `location`), and `loans` references `assets(asset_id)` to track borrowed copies.
* Standardized naming conventions, primary/foreign key relationships, and referential integrity rules across the SQL scripts to align backend models with the simplified catalog structure.

---

## Week 7 (Sep 14 – Sep 16): Project Alignment & Review

* **Team Coordination & Artifact Audit**: Conducted a mid-semester review of ongoing project deliverables, synchronizing terminology, entity names, and process numbering across the DFDs, UML diagrams, and database scripts.
* **Documentation & Repository Alignment**: Identified inconsistencies between early architectural drafts and the updated `books`/`assets` schema, establishing clear action items for upcoming behavioral and structural modeling weeks.

---

## Week 8 (Oct 4 – Oct 10): Swimlane Diagram

* **Three-Part Swimlane Diagram**: Created and structured the swimlane diagram into three distinct workflow parts to map responsibilities, cross-layer handoffs, and execution boundaries across all participating entities.
* **Intelligent Resource Recovery & Borrowing Workflow**: Refined the end-to-end discovery and borrowing flow, explicitly defining how requests and payloads pass between the `Student`, `Web Interface`, `Backend API`, `Library Intelligence Agent`, `Database`, and `Librarian`.
* **Schema-to-Workflow Mapping**: Cross-referenced each swimlane step against the relational database schema to verify the exact tables read from and updated during search queries, availability checks, copy allocation, and loan creation.

---

## Week 9 (Oct 11 – Oct 16): Class Diagram Review

* **UML Class Diagram Review**: Examined the structural class diagram with teammates and recommended targeted refinements to ensure class attributes, methods, and associations accurately reflected the team's architectural vision.
* **Search & Availability Flow Modeling**: Defined how information flows when a student searches for a book—mapping interactions between the `Student`, **Campus Intelligence Agent**, and the `Book`/`Asset` database to verify real-time copy availability before returning recommendations.
* **Demand Analytics Integration**: Clarified how student search queries and unmet discovery requests feed into the `SEARCH_DEMAND_LOGS` table to support acquisition insights and high-demand reporting.

---

## Week 10 (Oct 12 – Oct 23): Entity-Relationship (ER) Diagram & Database Schema Modeling

* **Core Entity & Table Mapping**: Designed and structured the persistent database schema, defining primary and foreign key constraints across `STUDENTS`, `EMPLOYEE`, `ASSETS`, `BOOKS`, `ISSUING_DETAILS`, `FINES`, `NOTIFICATION_QUEUE`, and `SEARCH_DEMAND_LOGS`.
* **Relationship & Cardinality Auditing**: Corrected logical relationship errors from automated diagram generation, isolating `SEARCH_DEMAND_LOGS` as an independent student-linked analytical table rather than an upstream parent of the notification queue.
* **ER Diagram Refinement**: Polished the Chen-notation database schema to accurately represent strong entities, weak entities (`FINES`), participation constraints, and precise cardinalities across all library circulation workflows.

---

## Week 11 (Oct 24 – Nov 1): Test Case Design, Verification Framework & Schedule Formatting

* **Circulation Testing**: Authored functional test cases (`TC-01A`, `TC-01B`) covering resource issuing, return workflows, copy status transitions, and overdue fine calculations.
* **AI Agent Testing**: Designed test scenarios (`TC-02A`, `TC-02B`) to verify direct catalog routing, natural-language intent parsing, availability-filtered recommendations, and search demand logging.
* **Onboarding & Deduplication Testing**: Created test case `TC-03` to verify bulk CSV ingestion, schema validation, and automated duplicate roll-number flagging.
* **Monitoring & Demand Analysis**: Developed test cases (`TC-04A`, `TC-04B`) to evaluate automated overdue fine generation and high-demand stock acquisition insights.
* **Gantt Chart Format Adjustment**: Converted the master Gantt chart from a daily granularity to a weekly timeline format so phase overlaps and milestones display legibly within the final project report.

---

## Week 12 (Oct 31 – Nov 4): Sequence Diagram Review & Workflow Refinement

* **Sequence Diagram Review & Edits**: Reviewed the teammate-authored sequence diagram covering `1.0 Search and Intelligent Assistance`, `2.0 Records and Resource Management`, `3.0 Circulation and Fine Tracking`, and `4.0 Return Process` (across the `Student`, `Web Interface (React)`, `Backend REST API (FastAPI)`, `Library Intelligence Agent`, `MySQL Database`, and `Notification Service`), and contributed targeted edits to align lifelines and message flows with the system architecture.
* **Automated Circulation & Fine Tracking**: Suggested automating sub-processes `3.3` (overdue notification creation and dispatch) and `3.4` (notification status updates) directly within the backend monitoring workflow rather than routing them manually through a librarian, removing the librarian entity from that sequence entirely.

---

## Final Week: Full Project Presentation & Final Gantt Chart

* **Comprehensive Project Presentation**: Designed and authored the final group presentation covering the complete project lifecycle—from problem motivation and 3-tier system architecture to database engineering, behavioral modeling, and testing—rather than limiting the deck to final-week updates.
* **Problem-to-Solution Mapping**: Structured the problem statement and solution slides into clearly aligned parts, explicitly mapping each limitation of conventional library systems (passive CRUD storage, rigid keyword friction, and manual admin overhead) to the specific architectural component and AI agent built to resolve it.
* **Gantt Chart Completion**: Finalized all remaining timeline entries, milestone completions, and formatting adjustments on the master weekly Gantt chart for inclusion in the final report and presentation.[cite: 41]
