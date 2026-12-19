# Personal Item Inventory

## Comprobaciones de desarrollo

Desde `backend`, ejecuta `npm test` para comprobar validaciones y persistencia en archivos temporales.
Desde `frontend`, ejecuta `npm run test:run` para las pruebas de React y `npm run lint` para ESLint.
La descripción de los endpoints actuales está en `backend/openapi.yaml`.

A web application for registering, organizing, and managing a personal inventory of items, with collaboration features through groups and public read-only links.

## 1. Project Overview

**Personal Item Inventory** is a web application developed as a *Minimum Viable Product (MVP)* that allows users to maintain a structured record of their personal belongings.

The application facilitates the management of item information, including name, category, location, quantity, brand, model, condition, and purchase details.

In addition to individual inventory management, the application includes collaboration features that allow users to share items with other users through groups and generate public links for read-only access.

The project follows a client-server architecture, with a frontend developed using React and a backend built with Node.js. Data persistence is handled through JSON files.

## 2. Main Features

### 2.1. Inventory Management

- Register new items.
- View items in the personal inventory.
- Edit existing item information.
- Delete items.
- Organize items using categories and subcategories.
- Manage information such as location, quantity, brand, model, and condition.
- Record purchase information, including date, price, and currency.
- Search, filter, and sort items.

### 2.2. Group Management

- Create groups.
- View available groups.
- Edit group information.
- Send invitations to other users.
- Accept or reject invitations.
- View group members.
- Add and remove members, according to the corresponding permissions.
- Leave groups.

### 2.3. Collaboration and Item Sharing

- Share inventory items with groups.
- View items shared with a group.
- Revoke a group's access to an item.
- Generate public links to view items.
- Copy and share public links.
- Revoke existing public links.

Public links provide read-only access and do not allow users to modify item information.

### 2.4. Notes and History

- Add notes to items.
- Record ratings associated with notes.
- View notes in chronological order.

### 2.5. Dashboard

- View an overview of the personal inventory.
- Display the total number of personal items.
- Display the number of groups owned by the user.

## 3. Technologies Used

| Technology | Purpose |
|---|---|
| React | Frontend user interface development. |
| React Router | Routing and navigation management. |
| JavaScript | Main programming language for the frontend and backend. |
| Node.js | Backend server runtime environment. |
| HTTP | Communication between the frontend and backend. |
| JSON | Data exchange and storage format. |
| Vite | Frontend development and build tool. |
| CSS | User interface styling and presentation. |

## 4. Project Architecture

The project is divided into two main components:

### Frontend

Developed using React. It is responsible for displaying the user interface, managing user interactions, and communicating with the backend.

Its main structure is:

```text id="wkndjp"
frontend/
├── public/
├── src/
│   ├── api/
│   │   └── apiClient.js
│   ├── components/
│   │   └── layout/
│   │       └── AppLayout.jsx
│   ├── context/
│   │   ├── UserProvider.jsx
│   │   └── userContext.js
│   ├── pages/
│   ├── services/
│   ├── App.css
│   ├── App.jsx
│   ├── index.css
│   └── main.jsx
├── index.html
├── package.json
└── vite.config.js
```

**Main responsibilities:**

- `pages/`: contains the application's pages.
- `components/`: contains reusable components and layout structures.
- `context/`: manages shared global state, such as the currently selected user.
- `services/`: organizes the operations requested by the frontend from the backend.
- `api/`: centralizes HTTP requests and response handling.

### Backend

Built with Node.js. It is responsible for receiving HTTP requests, applying business rules, validating data, and managing data persistence.

Its main structure is:

```text id="f2gdqx"
backend/
├── data/
│   ├── dataManager.js
│   └── initialData.js
├── services/
│   ├── groupService.js
│   ├── itemService.js
│   ├── noteService.js
│   └── sharingService.js
├── utils/
│   └── validators.js
├── data.json
├── package.json
└── server.mjs
```

