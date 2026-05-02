// Enums based on UML
export enum Genre {
  FICTION = "Fiction",
  NON_FICTION = "NonFiction",
  SCIENCE = "Science",
  HISTORY = "History",
  BIOGRAPHY = "Biography",
  FANTASY = "Fantasy",
  ROMANCE = "Romance",
  THRILLER = "Thriller",
  HORROR = "Horror",
  POETRY = "Poetry",
}

export enum PhysicalCopyState {
  AVAILABLE = "Available",
  BORROWED = "Borrowed",
  RESERVED = "Reserved",
  DAMAGED = "Damaged",
  LOST = "Lost",
}

export enum BorrowState {
  ACTIVE = "Active",
  RETURNED = "Returned",
  OVERDUE = "Overdue",
}

export enum ReservationState {
  ACTIVE = "Active",
  FULFILLED = "Fulfilled",
  CANCELLED = "Cancelled",
  EXPIRED = "Expired",
}

export enum FineType {
  LATE_FEE = "LateFee",
  DAMAGE_FEE = "DamageFee",
  LOST_ITEM = "LostItem",
  OTHER = "Other",
}

export enum UserRole {
  CUSTOMER = "Customer",
  EMPLOYEE = "Employee",
  ADMIN = "Admin",
}

// Author entity
export interface Author {
  id: number;
  name: string;
  surname: string;
}

// Base Title entity (abstract in UML)
export interface Title {
  id: number;
  title: string;
  publicationDate: string;
  pages: number;
  genre: Genre;
  description: string;
  coverImage: string;
  authors: Author[];
}

// Book extends Title
export interface Book extends Title {
  type: "book";
  isbn: string;
}

// Magazine extends Title
export interface Magazine extends Title {
  type: "magazine";
  issn: string;
}

// Physical Copy entity
export interface PhysicalCopy {
  evidenceIdentifier: string;
  titleId: number;
  purchaseDate: string;
  state: PhysicalCopyState;
}

// User entity
export interface User {
  id: number;
  name: string;
  surname: string;
  email: string;
  passwordHash: string;
  userBanned: boolean;
  role: UserRole;
}

// Borrow entity
export interface Borrow {
  id: number;
  userId: number;
  copyEvidenceIdentifier: string;
  borrowTimeStamp: string;
  borrowState: BorrowState;
  returnState: PhysicalCopyState | null;
  dueDate: string;
}

// Reservation entity
export interface Reservation {
  id: number;
  userId: number;
  titleId: number;
  reservationTimeStamp: string;
  state: ReservationState;
  expiryDate?: string;
}

// Fine entity
export interface Fine {
  id: number;
  borrowId: number;
  amount: number;
  paid: boolean;
  payDate: string | null;
  fineType: FineType;
  description: string | null;
}

// Review entity
export interface Review {
  id: number;
  userId: number;
  titleId: number;
  userName: string;
  userSurname: string;
  rating: number;
  comment: string;
  createdAt: string;
}

// Mock Authors
export const mockAuthors: Author[] = [
  { id: 1, name: "John", surname: "Smith" },
  { id: 2, name: "Jane", surname: "Doe" },
  { id: 3, name: "Robert", surname: "Brown" },
  { id: 4, name: "Emily", surname: "Wilson" },
  { id: 5, name: "Michael", surname: "Johnson" },
  { id: 6, name: "Sarah", surname: "Davis" },
  { id: 7, name: "Walter", surname: "Isaacson" },
  { id: 8, name: "Lisa", surname: "Miller" },
];

