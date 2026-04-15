# Frontend Documentation - Library Information System

## Table of Contents
1. [Architecture Overview](#architecture-overview)
2. [Technology Stack](#technology-stack)
3. [Project Structure](#project-structure)
4. [Key Frontend Concepts Explained](#key-frontend-concepts-explained)
5. [Component System](#component-system)
6. [Styling & Theme System](#styling--theme-system)
7. [State Management](#state-management)
8. [Data Flow](#data-flow)
9. [File-by-File Documentation](#file-by-file-documentation)

---

## Architecture Overview

This is a **Next.js 16** application using the **App Router** pattern. Unlike traditional React apps where everything runs in the browser, Next.js allows us to render components on the server, the client, or both.

### Server vs Client Components

**Server Components (default in Next.js App Router):**
- Run on the server during request
- Can access databases, file systems directly
- Send zero JavaScript to the browser (faster load)
- Cannot use React hooks like `useState`, `useEffect`

**Client Components (`"use client"`):**
- Run in the browser
- Can use all React hooks
- Can listen to browser events
- Required for interactive elements

### Our Hybrid Approach

```
Layout (Server)
  └── Header (Client) ← Needs interactivity (mobile menu)
  └── Page Content
        ├── Hero Section (Server)
        ├── Search Bar (Client) ← Needs state for input
        └── Cards Grid (Server + Client mix)
```

---

## Technology Stack

| Technology | Purpose | Why We Use It |
|------------|---------|---------------|
| **Next.js 16** | Framework | React framework with App Router, SSR, static generation |
| **React 19** | UI Library | Component-based UI with hooks |
| **TypeScript** | Type Safety | Catch errors at compile time |
| **Tailwind CSS v4** | Styling | Utility-first CSS, no separate CSS files needed |
| **Lucide React** | Icons | Beautiful, consistent icon set |
| **Turbopack** | Build Tool | Fast compilation during development |

---

## Project Structure

```
src/
├── app/                    # Next.js App Router pages
│   ├── catalog/
│   │   ├── page.tsx       # Catalog listing page
│   │   └── [id]/
│   │       └── page.tsx   # Individual book detail page
│   ├── account/
│   │   └── page.tsx       # User account page
│   ├── login/
│   │   └── page.tsx       # Login page
│   ├── layout.tsx         # Root layout (wraps all pages)
│   ├── page.tsx           # Home page
│   └── globals.css        # Global styles
├── components/
│   ├── ui/                # Reusable UI components
│   │   ├── GenreBadge.tsx
│   │   ├── TypeBadge.tsx
│   │   └── ...
│   ├── Header.tsx         # Site navigation
│   ├── StarRating.tsx     # Star rating display
│   └── ReviewCard.tsx     # Review card component
├── lib/
│   ├── mockData.ts        # Mock data for development
│   ├── theme.ts           # Theme configuration
│   └── utils.ts           # Utility functions
└── types/                 # TypeScript type definitions
```

---

## Key Frontend Concepts Explained

### 1. **React Hooks** - The Magic of State

Hooks are functions that let you "hook into" React state and lifecycle features.

#### `useState` - Remembering Things
```tsx
const [count, setCount] = useState(0);
// ^^^^^ current value
//              ^^^^^^^^ function to update it
//                        ^^^ initial value

// Usage
<button onClick={() => setCount(count + 1)}>
  Clicked {count} times
</button>
```

**In Our Code:** Search input, mobile menu toggle, view mode (grid/list)

#### `useEffect` - Side Effects
```tsx
useEffect(() => {
  // Runs after component renders
  document.title = `Page ${pageNumber}`;
  
  // Cleanup function (optional)
  return () => {
    console.log('Component unmounting');
  };
}, [pageNumber]); // Only re-run when pageNumber changes
```

**In Our Code:** Checking for expired reservations when account page loads

#### `useMemo` - Expensive Calculations
```tsx
const filteredBooks = useMemo(() => {
  // This expensive filter only runs when searchQuery or genre changes
  return books.filter(book => 
    book.title.includes(searchQuery) && 
    book.genre === selectedGenre
  );
}, [searchQuery, selectedGenre]);
```

**Why it matters:** Without `useMemo`, this filter would run on EVERY render, even when typing in an unrelated field.

**In Our Code:** Filtering titles, calculating stats, getting reviews

#### `useParams` - Reading URL Parameters
```tsx
const params = useParams();
const bookId = params.id; // /catalog/123 → "123"
```

**In Our Code:** Getting the book ID from `/catalog/[id]` URLs

---

### 2. **Component Composition** - Building Blocks

Instead of one giant component, we break UI into small, reusable pieces.

#### Before (Spaghetti Code):
```tsx
function Page() {
  return (
    <div>
      <header>...</header>
      <nav>...</nav>
      <div className="card">
        <div className="card-header">...</div>
        <div className="card-body">...</div>
      </div>
      {/* 500 more lines */}
    </div>
  );
}
```

#### After (Component Composition):
```tsx
function Page() {
  return (
    <Layout>
      <HeroSection />
      <StatsBar />
      <BookGrid />
    </Layout>
  );
}

function BookGrid() {
  return books.map(book => <BookCard key={book.id} book={book} />);
}
```

**Benefits:**
- Each component fits on screen
- Can test components in isolation
- Reuse components across pages
- Multiple developers can work on different components

---

### 3. **Props** - Component Communication

Props are how parent components pass data to child components.

```tsx
// Parent
function CatalogPage() {
  return <BookCard title="The Great Adventure" rating={5} />;
}

// Child
function BookCard({ title, rating }: { title: string; rating: number }) {
  return (
    <div>
      <h3>{title}</h3>
      <Stars count={rating} />
    </div>
  );
}
```

#### Destructuring Props
```tsx
// Instead of:
function Card(props) {
  return <div>{props.title}</div>;
}

// We write:
function Card({ title, description, image }) {
  return <div>{title}</div>;
}
```

#### Children Prop (Special Prop)
```tsx
function Card({ children }) {
  return <div className="card">{children}</div>;
}

// Usage
<Card>
  <h2>Title</h2>  ← This becomes `children`
  <p>Content</p>
</Card>
```

---

### 4. **Conditional Rendering** - Showing/Hiding UI

```tsx
// If/Else
{isLoggedIn ? <UserMenu /> : <LoginButton />}

// AND operator (shows if true)
{hasNotifications && <NotificationBadge />}

// Early return
function Greeting({ user }) {
  if (!user) return <p>Please log in</p>;
  return <p>Hello {user.name}</p>;
}

// Switch pattern
{viewMode === 'grid' ? <GridView /> : <ListView />}
```

**In Our Code:** Grid vs List view, showing/hiding filters, reservation states

---

### 5. **Event Handling** - User Interactions

```tsx
// Click events
<button onClick={handleClick}>Click me</button>

// With parameters (use arrow function)
<button onClick={() => deleteItem(item.id)}>Delete</button>

// Form submission
<form onSubmit={(e) => {
  e.preventDefault(); // Stop page reload
  submitData();
}}>

// Input changes
<input 
  value={searchQuery}
  onChange={(e) => setSearchQuery(e.target.value)}
/>
```

**In Our Code:** Search input, reservation buttons, filter changes

---

### 6. **List Rendering** - Displaying Arrays

```tsx
const books = [
  { id: 1, title: 'Book 1' },
  { id: 2, title: 'Book 2' },
];

function BookList() {
  return (
    <ul>
      {books.map(book => (
        <li key={book.id}>{book.title}</li>
      ))}
    </ul>
  );
}
```

**⚠️ Always use `key` prop!** React uses keys to track which items changed.

---

### 7. **Dynamic Imports** - Code Splitting

Load components only when needed:

```tsx
import dynamic from 'next/dynamic';

const HeavyChart = dynamic(() => import('./HeavyChart'), {
  loading: () => <p>Loading...</p>,
  ssr: false, // Don't render on server
});
```

**Benefit:** Initial page load is faster because heavy code isn't loaded until needed.

---

### 8. **CSS-in-JS vs Utility Classes**

#### Traditional CSS (separate file):
```css
/* styles.css */
.card {
  background: white;
  border-radius: 1rem;
  padding: 1rem;
}
```

#### CSS-in-JS (styled-components):
```tsx
const Card = styled.div`
  background: white;
  border-radius: 1rem;
  padding: 1rem;
`;
```

#### Tailwind (Utility Classes) - What We Use:
```tsx
<div className="bg-white rounded-2xl p-4">
```

**Why Tailwind?**
- No context switching between files
- Consistent design system
- Smaller CSS bundle (only used classes)
- Easy to see what styles apply

---

### 9. **CSS Custom Properties (Variables)**

```css
:root {
  --color-primary: #2D3A31;
  --spacing-lg: 2rem;
}

.button {
  background: var(--color-primary);
  padding: var(--spacing-lg);
}
```

**In Our Code:** All colors are defined in `globals.css` as CSS variables, allowing theme changes.

---

### 10. **Responsive Design** - Mobile-First

```tsx
// Tailwind responsive prefixes
<div className="
  w-full        /* Mobile: full width */
  md:w-1/2      /* Tablet: half width */
  lg:w-1/3      /* Desktop: one-third */
">
```

**Breakpoints:**
- `sm:` - 640px
- `md:` - 768px  
- `lg:` - 1024px
- `xl:` - 1280px

**Mobile-First Approach:** Design for mobile first, then add breakpoints for larger screens.

---

### 11. **TypeScript Generics** - Reusable Types

```tsx
// Generic function works with any type
function first<T>(array: T[]): T | undefined {
  return array[0];
}

// Usage
const num = first([1, 2, 3]);        // Type: number
const str = first(['a', 'b', 'c']);  // Type: string
```

**In Our Code:** `Record<Genre, GenreStyle>` ensures every genre has styles defined.

---

### 12. **Higher-Order Components (HOC)** - Component Wrappers

A function that takes a component and returns a new component with added functionality.

```tsx
function withLoading(Component) {
  return function WithLoadingComponent({ isLoading, ...props }) {
    if (isLoading) return <Spinner />;
    return <Component {...props} />;
  };
}

const BookCardWithLoading = withLoading(BookCard);
```

---

### 13. **Render Props Pattern** - Sharing Code

Instead of HOC, pass a function as a child:

```tsx
<DataFetcher url="/api/books">
  {(data, error) => {
    if (error) return <Error />;
    return <BookList books={data} />;
  }}
</DataFetcher>
```

---

### 14. **Compound Components** - Related Components

Components that work together:

```tsx
<Select>
  <Select.Trigger />
  <Select.Content>
    <Select.Item value="1">Option 1</Select.Item>
    <Select.Item value="2">Option 2</Select.Item>
  </Select.Content>
</Select>
```

**In Our Code:** The theme system uses this pattern with `colors`, `fonts`, `genreStyles`.

---

### 15. **Polymorphic Components** - "As" Prop

A component that can render as different HTML elements:

```tsx
<Button as="a" href="/home">Link</Button>  // Renders as <a>
<Button as="button">Click</Button>          // Renders as <button>
```

**In Our Code:** `ActionButton` component can render as button or link.

---

## Component System

### UI Components (Reusable Building Blocks)

#### GenreBadge
```tsx
// Displays a colored badge for book genres
<GenreBadge genre={Genre.FICTION} />
// Output: <span class="bg-[#E8E0E8] text-[#6B5B6E]">Fiction</span>
```

**Concept:** Configuration-driven styling. Colors are mapped to genres in theme.ts.

#### TypeBadge
```tsx
// Shows Book or Periodical indicator
<TypeBadge type="book" variant="glass" />
```

**Props:**
- `type`: "book" | "magazine"
- `variant`: "default" | "glass" (glass has transparency)

#### AvailabilityBadge
```tsx
// Shows if book is available
<AvailabilityBadge 
  isAvailable={true} 
  availableCount={3}
  variant="glass"
/>
```

#### StatusBadge
```tsx
// Shows reservation/borrow status
<StatusBadge 
  state={ReservationState.PENDING}
  type="reservation"
  daysRemaining={5}
/>
```

**Concept:** Enum-driven component. Different states have predefined styles.

#### ActionButton
```tsx
// Reusable button with variants
<ActionButton 
  variant="primary"
  size="md"
  onClick={handleClick}
  icon={ArrowRight}
>
  Reserve Now
</ActionButton>
```

**Variants:** primary, secondary, danger, outline

#### InfoCard
```tsx
// Displays metadata in a card
<InfoCard 
  icon={Calendar}
  label="Published"
  value={2024}
/>
```

#### SectionHeader
```tsx
// Consistent section headers with icons
<SectionHeader
  title="My Reservations"
  icon={Bookmark}
  iconColor="green"
  action={<Link href="/catalog">Browse</Link>}
/>
```

---

## Styling & Theme System

### The Theme Object

Located in `src/lib/theme.ts`:

```typescript
export const colors = {
  primary: '#2D3A31',    // Dark green
  secondary: '#8C9A84',  // Sage
  accent: '#C27B66',     // Terracotta
  // ...
};

export const genreStyles = {
  [Genre.FICTION]: {
    bg: 'bg-[#E8E0E8]',
    text: 'text-[#6B5B6E]',
    gradient: 'from-[#9B8AA5] to-[#7A6A7D]',
  },
  // ...
};
```

### Why This Pattern?

1. **Single Source of Truth:** Change color in one place, updates everywhere
2. **Type Safety:** TypeScript ensures you don't use invalid colors
3. **Consistency:** Same colors across all components
4. **Maintainability:** Easy to add dark mode or rebrand

### Tailwind Class Composition

```tsx
// Combining multiple classes
className={`
  bg-white           /* Background */
  rounded-3xl        /* 1.5rem border radius */
  p-6                /* 1.5rem padding */
  border             /* Add border */
  border-[#E6E2DA]   /* Custom color */
  shadow-sm          /* Small shadow */
  hover:shadow-lg    /* Bigger shadow on hover */
  hover:-translate-y-1 /* Move up on hover */
  transition-all     /* Animate all properties */
  duration-300       /* 300ms animation */
`}
```

### The `cn()` Utility Pattern

For conditional classes, we could use:

```tsx
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

// Combines classes and resolves Tailwind conflicts
function cn(...inputs: (string | undefined | false)[]) {
  return twMerge(clsx(inputs));
}

// Usage
className={cn(
  'bg-white rounded-3xl',           // Always applied
  isActive && 'bg-[#8C9A84]',      // Conditional
  size === 'lg' ? 'p-8' : 'p-4'    // Conditional
)}
```

**Note:** We didn't implement this yet, but it's a common pattern worth knowing.

---

## State Management

### Local State (useState)

```tsx
const [isOpen, setIsOpen] = useState(false);
const [searchQuery, setSearchQuery] = useState('');
const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
```

**When to use:** UI state that doesn't need to be shared (modals, inputs, toggles)

### Derived State (useMemo)

```tsx
const filteredBooks = useMemo(() => {
  return books.filter(book => 
    book.title.toLowerCase().includes(searchQuery.toLowerCase())
  );
}, [books, searchQuery]);
```

**When to use:** Expensive calculations that depend on other state

### URL State

```tsx
// Instead of:
const [page, setPage] = useState(1);

// Use URL:
// /catalog?page=2
const searchParams = useSearchParams();
const page = searchParams.get('page') || '1';
```

**Benefits:** Shareable links, browser back button works, persists on refresh

### Mock Data State

For this demo, we use in-memory arrays:

```tsx
// In mockData.ts
export let mockReservations: Reservation[] = [...];

// Functions modify the array directly
export function createReservation(userId, titleId) {
  const newReservation = { ... };
  mockReservations.push(newReservation);
  return newReservation;
}
```

**In production:** This would be API calls to a backend server.

---

## Data Flow

### Unidirectional Data Flow

```
User clicks button
    ↓
Event handler runs
    ↓
State updates (setState)
    ↓
React re-renders component
    ↓
UI updates with new state
```

### Lifting State Up

When sibling components need to share state:

```tsx
// Parent holds the state
function Parent() {
  const [count, setCount] = useState(0);
  
  return (
    <>
      <ChildA count={count} />
      <ChildB onIncrement={() => setCount(c => c + 1)} />
    </>
  );
}
```

**In Our Code:** Filter state is lifted to `CatalogPage`, passed down to `FilterPanel`.

---

## File-by-File Documentation

### `src/app/layout.tsx`

**Purpose:** Root layout that wraps ALL pages.

**Key Features:**
- Loads Google Fonts (Playfair Display, Source Sans 3)
- Applies font CSS variables
- Adds paper grain texture overlay
- Renders Header component

**The Paper Texture:**
```tsx
<div
  className="pointer-events-none fixed inset-0 z-50 opacity-[0.015]"
  style={{
    backgroundImage: `url("data:image/svg+xml,...")`,
  }}
/>
```
- `pointer-events-none`: Clicks pass through
- `fixed inset-0`: Covers entire screen
- `z-50`: On top of everything
- SVG noise filter creates paper grain effect

---

### `src/app/catalog/page.tsx`

**Purpose:** Browse and search the library collection.

**Components Extracted:**
- `CatalogStats`: Stats bar with counts
- `FilterPanel`: Genre and type filters
- `GridCard`: Card for grid view
- `ListCard`: Card for list view
- `ViewToggle`: Grid/list switcher

**State:**
- `searchQuery`: Current search text
- `selectedGenre`: Filter genre
- `selectedType`: Filter type (book/magazine)
- `showFilters`: Whether filter panel is open
- `viewMode`: 'grid' or 'list'
- `hoveredCard`: Which card is being hovered

**Data Flow:**
1. User types in search → `setSearchQuery`
2. `useMemo` filters titles based on query + filters
3. `useMemo` calculates stats from filtered results
4. UI re-renders with filtered data

---

### `src/app/catalog/[id]/page.tsx`

**Purpose:** Individual book/magazine detail page.

**Components Extracted:**
- `BackNav`: Back to catalog link
- `CoverImage`: Large book cover display
- `ReservationPanel`: Reserve/cancel buttons
- `MetadataSection`: ISBN, pages, etc.
- `AvailabilitySection`: Copy availability
- `ReviewsSection`: User reviews
- `Sidebar`: Quick actions

**Dynamic Route:**
The `[id]` in the filename means it's a dynamic route:
- `/catalog/1` → `params.id = "1"`
- `/catalog/42` → `params.id = "42"`

**Reservation Logic:**
1. Check if user has existing reservation
2. Show "Reserve Now" or "Join Queue" button
3. On click, simulate API delay with `setTimeout`
4. Update reservation state
5. Show cancel confirmation

---

### `src/app/account/page.tsx`

**Purpose:** User dashboard with reservations, borrows, fines.

**Components Extracted:**
- `HeroStats`: Reservation/borrow/fine counts in hero
- `ReservationCard`: Individual reservation with cancel
- `BorrowCard`: Active borrow with due date
- `ReservationsSection`: List of reservations
- `BorrowsSection`: List of borrows
- `FinesSection`: Outstanding fines

**Refresh Pattern:**
```tsx
const [refreshKey, setRefreshKey] = useState(0);

// After canceling reservation:
setRefreshKey(prev => prev + 1);

// useMemo re-runs when refreshKey changes:
const reservations = useMemo(() => 
  getActiveReservationsByUserId(CURRENT_USER_ID),
  [refreshKey]
);
```

---

### `src/lib/mockData.ts`

**Purpose:** Fake data for development and demo.

**Data Structure:**
```typescript
Authors → Titles (Books/Magazines) → Physical Copies
                          ↓
                    Reviews, Reservations
                          ↓
Users → Borrows → Fines
```

**Helper Functions:**
- `getTitleById(id)`: Find title by ID
- `getReviewsByTitleId(id)`: Get all reviews for a title
- `getAverageRating(id)`: Calculate average rating
- `createReservation(userId, titleId)`: Add new reservation
- `getReservationExpiryDays(reservation)`: Days until expiry

---

### `src/lib/theme.ts`

**Purpose:** Centralized design tokens.

**Exports:**
- `colors`: All color values
- `genreStyles`: Genre color mappings
- `getGenreStyle(genre)`: Get style for a genre
- `getGenreGradient(genre)`: Get gradient for a genre
- `fonts`: Font family references
- `commonClasses`: Reusable Tailwind combinations
- `svgPatterns`: SVG background patterns

---

### `src/components/ui/*.tsx`

All UI components follow this pattern:

```tsx
"use client";  // If interactive

import { ... } from "...";

interface ComponentProps {
  // Props with types
  requiredProp: string;
  optionalProp?: number;
  callback?: () => void;
}

export default function Component({ 
  requiredProp, 
  optionalProp = 0,  // Default value
  callback 
}: ComponentProps) {
  // Component logic
  
  return (
    // JSX
  );
}
```

---

## Advanced Patterns Used

### 1. **Controlled vs Uncontrolled Components**

**Controlled:** React manages the value
```tsx
const [value, setValue] = useState('');
<input 
  value={value} 
  onChange={e => setValue(e.target.value)} 
/>
```

**Uncontrolled:** DOM manages the value
```tsx
const inputRef = useRef<HTMLInputElement>(null);
<input ref={inputRef} />
// Access with inputRef.current.value
```

**We use controlled** for all inputs (search, filters, etc.)

### 2. **Ref Forwarding**

Passing refs to child components:

```tsx
const FancyInput = forwardRef<HTMLInputElement, Props>(
  (props, ref) => (
    <input ref={ref} {...props} />
  )
);
```

### 3. **Error Boundaries**

Catch JavaScript errors in children:

```tsx
class ErrorBoundary extends React.Component {
  state = { hasError: false };
  
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  
  render() {
    if (this.state.hasError) {
      return <p>Something went wrong.</p>;
    }
    return this.props.children;
  }
}
```

### 4. **Custom Hooks**

Extract reusable logic:

```tsx
function useLocalStorage(key, initialValue) {
  const [value, setValue] = useState(() => {
    const saved = localStorage.getItem(key);
    return saved ? JSON.parse(saved) : initialValue;
  });
  
  useEffect(() => {
    localStorage.setItem(key, JSON.stringify(value));
  }, [key, value]);
  
  return [value, setValue];
}

// Usage
const [theme, setTheme] = useLocalStorage('theme', 'light');
```

### 5. **React Context** (Not used but worth knowing)

Share state without prop drilling:

```tsx
const ThemeContext = createContext('light');

function App() {
  return (
    <ThemeContext.Provider value="dark">
      <DeepChild />
    </ThemeContext.Provider>
  );
}

function DeepChild() {
  const theme = useContext(ThemeContext); // "dark"
}
```

---

## Performance Optimizations

### 1. **useMemo** - Expensive Calculations

Already covered above. Filters only re-run when dependencies change.

### 2. **useCallback** - Stable Function References

```tsx
// Without useCallback: new function created every render
<button onClick={() => doSomething(id)} />

// With useCallback: same function reference
const handleClick = useCallback(() => {
  doSomething(id);
}, [id]);

<button onClick={handleClick} />
```

**When needed:** When passing callbacks to optimized child components.

### 3. **Code Splitting** - Lazy Loading

```tsx
import dynamic from 'next/dynamic';

const HeavyChart = dynamic(() => import('./HeavyChart'));
```

### 4. **Image Optimization**

Next.js automatically optimizes images:

```tsx
import Image from 'next/image';

<Image 
  src="/book-cover.jpg"
  width={300}
  height={400}
  alt="Book cover"
  priority  // Load immediately
/>
```

### 5. **Font Optimization**

Next.js automatically optimizes Google Fonts (we use this in layout.tsx).

---

## Common Pitfalls & Solutions

### ❌ Prop Drilling (Passing props through many layers)

```tsx
// Bad: Passing user through 3 components
<Layout user={user}>
  <Header user={user}>
    <UserMenu user={user} />
```

**Solutions:**
- Context API
- State management (Zustand, Redux)
- Component composition (pass as children)

### ❌ Large Re-renders

Every state change re-renders the component and all children.

**Solutions:**
- Split into smaller components
- Use `React.memo` to prevent unnecessary re-renders
- Move state down to where it's needed

### ❌ Index as Key

```tsx
// Bad: Index can cause bugs when list reorders
{items.map((item, index) => (
  <li key={index}>{item.name}</li>
))}

// Good: Use unique ID
{items.map(item => (
  <li key={item.id}>{item.name}</li>
))}
```

### ❌ Mutating State

```tsx
// Bad: Mutates existing array
items.push(newItem);
setItems(items);

// Good: Creates new array
setItems([...items, newItem]);
```

---

## Testing Strategy

### Unit Tests (Jest + React Testing Library)

```tsx
import { render, screen, fireEvent } from '@testing-library/react';

it('filters books by search', () => {
  render(<CatalogPage />);
  
  const searchInput = screen.getByPlaceholderText('Search...');
  fireEvent.change(searchInput, { target: { value: 'adventure' } });
  
  expect(screen.getByText('The Great Adventure')).toBeInTheDocument();
  expect(screen.queryByText('Space Odyssey')).not.toBeInTheDocument();
});
```

### E2E Tests (Playwright)

```typescript
// tests/catalog.spec.ts
import { test, expect } from '@playwright/test';

test('user can reserve a book', async ({ page }) => {
  await page.goto('/catalog/1');
  await page.click('text=Reserve Now');
  await expect(page.locator('text=Reserved')).toBeVisible();
});
```

---

## Deployment

### Static Export (What We Use)

```bash
next build
```

Generates static HTML in `.next/out/` that can be served by any web server.

### Server Deployment

```bash
next start
```

Runs a Node.js server with SSR capabilities.

### Environment Variables

```bash
# .env.local
NEXT_PUBLIC_API_URL=https://api.example.com
```

- `NEXT_PUBLIC_*`: Available in browser
- Without prefix: Server-only

---

## Learning Resources

### Official Docs
- [React Docs](https://react.dev)
- [Next.js Docs](https://nextjs.org/docs)
- [Tailwind CSS Docs](https://tailwindcss.com/docs)

### Interactive Learning
- [React Tutorial](https://react.dev/learn)
- [Next.js Learn Course](https://nextjs.org/learn)

### Advanced Topics
- [Patterns.dev](https://www.patterns.dev) - React patterns
- [Epic React](https://epicreact.dev) - Kent C. Dodds
- [React.gg](https://react.gg) - Visual explanations

---

## Summary

This frontend demonstrates:

✅ **Modern React** - Hooks, functional components  
✅ **Type Safety** - TypeScript throughout  
✅ **Performance** - useMemo, code splitting  
✅ **Reusability** - Component composition  
✅ **Maintainability** - Theme system, utilities  
✅ **UX** - Loading states, animations, accessibility  

The key insight: **Complex UIs are built from simple, reusable pieces.**

---

*Last updated: 2026-04-14*
