export interface User {
  id: string;
  email?: string;
  firstName: string;
  lastName: string;
  nickname?: string;
  avatarUrl?: string;
  bio?: string;
  studentId?: string;
  faculty?: string;
  yearOfStudy?: number;
  isVerified: boolean;
  isAdmin: boolean;
  points: number;
  roomId?: string;
  createdAt: string;
  updatedAt: string;
}

export interface LoginDto {
  email: string;
  password: string;
}

export interface RegisterDto {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  nickname?: string;
}

export interface AuthResponse {
  token: string;
  refreshToken: string;
  user?: User;
}

export interface Campus {
  id: string;
  name: string;
  description?: string;
  latitude?: number;
  longitude?: number;
  imageUrl?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Dorm {
  id: string;
  name: string;
  address?: string;
  description?: string;
  latitude?: number;
  longitude?: number;
  imageUrl?: string;
  campusId: string;
  createdAt: string;
  updatedAt: string;
}

export interface Floor {
  id: string;
  number: number;
  description?: string;
  dormId: string;
  createdAt: string;
  updatedAt: string;
}

export interface Module {
  id: string;
  name: string;
  description?: string;
  floorId: string;
  createdAt: string;
  updatedAt: string;
}

export interface Room {
  id: string;
  number: string;
  capacity: number;
  moduleId: string;
  createdAt: string;
  updatedAt: string;
}

export interface HierarchyRoom {
  id: string;
  number: string;
  capacity: number;
  _count?: { residents: number };
}

export interface HierarchyModule {
  id: string;
  name: string;
  rooms: HierarchyRoom[];
}

export interface HierarchyFloor {
  id: string;
  number: number;
  modules: HierarchyModule[];
}

export interface HierarchyDorm {
  id: string;
  name: string;
  address?: string;
  floors: HierarchyFloor[];
}

export interface HierarchyCampus {
  id: string;
  name: string;
  description?: string;
  dorms: HierarchyDorm[];
}

export type PostType =
  | "ANNOUNCEMENT"
  | "NOTICE"
  | "QUESTION"
  | "WARNING"
  | "SOCIAL"
  | "SERVICE";
export type PostScope = "CAMPUS" | "DORM" | "FLOOR" | "MODULE";

export interface Post {
  id: string;
  title: string;
  content: string;
  type: PostType;
  scope: PostScope;
  isPinned: boolean;
  isAnonymous: boolean;
  imageUrls: string[];
  authorId: string;
  campusId?: string;
  dormId?: string;
  floorId?: string;
  moduleId?: string;
  createdAt: string;
  updatedAt: string;
  author?: User;
  comments?: Comment[];
  reactions?: Reaction[];
  dorm?: Dorm;
  floor?: Floor;
  module?: Module;
  campus?: Campus;
  _count?: {
    comments: number;
    reactions: number;
  };
}

export interface CreatePostDto {
  title: string;
  content: string;
  type?: PostType;
  scope: PostScope;
  isAnonymous?: boolean;
  imageUrls?: string[];
  campusId?: string;
  dormId?: string;
  floorId?: string;
  moduleId?: string;
}

export interface Comment {
  id: string;
  content: string;
  isAnonymous: boolean;
  authorId: string;
  postId: string;
  parentId?: string;
  createdAt: string;
  updatedAt: string;
  author?: User;
}

export type ReactionType = "LIKE" | "LOVE" | "HAHA" | "WOW" | "SAD" | "ANGRY";

export interface Reaction {
  id: string;
  type: ReactionType;
  userId: string;
  postId: string;
  createdAt: string;
}

export type EventScope = "CAMPUS" | "DORM" | "FLOOR" | "MODULE";
export type EventCategory =
  | "PARTY"
  | "STUDY"
  | "SPORTS"
  | "CULTURAL"
  | "MEETING"
  | "OTHER";
export type AttendeeStatus = "GOING" | "INTERESTED" | "NOT_GOING";

export interface Event {
  id: string;
  title: string;
  description: string;
  scope: EventScope;
  startTime: string;
  endTime?: string;
  location?: string;
  maxAttendees?: number;
  isPublic: boolean;
  imageUrl?: string;
  creatorId: string;
  organizerId?: string;
  campusId?: string;
  dormId?: string;
  floorId?: string;
  moduleId?: string;
  createdAt: string;
  updatedAt: string;
  creator?: User;
  organizer?: User;
  attendees?: EventAttendee[];
  _count?: {
    attendees: number;
  };
}

export interface EventAttendee {
  id: string;
  status: AttendeeStatus;
  userId: string;
  eventId: string;
  user?: User;
  firstName?: string;
  lastName?: string;
  nickname?: string;
  avatarUrl?: string;
}

export interface CreateEventDto {
  title: string;
  description: string;
  scope: EventScope;
  startTime: string;
  endTime?: string;
  location?: string;
  maxAttendees?: number;
  isPublic?: boolean;
  imageUrl?: string;
  campusId?: string;
  dormId?: string;
  floorId?: string;
  moduleId?: string;
}

export type ItemCondition = "NEW" | "LIKE_NEW" | "GOOD" | "FAIR" | "POOR";
export type ItemCategory =
  | "ELECTRONICS"
  | "FURNITURE"
  | "BOOKS"
  | "CLOTHING"
  | "FOOD"
  | "SERVICES"
  | "OTHER";
export type ItemStatus = "AVAILABLE" | "RESERVED" | "SOLD";

export interface MarketItem {
  id: string;
  title: string;
  description: string;
  price?: number;
  isFree: boolean;
  condition: ItemCondition;
  category: ItemCategory;
  status: ItemStatus;
  imageUrls: string[];
  sellerId: string;
  campusId?: string;
  dormId?: string;
  floorId?: string;
  createdAt: string;
  updatedAt: string;
  seller?: User;
  campus?: Campus;
  dorm?: Dorm;
}

export interface CreateMarketItemDto {
  title: string;
  description: string;
  price?: number;
  isFree?: boolean;
  condition?: ItemCondition;
  category?: ItemCategory;
  imageUrls?: string[];
  campusId?: string;
  dormId?: string;
  floorId?: string;
  status?: ItemStatus;
}

export interface LeaderboardEntry {
  rank: number;
  userId: string;
  firstName: string;
  lastName: string;
  nickname?: string;
  avatarUrl?: string;
  points: number;
}

export interface UserStats {
  totalPoints: number;
  postsCount: number;
  eventsCreated: number;
  eventsAttended: number;
  marketItemsSold: number;
  commentsCount: number;
}

export interface PointLog {
  id: string;
  points: number;
  reason: string;
  userId: string;
  createdAt: string;
}

export interface ChatRoom {
  id: string;
  name?: string;
  isGroup: boolean;
  createdAt: string;
  participants?: ChatParticipant[];
  messages?: Message[];
  lastMessage?: string;
  unreadCount?: number;
}

export interface ChatParticipant {
  id: string;
  userId: string;
  chatRoomId: string;
  user?: User;
}

export interface Message {
  id: string;
  content: string;
  senderId: string;
  receiverId?: string;
  chatRoomId?: string;
  isRead: boolean;
  createdAt: string;
  sender?: User;
}

export interface FeedQueryDto {
  scope?: PostScope;
  campusId?: string;
  dormId?: string;
  floorId?: string;
  moduleId?: string;
  type?: PostType;
  page?: number;
  limit?: number;
}

export interface EventQueryDto {
  scope?: EventScope;
  campusId?: string;
  dormId?: string;
  floorId?: string;
  moduleId?: string;
  startDate?: string;
  endDate?: string;
  upcoming?: boolean;
  limit?: number;
}

export interface MarketQueryDto {
  campusId?: string;
  dormId?: string;
  category?: ItemCategory;
  condition?: ItemCondition;
  status?: "AVAILABLE" | "RESERVED" | "SOLD";
  minPrice?: number;
  maxPrice?: number;
  isFree?: boolean;
  page?: number;
  limit?: number;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export type NotificationType =
  | "NEW_COMMENT"
  | "NEW_REACTION"
  | "NEW_MESSAGE"
  | "EVENT_REMINDER"
  | "ITEM_INQUIRY"
  | "ANNOUNCEMENT"
  | "POINTS_EARNED"
  | "SYSTEM";

export interface Notification {
  id: string;
  type: NotificationType;
  title: string;
  message: string;
  data?: Record<string, unknown>;
  isRead: boolean;
  userId: string;
  createdAt: string;
}

export type ChoreFrequency =
  | "DAILY"
  | "WEEKLY"
  | "BIWEEKLY"
  | "MONTHLY"
  | "CUSTOM";
export type ChoreStatus = "PENDING" | "COMPLETED" | "SKIPPED" | "OVERDUE";

export interface Chore {
  id: string;
  name: string;
  description?: string;
  frequency: ChoreFrequency;
  customDays?: number;
  points: number;
  isActive: boolean;
  moduleId: string;
  createdById: string;
  createdAt: string;
  updatedAt: string;
  module?: Module;
  createdBy?: User;
  assignments?: ChoreAssignment[];
  logs?: ChoreLog[];
  _count?: {
    assignments: number;
    logs: number;
  };
}

export interface ChoreAssignment {
  id: string;
  choreId: string;
  userId: string;
  startDate: string;
  endDate?: string;
  order: number;
  createdAt: string;
  chore?: Chore;
  user?: User;
}

export interface ChoreLog {
  id: string;
  choreId: string;
  userId: string;
  status: ChoreStatus;
  scheduledAt: string;
  completedAt?: string;
  notes?: string;
  createdAt: string;
  chore?: Chore;
  user?: User;
}

export interface ModuleMessage {
  id: string;
  content: string;
  isAnonymous: boolean;
  moduleId: string;
  authorId: string;
  parentId?: string;
  createdAt: string;
  updatedAt: string;
  module?: Module;
  author?: User;
  parent?: ModuleMessage;
  replies?: ModuleMessage[];
}

export interface CreateChoreDto {
  name: string;
  description?: string;
  frequency?: ChoreFrequency;
  customDays?: number;
  points?: number;
  moduleId: string;
  assignedUserIds?: string[];
}

export interface UpdateChoreDto {
  name?: string;
  description?: string;
  frequency?: ChoreFrequency;
  customDays?: number;
  points?: number;
  isActive?: boolean;
}

export interface AssignChoreDto {
  userId: string;
  startDate?: string;
  endDate?: string;
  order?: number;
}

export interface LogChoreDto {
  status: ChoreStatus;
  scheduledAt?: string;
  notes?: string;
}

export interface CreateModuleMessageDto {
  content: string;
  isAnonymous?: boolean;
  moduleId: string;
}

export interface ChoreQueryDto {
  moduleId?: string;
  isActive?: boolean;
}

export interface ShoppingList {
  id: string;
  moduleId: string;
  name: string;
  description?: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  module?: Module;
  items?: ShoppingItem[];
  purchases?: ShoppingPurchase[];
  _count?: {
    items: number;
    purchases: number;
  };
}

export interface ShoppingItem {
  id: string;
  shoppingListId: string;
  name: string;
  quantity: number;
  unit?: string;
  estimatedPrice?: number;
  category?: string;
  notes?: string;
  isPurchased: boolean;
  addedById: string;
  purchasedById?: string;
  purchasedAt?: string;
  createdAt: string;
  updatedAt: string;
  shoppingList?: ShoppingList;
  addedBy?: User;
  purchasedBy?: User;
}

export interface ShoppingRotation {
  id: string;
  moduleId: string;
  userId: string;
  order: number;
  isCurrentTurn: boolean;
  createdAt: string;
  updatedAt: string;
  module?: Module;
  user?: User;
}

export interface ShoppingPurchase {
  id: string;
  shoppingListId: string;
  purchasedById: string;
  totalAmount: number;
  receiptUrl?: string;
  notes?: string;
  purchasedAt: string;
  createdAt: string;
  shoppingList?: ShoppingList;
  purchasedBy?: User;
}

export interface CreateShoppingListDto {
  moduleId: string;
  name: string;
  description?: string;
}

export interface UpdateShoppingListDto {
  name?: string;
  description?: string;
  isActive?: boolean;
}

export interface CreateShoppingItemDto {
  shoppingListId: string;
  name: string;
  quantity?: number;
  unit?: string;
  estimatedPrice?: number;
  category?: string;
  notes?: string;
}

export interface UpdateShoppingItemDto {
  name?: string;
  quantity?: number;
  unit?: string;
  estimatedPrice?: number;
  category?: string;
  notes?: string;
  isPurchased?: boolean;
}

export interface CreateShoppingRotationDto {
  moduleId: string;
  userIds: string[];
}

export interface CreateShoppingPurchaseDto {
  shoppingListId: string;
  totalAmount: number;
  receiptUrl?: string;
  notes?: string;
  itemIds?: string[];
}

export interface ShoppingListQueryDto {
  moduleId?: string;
  isActive?: boolean;
}

export type ExpenseCategory =
  | "RENT"
  | "UTILITIES"
  | "GROCERIES"
  | "HOUSEHOLD"
  | "ENTERTAINMENT"
  | "TRANSPORT"
  | "FOOD_DELIVERY"
  | "INTERNET"
  | "SUBSCRIPTIONS"
  | "OTHER";

export type ExpenseType = "PERSONAL" | "SHARED";

export interface Expense {
  id: string;
  moduleId: string;
  paidById: string;
  amount: number;
  title: string;
  category: ExpenseCategory;
  type: ExpenseType;
  date: string;
  receipt?: string;
  createdAt: string;
  updatedAt: string;
  module?: Module;
  paidBy?: User;
  splits?: ExpenseSplit[];
  _count?: {
    splits: number;
  };
}

export interface ExpenseSplit {
  id: string;
  expenseId: string;
  userId: string;
  amount: number;
  percentage?: number;
  isPaid: boolean;
  paidAt?: string;
  createdAt: string;
  expense?: Expense;
  user?: User;
}

export interface Budget {
  id: string;
  moduleId: string;
  category: ExpenseCategory;
  monthlyLimit: number;
  month: number;
  year: number;
  createdAt: string;
  updatedAt: string;
  module?: Module;
}

export interface Settlement {
  id: string;
  moduleId: string;
  fromUserId: string;
  toUserId: string;
  amount: number;
  notes?: string;
  isPaid: boolean;
  paidAt?: string;
  paymentMethod?: string;
  createdAt: string;
  updatedAt: string;
  module?: Module;
  fromUser?: User;
  toUser?: User;
}

export interface ExpenseSplitDto {
  userId: string;
  amount: number;
  percentage?: number;
}

export interface CreateExpenseDto {
  moduleId: string;
  amount: number;
  description: string;
  category: ExpenseCategory;
  type?: ExpenseType;
  date?: string;
  receiptUrl?: string;
  splits?: ExpenseSplitDto[];
  splitEvenly?: boolean;
}

export interface UpdateExpenseDto {
  amount?: number;
  description?: string;
  category?: ExpenseCategory;
  type?: ExpenseType;
  date?: string;
  receiptUrl?: string;
}

export interface CreateBudgetDto {
  moduleId: string;
  category: ExpenseCategory;
  monthlyLimit: number;
  month?: number;
  year?: number;
}

export interface UpdateBudgetDto {
  monthlyLimit?: number;
}

export interface CreateSettlementDto {
  moduleId: string;
  fromUserId: string;
  toUserId: string;
  amount: number;
  notes?: string;
}

export interface MarkSettlementPaidDto {
  isPaid: boolean;
  paymentMethod?: string;
}

export interface ExpenseQueryDto {
  moduleId?: string;
  paidById?: string;
  category?: ExpenseCategory;
  type?: ExpenseType;
  startDate?: string;
  endDate?: string;
}

export interface BalanceQueryDto {
  moduleId: string;
  startDate?: string;
  endDate?: string;
}

export interface UserBalance {
  userId: string;
  user?: User;
  totalPaid: number;
  totalOwed: number;
  balance: number;
}

export interface SettlementSuggestion {
  fromUserId: string;
  toUserId: string;
  amount: number;
  fromUser?: User;
  toUser?: User;
}

export type InvoiceStatus =
  | "DRAFT"
  | "SENT"
  | "PARTIALLY_PAID"
  | "PAID"
  | "OVERDUE"
  | "CANCELLED";

export interface Invoice {
  id: string;
  invoiceNumber: string;
  moduleId: string;
  fromUserId: string;
  toUserId: string;
  title?: string;
  description?: string;
  totalAmount: number;
  paidAmount: number;
  status: InvoiceStatus;
  dueDate?: string;
  sentAt?: string;
  paidAt?: string;
  createdAt: string;
  updatedAt: string;
  module?: Module;
  fromUser?: User;
  toUser?: User;
  items?: InvoiceItem[];
  payments?: InvoicePayment[];
  _count?: {
    items: number;
    payments: number;
  };
}

export interface InvoiceItem {
  id: string;
  invoiceId: string;
  description: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
  createdAt: string;
  invoice?: Invoice;
}

export interface InvoicePayment {
  id: string;
  invoiceId: string;
  paidById: string;
  amount: number;
  paymentMethod?: string;
  notes?: string;
  transactionId?: string;
  paidAt: string;
  createdAt: string;
  invoice?: Invoice;
  paidBy?: User;
}

export interface CreateInvoiceItemDto {
  description: string;
  quantity: number;
  unitPrice: number;
}

export interface UpdateInvoiceItemDto {
  description?: string;
  quantity?: number;
  unitPrice?: number;
}

export interface CreateInvoiceDto {
  moduleId: string;
  toUserId: string;
  title?: string;
  description?: string;
  dueDate?: string;
  items: CreateInvoiceItemDto[];
}

export interface UpdateInvoiceDto {
  title?: string;
  description?: string;
  dueDate?: string;
  status?: InvoiceStatus;
}

export interface CreateInvoicePaymentDto {
  invoiceId: string;
  amount: number;
  paymentMethod?: string;
  notes?: string;
  transactionId?: string;
}

export interface InvoiceQueryDto {
  moduleId?: string;
  fromUserId?: string;
  toUserId?: string;
  status?: InvoiceStatus;
}

export interface GenerateInvoiceFromExpensesDto {
  moduleId: string;
  toUserId: string;
  startDate?: string;
  endDate?: string;
  dueDate?: string;
}

export type ServiceCategory =
  | "TUTORING"
  | "REPAIR"
  | "CLEANING"
  | "COOKING"
  | "IT_HELP"
  | "TRANSPORT"
  | "OTHER";

export type ServiceAvailability = "AVAILABLE" | "BUSY" | "OFFLINE";
export type BookingStatus = "PENDING" | "CONFIRMED" | "CANCELLED" | "COMPLETED";

export interface ServiceProvider {
  id: string;
  userId: string;
  bio?: string;
  skills: string[];
  availability: ServiceAvailability;
  avgRating: number;
  totalReviews: number;
  createdAt: string;
  user?: User;
  listings?: ServiceListing[];
}

export interface ServiceListing {
  id: string;
  title: string;
  description: string;
  category: ServiceCategory;
  price?: number;
  priceUnit?: string;
  isActive: boolean;
  providerId: string;
  createdAt: string;
  updatedAt: string;
  provider?: ServiceProvider;
}

export interface ServiceBooking {
  id: string;
  listingId: string;
  clientId: string;
  providerId: string;
  scheduledDate: string;
  duration?: number;
  message?: string;
  status: BookingStatus;
  createdAt: string;
  listing?: ServiceListing;
  client?: User;
  provider?: ServiceProvider;
}

export interface ServiceReview {
  id: string;
  bookingId: string;
  rating: number;
  comment?: string;
  createdAt: string;
  reviewer?: User;
}

export interface CreateServiceProviderDto {
  bio?: string;
  skills?: string[];
}

export interface CreateServiceListingDto {
  title: string;
  description: string;
  category: ServiceCategory;
  price?: number;
  priceUnit?: string;
}

export interface UpdateServiceListingDto {
  title?: string;
  description?: string;
  category?: ServiceCategory;
  price?: number;
  priceUnit?: string;
  isActive?: boolean;
}

export interface CreateServiceBookingDto {
  listingId: string;
  scheduledDate: string;
  duration?: number;
  message?: string;
}

export interface ServiceListingQueryDto {
  category?: ServiceCategory;
  providerId?: string;
  search?: string;
  minPrice?: number;
  maxPrice?: number;
  cursor?: string;
  limit?: number;
}

export type FoodCategory =
  | "PREPARED"
  | "FRESH"
  | "PACKAGED"
  | "DRINKS"
  | "SNACKS"
  | "OTHER";
export type FoodStatus = "AVAILABLE" | "RESERVED" | "TAKEN" | "EXPIRED";

export interface SharedFood {
  id: string;
  title: string;
  description?: string;
  category: FoodCategory;
  quantity: string;
  expiresAt?: string;
  pickupLocation: string;
  imageUrls: string[];
  status: FoodStatus;
  donorId: string;
  reservedById?: string;
  createdAt: string;
  updatedAt: string;
  donor?: User;
  reservedBy?: User;
}

export interface CreateSharedFoodDto {
  title: string;
  description?: string;
  category: FoodCategory;
  quantity: string;
  expiresAt?: string;
  pickupLocation: string;
  imageUrls?: string[];
}

export interface UpdateSharedFoodDto {
  title?: string;
  description?: string;
  category?: FoodCategory;
  quantity?: string;
  expiresAt?: string;
  pickupLocation?: string;
  status?: FoodStatus;
}

export interface SharedFoodQueryDto {
  category?: FoodCategory;
  status?: FoodStatus;
  search?: string;
  cursor?: string;
  limit?: number;
}

export type IssueCategory =
  | "MAINTENANCE"
  | "NOISE"
  | "CLEANLINESS"
  | "SAFETY"
  | "FACILITIES"
  | "OTHER";
export type IssueStatus = "OPEN" | "IN_PROGRESS" | "RESOLVED" | "CLOSED";
export type IssuePriority = "LOW" | "MEDIUM" | "HIGH" | "URGENT";

export interface Issue {
  id: string;
  title: string;
  description: string;
  category: IssueCategory;
  status: IssueStatus;
  priority: IssuePriority;
  location?: string;
  imageUrls: string[];
  upvotes: number;
  campusId?: string;
  dormId?: string;
  floorId?: string;
  moduleId?: string;
  reporterId: string;
  createdAt: string;
  updatedAt: string;
  reporter?: User;
  comments?: IssueComment[];
  _count?: { comments: number; votes: number };
}

export interface IssueComment {
  id: string;
  content: string;
  issueId: string;
  authorId: string;
  createdAt: string;
  author?: User;
}

export interface CreateIssueDto {
  title: string;
  description: string;
  category: IssueCategory;
  priority?: IssuePriority;
  location?: string;
  imageUrls?: string[];
  campusId?: string;
  dormId?: string;
  floorId?: string;
  moduleId?: string;
}

export interface UpdateIssueDto {
  title?: string;
  description?: string;
  category?: IssueCategory;
  priority?: IssuePriority;
  location?: string;
  status?: IssueStatus;
}

export interface IssueQueryDto {
  category?: IssueCategory;
  status?: IssueStatus;
  priority?: IssuePriority;
  campusId?: string;
  dormId?: string;
  search?: string;
  cursor?: string;
  limit?: number;
}

export type ReviewTargetType = "CAMPUS" | "DORM" | "FLOOR" | "MODULE";

export interface LocationReview {
  id: string;
  targetType: ReviewTargetType;
  targetId: string;
  rating: number;
  title?: string;
  content?: string;
  pros: string[];
  cons: string[];
  authorId: string;
  createdAt: string;
  updatedAt: string;
  author?: User;
}

export interface LocationWish {
  id: string;
  targetType: ReviewTargetType;
  targetId: string;
  title: string;
  description?: string;
  category?: string;
  upvotes: number;
  authorId: string;
  createdAt: string;
  author?: User;
}

export interface CreateReviewDto {
  targetType: ReviewTargetType;
  targetId: string;
  rating: number;
  title?: string;
  content?: string;
  pros?: string[];
  cons?: string[];
}

export interface CreateWishDto {
  targetType: ReviewTargetType;
  targetId: string;
  title: string;
  description?: string;
  category?: string;
}

export interface ReviewQueryDto {
  targetType?: ReviewTargetType;
  targetId?: string;
  minRating?: number;
  cursor?: string;
  limit?: number;
}

export type GroupCategory =
  | "SOCIAL"
  | "STUDY"
  | "HOBBY"
  | "SPORTS"
  | "GAMING"
  | "MUSIC"
  | "ART"
  | "FOOD"
  | "TRAVEL"
  | "OTHER";
export type GroupRole = "ADMIN" | "MODERATOR" | "MEMBER";

export interface CommunityGroup {
  id: string;
  name: string;
  description?: string;
  category: GroupCategory;
  imageUrl?: string;
  isPrivate: boolean;
  campusId?: string;
  dormId?: string;
  creatorId: string;
  createdAt: string;
  creator?: User;
  members?: GroupMember[];
  _count?: { members: number; messages: number; events: number };
}

export interface GroupMember {
  id: string;
  groupId: string;
  userId: string;
  role: GroupRole;
  joinedAt: string;
  user?: User;
}

export interface GroupMessage {
  id: string;
  content: string;
  imageUrl?: string;
  groupId: string;
  authorId: string;
  createdAt: string;
  author?: User;
}

export interface GroupEvent {
  id: string;
  title: string;
  description?: string;
  startTime: string;
  endTime?: string;
  location?: string;
  maxAttendees?: number;
  groupId: string;
  creatorId: string;
  createdAt: string;
  creator?: User;
  attendees?: GroupEventAttendee[];
  _count?: { attendees: number };
}

export interface GroupEventAttendee {
  id: string;
  eventId: string;
  userId: string;
  status: string;
  user?: User;
}

export interface CreateGroupDto {
  name: string;
  description?: string;
  category: GroupCategory;
  imageUrl?: string;
  isPrivate?: boolean;
  campusId?: string;
  dormId?: string;
}

export interface UpdateGroupDto {
  name?: string;
  description?: string;
  category?: GroupCategory;
  imageUrl?: string;
  isPrivate?: boolean;
}

export interface CreateGroupMessageDto {
  content: string;
  imageUrls?: string[];
}

export interface CreateGroupEventDto {
  title: string;
  description?: string;
  startTime: string;
  endTime?: string;
  location?: string;
  maxAttendees?: number;
}

export interface GroupQueryDto {
  category?: GroupCategory;
  joinedOnly?: boolean;
  campusId?: string;
  dormId?: string;
  search?: string;
  cursor?: string;
  limit?: number;
}

export type AlertType =
  | "TICKET_CHECK"
  | "PARKING_CHECK"
  | "SPEED_CAMERA"
  | "POLICE"
  | "ROAD_BLOCK"
  | "ACCIDENT"
  | "WEATHER"
  | "OTHER";
export type AlertStatus = "ACTIVE" | "EXPIRED" | "UNVERIFIED";

export interface LocalAlert {
  id: string;
  type: AlertType;
  title: string;
  description?: string;
  location: string;
  latitude?: number;
  longitude?: number;
  status: AlertStatus;
  expiresAt?: string;
  authorId: string;
  createdAt: string;
  author?: User;
  verifications?: { isValid: boolean }[];
  verifiedCount?: number;
  disputedCount?: number;
  _count?: { verifications: number };
}

export interface AlertVerification {
  id: string;
  alertId: string;
  userId: string;
  isValid: boolean;
  createdAt: string;
}

export interface CreateAlertDto {
  type: AlertType;
  title: string;
  description?: string;
  location: string;
  latitude?: number;
  longitude?: number;
  expiresAt?: string;
}

export interface UpdateAlertDto {
  title?: string;
  description?: string;
  location?: string;
  latitude?: number;
  longitude?: number;
  expiresAt?: string;
  status?: AlertStatus;
}

export interface AlertQueryDto {
  type?: AlertType;
  status?: AlertStatus;
  includeExpired?: boolean;
  cursor?: string;
  limit?: number;
}