// Mock Titles (Books and Magazines)
export const mockTitles: (Book | Magazine)[] = [
  {
    id: 1,
    type: "book",
    title: "The Great Adventure",
    publicationDate: "2019-05-15",
    pages: 320,
    genre: Genre.FICTION,
    description: "An epic tale of adventure and discovery that takes readers across uncharted territories, weaving together mystery, courage, and the bonds of friendship.",
    coverImage: "/covers/great-adventure.jpg",
    authors: [mockAuthors[0]],
    isbn: "978-3-16-148410-0",
  },
  {
    id: 2,
    type: "book",
    title: "Space Odyssey 3000",
    publicationDate: "2021-08-22",
    pages: 450,
    genre: Genre.SCIENCE,
    description: "Journey through space in the year 3000. A visionary science fiction epic exploring humanity's future among the stars, artificial intelligence, and the nature of consciousness.",
    coverImage: "/covers/space-odyssey.jpg",
    authors: [mockAuthors[1]],
    isbn: "978-1-40-289462-0",
  },
  {
    id: 3,
    type: "book",
    title: "The Missing Key",
    publicationDate: "2018-03-10",
    pages: 280,
    genre: Genre.THRILLER,
    description: "A detective story full of twists. When an ancient key goes missing from the city museum, Detective Sarah Chen must unravel a conspiracy that spans decades.",
    coverImage: "/covers/missing-key.jpg",
    authors: [mockAuthors[2]],
    isbn: "978-0-74-327356-5",
  },
  {
    id: 4,
    type: "book",
    title: "Love in Paris",
    publicationDate: "2020-02-14",
    pages: 340,
    genre: Genre.ROMANCE,
    description: "A romantic story set in the city of love. Two strangers meet at a small café in Montmartre and discover that fate has a way of bringing souls together.",
    coverImage: "/covers/love-paris.jpg",
    authors: [mockAuthors[3]],
    isbn: "978-0-14-143951-8",
  },
  {
    id: 5,
    type: "book",
    title: "World War II Chronicles",
    publicationDate: "2015-11-01",
    pages: 520,
    genre: Genre.HISTORY,
    description: "Comprehensive history of WWII. Drawing from firsthand accounts and newly declassified documents, this definitive work brings the defining conflict of the 20th century to life.",
    coverImage: "/covers/wwii-chronicles.jpg",
    authors: [mockAuthors[4]],
    isbn: "978-0-39-541685-5",
  },
  {
    id: 6,
    type: "book",
    title: "Learning React",
    publicationDate: "2023-01-15",
    pages: 380,
    genre: Genre.SCIENCE,
    description: "Modern React development guide. From hooks to server components, master the latest patterns and best practices in building scalable web applications with React.",
    coverImage: "/covers/learning-react.jpg",
    authors: [mockAuthors[5]],
    isbn: "978-1-49-205172-5",
  },
  {
    id: 7,
    type: "book",
    title: "Steve Jobs: The Biography",
    publicationDate: "2011-10-24",
    pages: 656,
    genre: Genre.BIOGRAPHY,
    description: "The authorized biography of Steve Jobs. Based on unprecedented access, this intimate portrait reveals the creative genius and complex personality behind Apple's revolutionary products.",
    coverImage: "/covers/steve-jobs.jpg",
    authors: [mockAuthors[6]],
    isbn: "978-1-45-164853-9",
  },
  {
    id: 8,
    type: "magazine",
    title: "National Geographic - Oceans",
    publicationDate: "2024-01-01",
    pages: 120,
    genre: Genre.HISTORY,
    description: "Exploring the deep oceans. Dive into the mysteries of the deep with stunning photography and cutting-edge research on marine ecosystems.",
    coverImage: "/covers/natgeo-oceans.jpg",
    authors: [mockAuthors[7]],
    issn: "0027-9358",
  },
  {
    id: 9,
    type: "magazine",
    title: "Tech Today - AI Edition",
    publicationDate: "2024-02-15",
    pages: 85,
    genre: Genre.SCIENCE,
    description: "Latest trends in artificial intelligence. From large language models to robotics, explore how AI is reshaping industries and everyday life.",
    coverImage: "/covers/tech-today.jpg",
    authors: [mockAuthors[5]],
    issn: "1059-1028",
  },
];

