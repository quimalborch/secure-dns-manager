# DNS Manager

## Project Description
DNS Manager is a modern and secure web application designed to efficiently manage DNS records. This project emphasizes client security and delivers a seamless user experience with a modern and optimized interface.

---

## Table of Contents
- [Installation](#installation)
- [Usage](#usage)
- [Key Features](#key-features)
- [Technical Architecture](#technical-architecture)
- [System Requirements](#system-requirements)
- [License](#license)

---

## Installation

### Step 1: Clone the Repository
```bash
$ git clone https://github.com/quimalborch/secure-dns-manager.git
$ cd secure-dns-manager
```

### Step 2: Install Dependencies
```bash
$ npm install
```

### Step 3: Configure Environment Variables
Create a `.env` file in the root of the project and define the following variables:
```
POSTGRES_PRISMA_URL=your_prisma_url
POSTGRES_URL_NON_POOLING=your_non_pooling_url
```

### Step 4: Set Up the Database
Run Prisma migrations:
```bash
$ npx prisma migrate deploy
```

### Step 5: Start the Development Server
```bash
$ npm run dev
```

---

## Usage

1. Open the application in your browser at [http://localhost:3000](http://localhost:3000).
2. Type a password. A new one opens a new vault; there is no way to recover it.
3. Explore features such as DNS record CRUD operations, data visualization, and interface customization.

---

## Key Features
- **Authentication System**: One password opens one vault. No email or username.
- **DNS Management**: Intuitive control panel with full CRUD interface for managing DNS records.
- **Security**: Records are encrypted on the server with AES-256-GCM. The key is derived from your password with scrypt and is never stored; the database only holds an unrelated identifier.
- **Languages**: English and Spanish. It follows the browser until you pick one in the header. Add more in `lib/i18n`.
- **Advanced UI/UX**:
  - Light theme with liquid glass surfaces (`<Glass />`).
  - Live WebGL sky with `<Sky />`.
  - Integrated notification system with toast.
  - Reusable components.
- **Data Visualization**:
  - `<Sidebar />` with collapsible states.
  - `<Chart />` for interactive charts.
  - `<Carousel />` with custom controls.
- **Optimization**:
  - Lazy loading of components.
  - Image optimization.
  - Smart rendering strategies.

---

## Technical Architecture

### Frontend
- **Main Framework**: [Next.js 16](https://nextjs.org/)
- **Language**: TypeScript
- **CSS Framework**: Tailwind CSS 4
- **UI Library**: [shadcn/ui](https://ui.shadcn.dev) (based on Radix UI)
- **Animations**: Framer Motion

### State Management
- React Hooks for local state.
- Context API for global state.
- Persistent state with cookies.

### Database
- Prisma ORM for data management.
- PostgreSQL as the primary database.

### Development Features
- ESLint configured for code analysis.
- Prettier for automatic formatting.
- TypeScript strict mode enabled.
- Enhanced accessibility with WAI-ARIA components.

---

## System Requirements
- **Node.js**: >= 20.12
- **PostgreSQL**
- **Environment Variables**:
  - `POSTGRES_PRISMA_URL`: PostgreSQL connection URL with pooling for Prisma.
  - `POSTGRES_URL_NON_POOLING`: PostgreSQL connection URL without pooling.

---

## License
This project is licensed under the [MIT License](./LICENSE). Feel free to use and modify it as needed.

---

Thank you for using DNS Manager! If you have any questions or suggestions, feel free to open an issue or contribute to the project.