**Main responsibilities:**

- `server.mjs`: initializes the HTTP server, receives requests, and routes them to the appropriate services.
- `services/`: contains the business logic for items, groups, notes, and sharing.
- `utils/`: contains reusable data validation functions.
- `data/`: manages data initialization and persistence.
- `data.json`: stores the application's persistent data.

## 5. Prerequisites

To run the project, the following are required:

- Node.js installed.
- npm (included with Node.js).
- A modern web browser.

## 6. Installation and Execution

The frontend and backend run independently. Their dependencies must be installed separately.

### 6.1. Clone the Repository

Open a terminal and run:

```bash id="6c09d5"
git clone <REPOSITORY_URL>
cd <PROJECT_DIRECTORY>
```

Replace the placeholders with the actual repository URL and project directory name.

### 6.2. Set Up the Backend

Open a terminal and navigate to the backend directory:

```bash id="h293ix"
cd backend
```

Install the dependencies:

```bash id="qsslrs"
npm install
```

Start the server:

```bash id="b82plq"
node server.mjs
```

### 6.3. Set Up the Frontend

Open another terminal and navigate to the frontend directory:

```bash id="9osvpj"
cd frontend
```

Install the dependencies:

```bash id="ikd83h"
npm install
```

Start the Vite development server:

```bash id="fejota"
npm run dev
```

The terminal will display the local URL where the application is available.

> Note: The development command depends on the scripts defined in `frontend/package.json`. The backend is started directly using `node server.mjs`.

## 7. Data Storage

The application uses a JSON file as its data persistence mechanism.

The main file is:

```text id="qfrjug"
backend/data.json
```

Data management is handled through `dataManager.js`, which centralizes read and write operations.

Initial data is prepared through `initialData.js`.

**Considerations:**

- The application does not use a traditional relational or document database.
- Data is persisted in the backend JSON file.
- The `data.json` file must be preserved to retain stored information.
- When using a fresh installation, the project's data initialization mechanism should be considered.

## 8. Users and Permissions

The public landing page at `/` introduces the product and its benefits.
`/register` creates an account using an email and password, and `/login`
authenticates it. The workspace opens at `/dashboard` after authentication.
Sessions use an HttpOnly cookie; `/reactivate` restores a reversibly disabled
account. The profile page allows updating account details and deactivation.
Public item links remain available through `/shared/:token` without signing in.

Passwords are stored as scrypt hashes with per-account salts. Session tokens
are random and only their hashes are persisted in the backend `sessions`
collection. Existing demo profiles are migrated as disabled accounts without
deleting their inventory; they cannot sign in until a separate account-claim
flow is added.

Access permissions are managed by the backend. The main rules include:

- Users can access their own inventory.
- Access to items owned by other users depends on sharing permissions.
- Group management operations depend on the user's role.
- Public links allow unauthenticated read-only access to the shared item.

## 9. MVP Scope and Limitations

The project is designed to demonstrate the core features of personal inventory management and collaboration.

Its current limitations include:

- Session storage uses the JSON file and is intended for a single backend instance.
- No traditional database.
- Data persistence depends on JSON files.
- No image storage for inventory items.
- No production deployment infrastructure defined within the current scope.

These limitations represent potential opportunities for future development.

## 10. Potential Future Improvements

Possible directions for future versions of the project include:

- Migrating JSON-based persistence to a database.
- Adding image storage for inventory items.
- Improving inventory search and analysis capabilities.
- Implementing audit trails and change tracking mechanisms.
- Preparing the system for deployment in a production environment.

## 11. Project Status

**Personal Item Inventory** has been developed as a functional demonstration MVP, bringing together the core features of personal inventory management, group management, collaboration, and public read-only access.

The purpose of the MVP is to validate the functional and technical structure of the solution before considering its evolution into a more comprehensive application.

---

*Personal Item Inventory — Personal inventory management and collaboration.*