// Mock Physical Copies
export const mockPhysicalCopies: PhysicalCopy[] = [
  { evidenceIdentifier: "550e8400-e29b-41d4-a716-446655440001", titleId: 1, purchaseDate: "2020-01-10", state: PhysicalCopyState.AVAILABLE },
  { evidenceIdentifier: "550e8400-e29b-41d4-a716-446655440002", titleId: 1, purchaseDate: "2020-03-15", state: PhysicalCopyState.AVAILABLE },
  { evidenceIdentifier: "550e8400-e29b-41d4-a716-446655440003", titleId: 2, purchaseDate: "2021-10-05", state: PhysicalCopyState.AVAILABLE },
  { evidenceIdentifier: "550e8400-e29b-41d4-a716-446655440004", titleId: 3, purchaseDate: "2019-06-20", state: PhysicalCopyState.DAMAGED },
  { evidenceIdentifier: "550e8400-e29b-41d4-a716-446655440005", titleId: 4, purchaseDate: "2020-05-12", state: PhysicalCopyState.AVAILABLE },
  { evidenceIdentifier: "550e8400-e29b-41d4-a716-446655440006", titleId: 4, purchaseDate: "2021-02-28", state: PhysicalCopyState.AVAILABLE },
  { evidenceIdentifier: "550e8400-e29b-41d4-a716-446655440007", titleId: 5, purchaseDate: "2016-01-15", state: PhysicalCopyState.AVAILABLE },
  { evidenceIdentifier: "550e8400-e29b-41d4-a716-446655440008", titleId: 6, purchaseDate: "2023-03-10", state: PhysicalCopyState.AVAILABLE },
  { evidenceIdentifier: "550e8400-e29b-41d4-a716-446655440009", titleId: 7, purchaseDate: "2012-05-20", state: PhysicalCopyState.DAMAGED },
  { evidenceIdentifier: "550e8400-e29b-41d4-a716-446655440010", titleId: 8, purchaseDate: "2024-01-15", state: PhysicalCopyState.AVAILABLE },
  { evidenceIdentifier: "550e8400-e29b-41d4-a716-446655440011", titleId: 9, purchaseDate: "2024-03-01", state: PhysicalCopyState.AVAILABLE },
];

// Mock Users
export const mockUsers: User[] = [
  {
    id: 1,
    name: "John",
    surname: "Doe",
    email: "john.doe@example.com",
    passwordHash: "hashedpassword123",
    userBanned: false,
    role: UserRole.CUSTOMER,
  },
  {
    id: 2,
    name: "Alice",
    surname: "Smith",
    email: "alice.smith@example.com",
    passwordHash: "hashedpassword456",
    userBanned: false,
    role: UserRole.CUSTOMER,
  },
  {
    id: 3,
    name: "Bob",
    surname: "Johnson",
    email: "bob.johnson@library.com",
    passwordHash: "hashedpassword789",
    userBanned: false,
    role: UserRole.EMPLOYEE,
  },
  {
    id: 4,
    name: "Sarah",
    surname: "Williams",
    email: "sarah.williams@library.com",
    passwordHash: "hashedpasswordadmin",
    userBanned: false,
    role: UserRole.ADMIN,
  },
];

// Mock Borrows
export const mockBorrows: Borrow[] = [
  {
    id: 1,
    userId: 1,
    copyEvidenceIdentifier: "550e8400-e29b-41d4-a716-446655440003",
    borrowTimeStamp: "2024-01-10T09:30:00",
    borrowState: BorrowState.ACTIVE,
    returnState: null,
    dueDate: "2024-02-10",
  },
  {
    id: 2,
    userId: 1,
    copyEvidenceIdentifier: "550e8400-e29b-41d4-a716-446655440008",
    borrowTimeStamp: "2024-01-20T14:15:00",
    borrowState: BorrowState.ACTIVE,
    returnState: null,
    dueDate: "2024-02-20",
  },
  {
    id: 3,
    userId: 2,
    copyEvidenceIdentifier: "550e8400-e29b-41d4-a716-446655440005",
    borrowTimeStamp: "2024-01-05T11:00:00",
    borrowState: BorrowState.RETURNED,
    returnState: PhysicalCopyState.AVAILABLE,
    dueDate: "2024-02-05",
  },
];

