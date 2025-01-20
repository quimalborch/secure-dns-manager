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
$ npx prisma migrate dev
```

### Step 5: Start the Development Server
```bash
$ npm run dev
```

---

## Usage

1. Open the application in your browser at [http://localhost:3000](http://localhost:3000).
2. Log in or register to start managing DNS records.
3. Explore features such as DNS record CRUD operations, data visualization, and interface customization.

---

## Key Features
- **Authentication System**: Implemented with JWT for token management and AES-256-CBC encryption on the client side.
- **DNS Management**: Intuitive control panel with full CRUD interface for managing DNS records.
- **Security**: Client-side data encryption, authentication middleware, and route protection.
- **Advanced UI/UX**:
  - Modern dark theme.
  - Smooth animations with `<BackgroundAnimation />`.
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
- **Main Framework**: [Next.js 14.2.16](https://nextjs.org/)
- **Language**: TypeScript
- **CSS Framework**: Tailwind CSS with custom configuration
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
- **Node.js**: >= 18
- **PostgreSQL**
- **Environment Variables**:
  - `POSTGRES_PRISMA_URL`: PostgreSQL connection URL with pooling for Prisma.
  - `POSTGRES_URL_NON_POOLING`: PostgreSQL connection URL without pooling.

---

## License
This project is licensed under the [MIT License](./LICENSE). Feel free to use and modify it as needed.

---

Thank you for using DNS Manager! If you have any questions or suggestions, feel free to open an issue or contribute to the project.