// Mock Reservations
export const mockReservations: Reservation[] = [
  {
    id: 1,
    userId: 1,
    titleId: 2,
    reservationTimeStamp: "2024-01-05T10:00:00",
    state: ReservationState.ACTIVE,
    expiryDate: "2024-01-12T10:00:00",
  },
];

// Mock Fines
export const mockFines: Fine[] = [
  {
    id: 1,
    borrowId: 3,
    amount: 5.0,
    paid: true,
    payDate: "2024-02-06",
    fineType: FineType.LATE_FEE,
    description: "Returned 1 day late",
  },
];

// Mock Reviews - 3 reviews per book (27 total)
export const mockReviews: Review[] = [
  // The Great Adventure (id: 1)
  {
    id: 1,
    userId: 1,
    titleId: 1,
    userName: "John",
    userSurname: "Doe",
    rating: 5,
    comment: "An absolute masterpiece of storytelling! The character development is exceptional and the plot kept me engaged from start to finish. Highly recommend to anyone who loves adventure.",
    createdAt: "2024-01-15T14:30:00",
  },
  {
    id: 2,
    userId: 2,
    titleId: 1,
    userName: "Alice",
    userSurname: "Smith",
    rating: 4,
    comment: "Beautifully written, though the pacing lags a bit in the middle chapters. The ending more than makes up for it with an unexpected twist that left me thinking for days.",
    createdAt: "2024-01-20T09:15:00",
  },
  {
    id: 3,
    userId: 6,
    titleId: 1,
    userName: "Sarah",
    userSurname: "Davis",
    rating: 5,
    comment: "Couldn't put it down! Read the entire book in one weekend. The descriptions of the landscapes are so vivid you feel like you're right there on the journey.",
    createdAt: "2024-02-01T16:45:00",
  },

  // Space Odyssey 3000 (id: 2)
  {
    id: 4,
    userId: 7,
    titleId: 2,
    userName: "Walter",
    userSurname: "Isaacson",
    rating: 5,
    comment: "Incredible worldbuilding that rivals the classics of the genre. The author has created a believable future that feels both alien and familiar.",
    createdAt: "2023-12-10T11:20:00",
  },
  {
    id: 5,
    userId: 1,
    titleId: 2,
    userName: "John",
    userSurname: "Doe",
    rating: 4,
    comment: "Great sci-fi concepts and fascinating AI characters. Some of the technical jargon went over my head, but the emotional core of the story is universal.",
    createdAt: "2024-01-08T13:00:00",
  },
  {
    id: 6,
    userId: 8,
    titleId: 2,
    userName: "Lisa",
    userSurname: "Miller",
    rating: 5,
    comment: "A thrilling ride from page one! The space battles are epic in scope and the philosophical questions about humanity's place in the universe are thought-provoking.",
    createdAt: "2024-01-25T10:30:00",
  },

  // The Missing Key (id: 3)
  {
    id: 7,
    userId: 2,
    titleId: 3,
    userName: "Alice",
    userSurname: "Smith",
    rating: 5,
    comment: "Best mystery I've read all year! The clues are all there but I didn't see the ending coming. Detective Chen is a brilliant protagonist.",
    createdAt: "2024-01-12T15:45:00",
  },
  {
    id: 8,
    userId: 5,
    titleId: 3,
    userName: "Michael",
    userSurname: "Johnson",
    rating: 4,
    comment: "Classic whodunit with modern sensibilities. The pacing is perfect, keeping you guessing until the final reveal. A bit dark for my taste but well executed.",
    createdAt: "2024-01-18T09:30:00",
  },
  {
    id: 9,
    userId: 6,
    titleId: 3,
    userName: "Sarah",
    userSurname: "Davis",
    rating: 5,
    comment: "Loved every minute of this book! The historical elements woven into the mystery add such richness to the story. Can't wait for the sequel!",
    createdAt: "2024-02-05T14:20:00",
  },

  // Love in Paris (id: 4)
  {
    id: 10,
    userId: 1,
    titleId: 4,
    userName: "John",
    userSurname: "Doe",
    rating: 4,
    comment: "Charming and heartwarming. The Paris setting is romantic without being cliché. A perfect weekend read that left me smiling.",
    createdAt: "2024-01-22T11:00:00",
  },
  {
    id: 11,
    userId: 7,
    titleId: 4,
    userName: "Walter",
    userSurname: "Isaacson",
    rating: 5,
    comment: "Beautiful prose that captures the magic of Paris. The characters feel real and their journey from strangers to soulmates is beautifully portrayed.",
    createdAt: "2024-01-28T16:15:00",
  },
  {
    id: 12,
    userId: 2,
    titleId: 4,
    userName: "Alice",
    userSurname: "Smith",
    rating: 4,
    comment: "Sweet romance with depth. Explores themes of timing, fate, and taking chances. Made me want to book a flight to Paris immediately!",
    createdAt: "2024-02-08T10:45:00",
  },

  // World War II Chronicles (id: 5)
  {
    id: 13,
    userId: 3,
    titleId: 5,
    userName: "Robert",
    userSurname: "Brown",
    rating: 5,
    comment: "The definitive work on the subject. The attention to detail and use of primary sources make this an invaluable resource for any history enthusiast.",
    createdAt: "2023-11-15T09:00:00",
  },
  {
    id: 14,
    userId: 1,
    titleId: 5,
    userName: "John",
    userSurname: "Doe",
    rating: 4,
    comment: "Comprehensive and well-researched. At times overwhelming in its detail, but the personal stories interwoven throughout keep it accessible.",
    createdAt: "2024-01-05T13:30:00",
  },
  {
    id: 15,
    userId: 8,
    titleId: 5,
    userName: "Lisa",
    userSurname: "Miller",
    rating: 5,
    comment: "A haunting and important book. The author handles the difficult subject matter with sensitivity while not shying away from harsh truths.",
    createdAt: "2024-01-30T11:20:00",
  },

  // Learning React (id: 6)
  {
    id: 16,
    userId: 6,
    titleId: 6,
    userName: "Sarah",
    userSurname: "Davis",
    rating: 5,
    comment: "Excellent resource for developers at any level. The examples are practical and the explanations of hooks are the clearest I've found.",
    createdAt: "2023-12-20T15:00:00",
  },
  {
    id: 17,
    userId: 2,
    titleId: 6,
    userName: "Alice",
    userSurname: "Smith",
    rating: 4,
    comment: "Great technical content but moves quickly through complex topics. Best suited for those with some programming background.",
    createdAt: "2024-01-14T10:45:00",
  },
  {
    id: 18,
    userId: 1,
    titleId: 6,
    userName: "John",
    userSurname: "Doe",
    rating: 5,
    comment: "As someone transitioning to React, this book was exactly what I needed. The section on state management alone is worth the price.",
    createdAt: "2024-02-02T14:30:00",
  },

  // Steve Jobs Biography (id: 7)
  {
    id: 19,
    userId: 5,
    titleId: 7,
    userName: "Michael",
    userSurname: "Johnson",
    rating: 5,
    comment: "Fascinating insight into one of the most influential figures of our time. Isaacson's access provides details you won't find anywhere else.",
    createdAt: "2023-10-25T11:30:00",
  },
  {
    id: 20,
    userId: 2,
    titleId: 7,
    userName: "Alice",
    userSurname: "Smith",
    rating: 4,
    comment: "Brilliant but flawed subject makes for compelling reading. Jobs was difficult but undeniably visionary. The book doesn't shy away from his complexities.",
    createdAt: "2024-01-10T09:15:00",
  },
  {
    id: 21,
    userId: 8,
    titleId: 7,
    userName: "Lisa",
    userSurname: "Miller",
    rating: 5,
    comment: "More than a tech biography - it's a study in creativity, leadership, and obsession. Changed how I think about product design.",
    createdAt: "2024-01-26T16:00:00",
  },

  // National Geographic Oceans (id: 8)
  {
    id: 22,
    userId: 1,
    titleId: 8,
    userName: "John",
    userSurname: "Doe",
    rating: 5,
    comment: "Breathtaking photography and fascinating articles. Learned so much about deep sea creatures I never knew existed.",
    createdAt: "2024-01-20T12:00:00",
  },
  {
    id: 23,
    userId: 4,
    titleId: 8,
    userName: "Emily",
    userSurname: "Wilson",
    rating: 5,
    comment: "National Geographic never disappoints. The ocean conservation message is important and beautifully presented.",
    createdAt: "2024-01-28T10:30:00",
  },
  {
    id: 24,
    userId: 7,
    titleId: 8,
    userName: "Walter",
    userSurname: "Isaacson",
    rating: 4,
    comment: "Stunning visuals as expected. Some articles are a bit brief but overall a wonderful collection for ocean enthusiasts.",
    createdAt: "2024-02-06T15:45:00",
  },

  // Tech Today AI Edition (id: 9)
  {
    id: 25,
    userId: 6,
    titleId: 9,
    userName: "Sarah",
    userSurname: "Davis",
    rating: 4,
    comment: "Timely and informative coverage of AI developments. The ethics discussion is particularly well-handled.",
    createdAt: "2024-02-10T11:00:00",
  },
  {
    id: 26,
    userId: 1,
    titleId: 9,
    userName: "John",
    userSurname: "Doe",
    rating: 5,
    comment: "Essential reading for anyone interested in technology. The industry insights and expert interviews provide valuable perspective.",
    createdAt: "2024-02-12T14:15:00",
  },
  {
    id: 27,
    userId: 5,
    titleId: 9,
    userName: "Michael",
    userSurname: "Johnson",
    rating: 4,
    comment: "Good coverage of emerging AI trends. Some sections feel a bit technical for general readers but overall accessible.",
    createdAt: "2024-02-14T09:30:00",
  },
];

// Helper functions
export function getTitleById(id: number): Title | undefined {
  return mockTitles.find((t) => t.id === id);
}

export function getCopiesByTitleId(titleId: number): PhysicalCopy[] {
  return mockPhysicalCopies.filter((c) => c.titleId === titleId);
}

export function getActiveBorrowsByUserId(userId: number): Borrow[] {
  return mockBorrows.filter((b) => b.userId === userId && b.borrowState === BorrowState.ACTIVE);
}

export function getAvailableCopiesCount(titleId: number): number {
  const copies = getCopiesByTitleId(titleId);
  const borrowedCopyIds = mockBorrows
    .filter((b) => b.borrowState === BorrowState.ACTIVE)
    .map((b) => b.copyEvidenceIdentifier);
  return copies.filter((c) => !borrowedCopyIds.includes(c.evidenceIdentifier)).length;
}

export function getTotalCopiesCount(titleId: number): number {
  return getCopiesByTitleId(titleId).length;
}

export function isTitleAvailable(titleId: number): boolean {
  return getAvailableCopiesCount(titleId) > 0;
}

export function getUserById(id: number): User | undefined {
  return mockUsers.find((u) => u.id === id);
}

export function getBorrowedCopiesByUser(userId: number): { borrow: Borrow; copy: PhysicalCopy; title: Title }[] {
  const activeBorrows = getActiveBorrowsByUserId(userId);
  return activeBorrows
    .map((borrow) => {
      const copy = mockPhysicalCopies.find((c) => c.evidenceIdentifier === borrow.copyEvidenceIdentifier);
      if (!copy) return null;
      const title = getTitleById(copy.titleId);
      if (!title) return null;
      return { borrow, copy, title };
    })
    .filter((item): item is { borrow: Borrow; copy: PhysicalCopy; title: Title } => item !== null);
}

// Review helper functions
export function getReviewsByTitleId(titleId: number): Review[] {
  return mockReviews.filter((r) => r.titleId === titleId);
}

export function getAverageRating(titleId: number): number {
  const reviews = getReviewsByTitleId(titleId);
  if (reviews.length === 0) return 0;
  const sum = reviews.reduce((acc, r) => acc + r.rating, 0);
  return Math.round((sum / reviews.length) * 10) / 10; // Round to 1 decimal
}

// Reservation helper functions
export function getReservationsByUserId(userId: number): Reservation[] {
  return mockReservations.filter((r) => r.userId === userId);
}

export function getActiveReservationsByUserId(userId: number): Reservation[] {
  return mockReservations.filter(
    (r) => r.userId === userId && r.state === ReservationState.ACTIVE
  );
}

export function hasActiveReservation(userId: number, titleId: number): boolean {
  return mockReservations.some(
    (r) => r.userId === userId && r.titleId === titleId && r.state === ReservationState.ACTIVE
  );
}

export function getUserReservationForTitle(userId: number, titleId: number): Reservation | undefined {
  return mockReservations.find(
    (r) => r.userId === userId && r.titleId === titleId && r.state === ReservationState.ACTIVE
  );
}

export function getPendingReservationsByTitleId(titleId: number): Reservation[] {
  return mockReservations
    .filter((r) => r.titleId === titleId && r.state === ReservationState.ACTIVE)
    .sort((a, b) => new Date(a.reservationTimeStamp).getTime() - new Date(b.reservationTimeStamp).getTime());
}

export function getReservationQueuePosition(titleId: number, userId?: number): number {
  const pendingReservations = getPendingReservationsByTitleId(titleId);
  if (userId) {
    const index = pendingReservations.findIndex((r) => r.userId === userId);
    return index >= 0 ? index + 1 : pendingReservations.length + 1;
  }
  return pendingReservations.length + 1;
}

export function createReservation(userId: number, titleId: number): Reservation {
  // Calculate expiry date (7 days from now)
  const now = new Date();
  const expiryDate = new Date(now);
  expiryDate.setDate(expiryDate.getDate() + 7);

  const newReservation: Reservation = {
    id: Math.max(...mockReservations.map((r) => r.id), 0) + 1,
    userId,
    titleId,
    reservationTimeStamp: now.toISOString(),
    state: ReservationState.ACTIVE,
    expiryDate: expiryDate.toISOString(),
  };

  mockReservations.push(newReservation);
  return newReservation;
}

export function cancelReservation(reservationId: number): boolean {
  const reservation = mockReservations.find((r) => r.id === reservationId);
  if (reservation && reservation.state === ReservationState.ACTIVE) {
    reservation.state = ReservationState.CANCELLED;
    return true;
  }
  return false;
}

export function isReservationExpired(reservation: Reservation): boolean {
  if (!reservation.expiryDate || reservation.state !== ReservationState.ACTIVE) {
    return false;
  }
  return new Date(reservation.expiryDate) < new Date();
}

export function getReservationExpiryDays(reservation: Reservation): number {
  if (!reservation.expiryDate) return 0;
  const expiry = new Date(reservation.expiryDate);
  const now = new Date();
  const diffTime = expiry.getTime() - now.getTime();
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  return Math.max(0, diffDays);
}

// Check and update expired reservations (call this periodically)
export function updateExpiredReservations(): boolean {
  let updated = false;
  mockReservations.forEach((r) => {
    if (r.state === ReservationState.ACTIVE && isReservationExpired(r)) {
      r.state = ReservationState.EXPIRED;
      updated = true;
    }
  });
  return updated;
}
