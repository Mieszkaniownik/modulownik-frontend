// eslint-disable-next-line @typescript-eslint/no-restricted-imports
import axios from "axios";
// eslint-disable-next-line @typescript-eslint/no-restricted-imports
import type { AxiosRequestConfig } from "axios";

import type {
  AssignChoreDto,
  AuthResponse,
  BalanceQueryDto,
  Budget,
  Campus,
  ChatRoom,
  Chore,
  ChoreAssignment,
  ChoreLog,
  ChoreQueryDto,
  CreateBudgetDto,
  CreateChoreDto,
  CreateEventDto,
  CreateExpenseDto,
  CreateInvoiceDto,
  CreateInvoicePaymentDto,
  CreateMarketItemDto,
  CreateModuleMessageDto,
  CreatePostDto,
  CreateSettlementDto,
  CreateShoppingItemDto,
  CreateShoppingListDto,
  CreateShoppingPurchaseDto,
  CreateShoppingRotationDto,
  Dorm,
  Event,
  EventQueryDto,
  Expense,
  ExpenseQueryDto,
  FeedQueryDto,
  Floor,
  GenerateInvoiceFromExpensesDto,
  Invoice,
  InvoiceItem,
  InvoicePayment,
  InvoiceQueryDto,
  LeaderboardEntry,
  LogChoreDto,
  LoginDto,
  MarkSettlementPaidDto,
  MarketItem,
  MarketQueryDto,
  Message,
  Module,
  ModuleMessage,
  Notification,
  PointLog,
  Post,
  RegisterDto,
  Room,
  Settlement,
  SettlementSuggestion,
  ShoppingItem,
  ShoppingList,
  ShoppingListQueryDto,
  ShoppingPurchase,
  ShoppingRotation,
  UpdateBudgetDto,
  UpdateChoreDto,
  UpdateExpenseDto,
  UpdateInvoiceDto,
  UpdateInvoiceItemDto,
  UpdateShoppingItemDto,
  UpdateShoppingListDto,
  User,
  UserBalance,
  UserStats,
} from "../types";

const API_BASE_URL: string =
  (import.meta.env.VITE_API_URL as string | undefined) ??
  "http://localhost:3000/api";

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("access_token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

type RetryableConfig = AxiosRequestConfig & { _retry?: boolean };

let refreshInFlight: Promise<string | null> | null = null;

async function refreshAccessToken(): Promise<string | null> {
  const refreshToken = localStorage.getItem("refresh_token");
  if (!refreshToken) {
    return null;
  }
  try {
    const response = await axios.post<{
      token: string;
      refreshToken: string;
    }>(`${API_BASE_URL}/auth/refresh`, { refreshToken });
    localStorage.setItem("access_token", response.data.token);
    localStorage.setItem("refresh_token", response.data.refreshToken);
    return response.data.token;
  } catch {
    localStorage.removeItem("access_token");
    localStorage.removeItem("refresh_token");
    return null;
  }
}

async function getRefreshedToken(): Promise<string | null> {
  refreshInFlight ??= refreshAccessToken().finally(() => {
    refreshInFlight = null;
  });
  return refreshInFlight;
}

const AUTH_ENDPOINT =
  /\/auth\/(login|register|refresh|logout|verify-email|forgot-password|reset-password|resend-verification)/;

api.interceptors.response.use(
  (response) => response,
  async (error: unknown) => {
    const axiosError = error as {
      config?: RetryableConfig;
      response?: { status?: number };
    };
    const original = axiosError.config;
    const status = axiosError.response?.status;
    const url = original?.url ?? "";

    if (
      status === 401 &&
      original &&
      !original._retry &&
      !AUTH_ENDPOINT.test(url)
    ) {
      original._retry = true;
      const newToken = await getRefreshedToken();
      if (newToken) {
        return api.request(original);
      }
      const loginPath = `${import.meta.env.BASE_URL}login`;
      if (!window.location.pathname.endsWith("/login")) {
        window.location.assign(loginPath);
      }
    }

    throw error;
  },
);

export const authApi = {
  login: async (data: LoginDto): Promise<AuthResponse> => {
    const response = await api.post("/auth/login", data);
    return response.data;
  },

  register: async (data: RegisterDto): Promise<{ message: string }> => {
    const response = await api.post("/auth/register", data);
    return response.data;
  },

  verifyEmail: async (token: string): Promise<AuthResponse> => {
    const response = await api.post("/auth/verify-email", { token });
    return response.data;
  },

  resendVerification: async (email: string): Promise<{ message: string }> => {
    const response = await api.post("/auth/resend-verification", { email });
    return response.data;
  },

  forgotPassword: async (email: string): Promise<{ message: string }> => {
    const response = await api.post("/auth/forgot-password", { email });
    return response.data;
  },

  resetPassword: async (
    token: string,
    password: string,
  ): Promise<{ message: string }> => {
    const response = await api.post("/auth/reset-password", {
      token,
      password,
    });
    return response.data;
  },

  getMe: async (): Promise<User> => {
    const response = await api.get("/auth/me");
    return response.data;
  },

  logout: async (): Promise<void> => {
    const refreshToken = localStorage.getItem("refresh_token");
    if (!refreshToken) {
      return;
    }
    try {
      await api.post("/auth/logout", { refreshToken });
    } catch {
    }
  },
};

export const accountApi = {
  exportData: async (): Promise<unknown> => {
    const response = await api.get("/account/export");
    return response.data;
  },

  deleteAccount: async (): Promise<void> => {
    await api.delete("/account");
  },
};

export interface AdminStats {
  users: number;
  posts: number;
  marketItems: number;
  pendingReports: number;
}

export interface AdminUser {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  nickname?: string | null;
  isAdmin: boolean;
  isBanned: boolean;
  isVerified: boolean;
  createdAt: string;
}

export interface AdminReport {
  id: string;
  reason: string;
  description?: string | null;
  status: string;
  createdAt: string;
  author?: AdminUser;
  reportedUser?: AdminUser | null;
  post?: { id: string; title?: string; content?: string } | null;
  comment?: { id: string; content: string } | null;
  message?: { id: string; content: string } | null;
}

export const adminApi = {
  getStats: async (): Promise<AdminStats> => {
    const response = await api.get("/admin/stats");
    return response.data;
  },

  listUsers: async (
    search?: string,
  ): Promise<{ items: AdminUser[]; total: number }> => {
    const response = await api.get("/admin/users", { params: { search } });
    return response.data;
  },

  setBan: async (userId: string, banned: boolean): Promise<AdminUser> => {
    const response = await api.patch(`/admin/users/${userId}/ban`, { banned });
    return response.data;
  },

  listReports: async (status?: string): Promise<AdminReport[]> => {
    const response = await api.get("/admin/reports", { params: { status } });
    return response.data;
  },

  updateReport: async (id: string, status: string): Promise<unknown> => {
    const response = await api.patch(`/admin/reports/${id}`, { status });
    return response.data;
  },

  deletePost: async (id: string): Promise<void> => {
    await api.delete(`/admin/posts/${id}`);
  },

  deleteComment: async (id: string): Promise<void> => {
    await api.delete(`/admin/comments/${id}`);
  },

  deleteMessage: async (id: string): Promise<void> => {
    await api.delete(`/admin/messages/${id}`);
  },

  deleteMarketItem: async (id: string): Promise<void> => {
    await api.delete(`/admin/market-items/${id}`);
  },
};

export const reportsApi = {
  create: async (data: {
    reason: string;
    description?: string;
    reportedUserId?: string;
    postId?: string;
    commentId?: string;
    messageId?: string;
  }): Promise<unknown> => {
    const response = await api.post("/reports", data);
    return response.data;
  },
};

export const blocksApi = {
  list: async (): Promise<
    {
      id: string;
      firstName: string;
      lastName: string;
      nickname?: string | null;
    }[]
  > => {
    const response = await api.get("/blocks");
    return response.data;
  },

  block: async (userId: string): Promise<unknown> => {
    const response = await api.post(`/blocks/${userId}`);
    return response.data;
  },

  unblock: async (userId: string): Promise<unknown> => {
    const response = await api.delete(`/blocks/${userId}`);
    return response.data;
  },
};

export interface UploadResponse {
  filename: string;
  url: string;
  originalName?: string;
  size?: number;
  mimetype?: string;
}

export interface MultiUploadResponse {
  files: { filename: string; url: string }[];
  count: number;
}

export const uploadApi = {
  uploadSingle: async (file: File): Promise<UploadResponse> => {
    const formData = new FormData();
    formData.append("file", file);
    const response = await api.post("/uploads", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    return response.data;
  },

  uploadMultiple: async (files: File[]): Promise<MultiUploadResponse> => {
    const formData = new FormData();
    for (const file of files) {
      formData.append("files", file);
    }
    const response = await api.post("/uploads/multiple", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    return response.data;
  },

  delete: async (filename: string): Promise<{ deleted: boolean }> => {
    const response = await api.delete(`/uploads/${filename}`);
    return response.data;
  },

  getUrl: (filename: string): string => {
    return `${API_BASE_URL}/uploads/${filename}`;
  },
};

export const usersApi = {
  getAll: async (): Promise<User[]> => {
    const response = await api.get("/users");
    return response.data;
  },

  getById: async (id: string): Promise<User> => {
    const response = await api.get(`/users/${id}`);
    return response.data;
  },

  update: async (id: string, data: Partial<User>): Promise<User> => {
    const response = await api.patch(`/users/${id}`, data);
    return response.data;
  },
};

export const locationsApi = {
  getCampuses: async (): Promise<Campus[]> => {
    const response = await api.get("/locations/campuses");
    return response.data;
  },

  getCampusById: async (id: string): Promise<Campus> => {
    const response = await api.get(`/locations/campuses/${id}`);
    return response.data;
  },

  getDorms: async (campusId?: string): Promise<Dorm[]> => {
    const url = campusId
      ? `/locations/campuses/${campusId}/dorms`
      : "/locations/dorms";
    const response = await api.get(url);
    return response.data;
  },

  getDormById: async (id: string): Promise<Dorm> => {
    const response = await api.get(`/locations/dorms/${id}`);
    return response.data;
  },

  getFloors: async (dormId: string): Promise<Floor[]> => {
    const response = await api.get(`/locations/dorms/${dormId}/floors`);
    return response.data;
  },

  getModules: async (floorId: string): Promise<Module[]> => {
    const response = await api.get(`/locations/floors/${floorId}/modules`);
    return response.data;
  },

  getRooms: async (moduleId: string): Promise<Room[]> => {
    const response = await api.get(`/locations/modules/${moduleId}/rooms`);
    return response.data;
  },

  getHierarchy: async (): Promise<import("../types").HierarchyCampus[]> => {
    const response = await api.get("/locations/hierarchy");
    return response.data;
  },

  joinRoomByInviteCode: async (inviteCode: string): Promise<User> => {
    const response = await api.patch("/locations/my-room", { inviteCode });
    return response.data;
  },

  getRoomInviteCode: async (
    roomId: string,
  ): Promise<{ id: string; number: string; inviteCode: string }> => {
    const response = await api.get(`/locations/rooms/${roomId}/invite-code`);
    return response.data;
  },

  regenerateRoomInviteCode: async (
    roomId: string,
  ): Promise<{ id: string; number: string; inviteCode: string }> => {
    const response = await api.post(
      `/locations/rooms/${roomId}/invite-code/regenerate`,
    );
    return response.data;
  },

  createCampus: async (data: {
    name: string;
    description?: string;
  }): Promise<{ id: string; name: string }> => {
    const response = await api.post("/locations/campuses", data);
    return response.data;
  },

  createDorm: async (data: {
    name: string;
    campusId: string;
    address?: string;
    description?: string;
  }): Promise<{ id: string; name: string }> => {
    const response = await api.post("/locations/dorms", data);
    return response.data;
  },

  createFloor: async (data: {
    number: number;
    dormId: string;
    description?: string;
  }): Promise<{ id: string; number: number }> => {
    const response = await api.post("/locations/floors", data);
    return response.data;
  },

  createModule: async (data: {
    name: string;
    floorId: string;
    description?: string;
  }): Promise<{ id: string; name: string }> => {
    const response = await api.post("/locations/modules", data);
    return response.data;
  },

  createRoom: async (data: {
    number: string;
    moduleId: string;
    capacity?: number;
  }): Promise<{ id: string; number: string }> => {
    const response = await api.post("/locations/rooms", data);
    return response.data;
  },
};

export interface PaginatedPostsResponse {
  posts: Post[];
  nextCursor?: string;
  hasMore: boolean;
}

export const postsApi = {
  getFeed: async (query?: FeedQueryDto): Promise<Post[]> => {
    const response = await api.get("/posts/feed", { params: query });
    return response.data.posts || response.data;
  },

  getFeedPaginated: async (
    query?: FeedQueryDto & { cursor?: string; limit?: number },
  ): Promise<PaginatedPostsResponse> => {
    const response = await api.get("/posts/feed", { params: query });
    const data = response.data;
    return {
      posts: data.posts || data,
      nextCursor: data.nextCursor,
      hasMore: Boolean(data.nextCursor),
    };
  },

  getById: async (id: string): Promise<Post> => {
    const response = await api.get(`/posts/${id}`);
    return response.data;
  },

  create: async (data: CreatePostDto): Promise<Post> => {
    const response = await api.post("/posts", data);
    return response.data;
  },

  update: async (id: string, data: Partial<CreatePostDto>): Promise<Post> => {
    const response = await api.patch(`/posts/${id}`, data);
    return response.data;
  },

  delete: async (id: string): Promise<void> => {
    await api.delete(`/posts/${id}`);
  },

  createComment: async (
    postId: string,
    content: string,
    isAnonymous?: boolean,
  ): Promise<Comment> => {
    const response = await api.post("/posts/comments", {
      postId,
      content,
      isAnonymous,
    });
    return response.data;
  },

  deleteComment: async (id: string): Promise<void> => {
    await api.delete(`/posts/comments/${id}`);
  },

  toggleReaction: async (postId: string, emoji: string): Promise<void> => {
    await api.post("/posts/reactions", { postId, emoji });
  },
};

export const eventsApi = {
  getAll: async (query?: EventQueryDto): Promise<Event[]> => {
    const response = await api.get("/events", { params: query });
    return response.data;
  },

  getById: async (id: string): Promise<Event> => {
    const response = await api.get(`/events/${id}`);
    return response.data;
  },

  getMyEvents: async (): Promise<Event[]> => {
    const response = await api.get("/events/my/events");
    return response.data;
  },

  create: async (data: CreateEventDto): Promise<Event> => {
    const response = await api.post("/events", data);
    return response.data;
  },

  update: async (id: string, data: Partial<CreateEventDto>): Promise<Event> => {
    const response = await api.patch(`/events/${id}`, data);
    return response.data;
  },

  delete: async (id: string): Promise<void> => {
    await api.delete(`/events/${id}`);
  },

  updateAttendance: async (id: string, status: string): Promise<void> => {
    await api.post(`/events/${id}/attend`, { status });
  },

  removeAttendance: async (id: string): Promise<void> => {
    await api.delete(`/events/${id}/attend`);
  },
};

export interface PaginatedMarketResponse {
  items: MarketItem[];
  nextCursor?: string;
  hasMore: boolean;
}

export const marketplaceApi = {
  getItems: async (query?: MarketQueryDto): Promise<MarketItem[]> => {
    const response = await api.get("/marketplace", { params: query });
    return response.data.items || response.data;
  },

  getItemsPaginated: async (
    query?: MarketQueryDto & { cursor?: string; limit?: number },
  ): Promise<PaginatedMarketResponse> => {
    const response = await api.get("/marketplace", { params: query });
    const data = response.data;
    return {
      items: data.items || data,
      nextCursor: data.nextCursor,
      hasMore: Boolean(data.nextCursor),
    };
  },

  getById: async (id: string): Promise<MarketItem> => {
    const response = await api.get(`/marketplace/${id}`);
    return response.data;
  },

  getMyListings: async (): Promise<MarketItem[]> => {
    const response = await api.get("/marketplace/my/listings");
    return response.data;
  },

  create: async (data: CreateMarketItemDto): Promise<MarketItem> => {
    const response = await api.post("/marketplace", data);
    return response.data;
  },

  update: async (
    id: string,
    data: Partial<CreateMarketItemDto>,
  ): Promise<MarketItem> => {
    const response = await api.patch(`/marketplace/${id}`, data);
    return response.data;
  },

  markAsSold: async (id: string): Promise<MarketItem> => {
    const response = await api.patch(`/marketplace/${id}/sold`);
    return response.data;
  },

  delete: async (id: string): Promise<void> => {
    await api.delete(`/marketplace/${id}`);
  },
};

export const leaderboardApi = {
  getLeaderboard: async (
    scope?: string,
    scopeId?: string,
    period?: string,
    limit?: number,
  ): Promise<LeaderboardEntry[]> => {
    const response = await api.get("/leaderboard", {
      params: { scope, scopeId, period, limit },
    });
    return response.data;
  },

  getMyRank: async (
    scope?: string,
    scopeId?: string,
  ): Promise<{ rank: number; points: number }> => {
    const response = await api.get("/leaderboard/my-rank", {
      params: { scope, scopeId },
    });
    return response.data;
  },

  getMyStats: async (): Promise<UserStats> => {
    const response = await api.get("/leaderboard/my-stats");
    return response.data;
  },

  getMyHistory: async (limit?: number): Promise<PointLog[]> => {
    const response = await api.get("/leaderboard/my-history", {
      params: { limit },
    });
    return response.data;
  },

  getUserStats: async (userId: string): Promise<UserStats> => {
    const response = await api.get(`/leaderboard/user/${userId}`);
    return response.data;
  },
};

export const chatApi = {
  getRooms: async (): Promise<ChatRoom[]> => {
    const response = await api.get("/chats");
    return response.data;
  },

  getRoom: async (id: string): Promise<ChatRoom> => {
    const response = await api.get(`/chats/${id}`);
    return response.data;
  },

  getMessages: async (
    chatId: string,
    cursor?: string,
    limit?: number,
  ): Promise<Message[]> => {
    const response = await api.get(`/chats/${chatId}/messages`, {
      params: { cursor, limit },
    });
    return response.data;
  },

  getUnreadCount: async (): Promise<{ count: number }> => {
    const response = await api.get("/chats/unread");
    return response.data;
  },

  createRoom: async (
    participantIds: string[],
    name?: string,
    isGroup?: boolean,
  ): Promise<ChatRoom> => {
    const response = await api.post("/chats", {
      participantIds,
      name,
      isGroup,
    });
    return response.data;
  },

  sendMessage: async (chatId: string, content: string): Promise<Message> => {
    const response = await api.post("/chats/messages", { chatId, content });
    return response.data;
  },

  markAsRead: async (chatId: string): Promise<void> => {
    await api.post("/chats/read", { chatId });
  },
};

export const notificationsApi = {
  getAll: async (): Promise<Notification[]> => {
    const response = await api.get("/notifications");
    return response.data;
  },

  getUnreadCount: async (): Promise<{ count: number }> => {
    const response = await api.get("/notifications/unread");
    return response.data;
  },

  markAsRead: async (id: string): Promise<void> => {
    await api.patch(`/notifications/${id}/read`);
  },

  markAllAsRead: async (): Promise<void> => {
    await api.patch("/notifications/read-all");
  },

  delete: async (id: string): Promise<void> => {
    await api.delete(`/notifications/${id}`);
  },
};

export const choresApi = {
  getChores: async (query?: ChoreQueryDto): Promise<Chore[]> => {
    const response = await api.get("/chores", { params: query });
    return response.data;
  },

  getChoreById: async (id: string): Promise<Chore> => {
    const response = await api.get(`/chores/${id}`);
    return response.data;
  },

  createChore: async (data: CreateChoreDto): Promise<Chore> => {
    const response = await api.post("/chores", data);
    return response.data;
  },

  updateChore: async (id: string, data: UpdateChoreDto): Promise<Chore> => {
    const response = await api.patch(`/chores/${id}`, data);
    return response.data;
  },

  deleteChore: async (id: string): Promise<void> => {
    await api.delete(`/chores/${id}`);
  },

  assignChore: async (
    choreId: string,
    data: AssignChoreDto,
  ): Promise<ChoreAssignment> => {
    const response = await api.post(`/chores/${choreId}/assign`, data);
    return response.data;
  },

  unassignChore: async (choreId: string, userId: string): Promise<void> => {
    await api.delete(`/chores/${choreId}/assign/${userId}`);
  },

  rotateChore: async (choreId: string): Promise<ChoreAssignment> => {
    const response = await api.post(`/chores/${choreId}/rotate`);
    return response.data;
  },

  logChore: async (choreId: string, data: LogChoreDto): Promise<ChoreLog> => {
    const response = await api.post(`/chores/${choreId}/log`, data);
    return response.data;
  },

  getChoreLogs: async (choreId: string): Promise<ChoreLog[]> => {
    const response = await api.get(`/chores/${choreId}/logs`);
    return response.data;
  },

  getModuleMessages: async (moduleId: string): Promise<ModuleMessage[]> => {
    const response = await api.get(`/chores/messages/module/${moduleId}`);
    return response.data;
  },

  createModuleMessage: async (
    data: CreateModuleMessageDto,
  ): Promise<ModuleMessage> => {
    const response = await api.post("/chores/messages", data);
    return response.data;
  },

  replyToMessage: async (
    messageId: string,
    content: string,
    isAnonymous?: boolean,
  ): Promise<ModuleMessage> => {
    const response = await api.post(`/chores/messages/${messageId}/reply`, {
      content,
      isAnonymous,
    });
    return response.data;
  },
};

export const shoppingApi = {
  getLists: async (query?: ShoppingListQueryDto): Promise<ShoppingList[]> => {
    const response = await api.get("/shopping/lists", { params: query });
    return response.data;
  },

  getListById: async (id: string): Promise<ShoppingList> => {
    const response = await api.get(`/shopping/lists/${id}`);
    return response.data;
  },

  createList: async (data: CreateShoppingListDto): Promise<ShoppingList> => {
    const response = await api.post("/shopping/lists", data);
    return response.data;
  },

  updateList: async (
    id: string,
    data: UpdateShoppingListDto,
  ): Promise<ShoppingList> => {
    const response = await api.patch(`/shopping/lists/${id}`, data);
    return response.data;
  },

  deleteList: async (id: string): Promise<void> => {
    await api.delete(`/shopping/lists/${id}`);
  },

  addItem: async (data: CreateShoppingItemDto): Promise<ShoppingItem> => {
    const response = await api.post("/shopping/items", data);
    return response.data;
  },

  updateItem: async (
    id: string,
    data: UpdateShoppingItemDto,
  ): Promise<ShoppingItem> => {
    const response = await api.patch(`/shopping/items/${id}`, data);
    return response.data;
  },

  deleteItem: async (id: string): Promise<void> => {
    await api.delete(`/shopping/items/${id}`);
  },

  markItemPurchased: async (id: string): Promise<ShoppingItem> => {
    const response = await api.patch(`/shopping/items/${id}/toggle`);
    return response.data;
  },

  getRotation: async (moduleId: string): Promise<ShoppingRotation[]> => {
    const response = await api.get(`/shopping/rotation/${moduleId}`);
    return response.data.rotations ?? [];
  },

  createRotation: async (
    data: CreateShoppingRotationDto,
  ): Promise<ShoppingRotation[]> => {
    const response = await api.post("/shopping/rotation", data);
    return response.data.rotations ?? [];
  },

  advanceRotation: async (moduleId: string): Promise<ShoppingRotation[]> => {
    const response = await api.post(`/shopping/rotation/${moduleId}/advance`);
    return response.data.rotations ?? [];
  },

  getCurrentShopper: async (
    moduleId: string,
  ): Promise<ShoppingRotation | undefined> => {
    const response = await api.get(`/shopping/rotation/${moduleId}`);
    const rotations: ShoppingRotation[] = response.data.rotations ?? [];
    return rotations.find((r) => r.isCurrentTurn);
  },

  createPurchase: async (
    data: CreateShoppingPurchaseDto,
  ): Promise<ShoppingPurchase> => {
    const response = await api.post("/shopping/purchases", data);
    return response.data;
  },

  getPurchases: async (listId: string): Promise<ShoppingPurchase[]> => {
    const response = await api.get(`/shopping/purchases/list/${listId}`);
    return response.data;
  },
};

export const financeApi = {
  getExpenses: async (query?: ExpenseQueryDto): Promise<Expense[]> => {
    const response = await api.get("/finance/expenses", { params: query });
    return response.data;
  },

  getExpenseById: async (id: string): Promise<Expense> => {
    const response = await api.get(`/finance/expenses/${id}`);
    return response.data;
  },

  createExpense: async (data: CreateExpenseDto): Promise<Expense> => {
    const response = await api.post("/finance/expenses", data);
    return response.data;
  },

  updateExpense: async (
    id: string,
    data: UpdateExpenseDto,
  ): Promise<Expense> => {
    const response = await api.patch(`/finance/expenses/${id}`, data);
    return response.data;
  },

  deleteExpense: async (id: string): Promise<void> => {
    await api.delete(`/finance/expenses/${id}`);
  },

  markSplitPaid: async (splitId: string): Promise<void> => {
    await api.patch(`/finance/splits/${splitId}/paid`);
  },

  getBudgets: async (moduleId: string): Promise<Budget[]> => {
    const response = await api.get(`/finance/budgets/${moduleId}`);
    return response.data;
  },

  createBudget: async (data: CreateBudgetDto): Promise<Budget> => {
    const response = await api.post("/finance/budgets", data);
    return response.data;
  },

  updateBudget: async (id: string, data: UpdateBudgetDto): Promise<Budget> => {
    const response = await api.patch(`/finance/budgets/${id}`, data);
    return response.data;
  },

  deleteBudget: async (id: string): Promise<void> => {
    await api.delete(`/finance/budgets/${id}`);
  },

  getSettlements: async (moduleId: string): Promise<Settlement[]> => {
    const response = await api.get(`/finance/settlements/${moduleId}`);
    return response.data;
  },

  createSettlement: async (data: CreateSettlementDto): Promise<Settlement> => {
    const response = await api.post("/finance/settlements", data);
    return response.data;
  },

  markSettlementPaid: async (
    id: string,
    data: MarkSettlementPaidDto,
  ): Promise<Settlement> => {
    const response = await api.patch(`/finance/settlements/${id}/paid`, data);
    return response.data;
  },

  getBalances: async (query: BalanceQueryDto): Promise<UserBalance[]> => {
    const { moduleId, ...params } = query;
    const response = await api.get(`/finance/balances/${moduleId}`, { params });
    return response.data;
  },

  suggestSettlements: async (
    moduleId: string,
  ): Promise<SettlementSuggestion[]> => {
    const response = await api.get(`/finance/settlements/suggest/${moduleId}`);
    return response.data;
  },
};

export const invoiceApi = {
  getInvoices: async (query?: InvoiceQueryDto): Promise<Invoice[]> => {
    const response = await api.get("/invoices", { params: query });
    return response.data;
  },

  getInvoiceById: async (id: string): Promise<Invoice> => {
    const response = await api.get(`/invoices/${id}`);
    return response.data;
  },

  createInvoice: async (data: CreateInvoiceDto): Promise<Invoice> => {
    const response = await api.post("/invoices", data);
    return response.data;
  },

  updateInvoice: async (
    id: string,
    data: UpdateInvoiceDto,
  ): Promise<Invoice> => {
    const response = await api.patch(`/invoices/${id}`, data);
    return response.data;
  },

  deleteInvoice: async (id: string): Promise<void> => {
    await api.delete(`/invoices/${id}`);
  },

  sendInvoice: async (id: string): Promise<Invoice> => {
    const response = await api.post(`/invoices/${id}/send`);
    return response.data;
  },

  cancelInvoice: async (id: string): Promise<Invoice> => {
    const response = await api.post(`/invoices/${id}/cancel`);
    return response.data;
  },

  addInvoiceItem: async (
    invoiceId: string,
    data: { description: string; quantity: number; unitPrice: number },
  ): Promise<InvoiceItem> => {
    const response = await api.post(`/invoices/${invoiceId}/items`, data);
    return response.data;
  },

  updateInvoiceItem: async (
    itemId: string,
    data: UpdateInvoiceItemDto,
  ): Promise<InvoiceItem> => {
    const response = await api.patch(`/invoices/items/${itemId}`, data);
    return response.data;
  },

  deleteInvoiceItem: async (itemId: string): Promise<void> => {
    await api.delete(`/invoices/items/${itemId}`);
  },

  recordPayment: async (
    data: CreateInvoicePaymentDto,
  ): Promise<InvoicePayment> => {
    const response = await api.post("/invoices/payments", data);
    return response.data;
  },

  getPayments: async (invoiceId: string): Promise<InvoicePayment[]> => {
    const response = await api.get(`/invoices/${invoiceId}/payments`);
    return response.data;
  },

  generateFromExpenses: async (
    data: GenerateInvoiceFromExpensesDto,
  ): Promise<Invoice> => {
    const response = await api.post("/invoices/generate-from-expenses", data);
    return response.data;
  },

  getMyInvoiceSummary: async (): Promise<{
    created: { count: number; total: number; paid: number; pending: number };
    payments: { count: number; total: number };
  }> => {
    const response = await api.get("/invoices/summary/user");
    return response.data;
  },
};

export const servicesApi = {
  getListings: async (
    parameters?: import("../types").ServiceListingQueryDto,
  ): Promise<import("../types").ServiceListing[]> => {
    const response = await api.get("/services/listings", {
      params: parameters,
    });
    return response.data.services || response.data;
  },
  getListing: async (
    id: string,
  ): Promise<import("../types").ServiceListing> => {
    const response = await api.get(`/services/listings/${id}`);
    return response.data;
  },
  createListing: async (
    data: import("../types").CreateServiceListingDto,
  ): Promise<import("../types").ServiceListing> => {
    const response = await api.post("/services/listings", data);
    return response.data;
  },
  updateListing: async (
    id: string,
    data: import("../types").UpdateServiceListingDto,
  ): Promise<import("../types").ServiceListing> => {
    const response = await api.patch(`/services/listings/${id}`, data);
    return response.data;
  },
  deleteListing: async (id: string): Promise<void> => {
    await api.delete(`/services/listings/${id}`);
  },

  getMyProvider: async (): Promise<import("../types").ServiceProvider> => {
    const response = await api.get("/services/provider/me");
    return response.data;
  },
  createOrUpdateProvider: async (
    data: import("../types").CreateServiceProviderDto,
  ): Promise<import("../types").ServiceProvider> => {
    const response = await api.post("/services/provider", data);
    return response.data;
  },

  getMyBookings: async (): Promise<import("../types").ServiceBooking[]> => {
    const response = await api.get("/services/bookings/my");
    return response.data;
  },
  createBooking: async (
    data: import("../types").CreateServiceBookingDto,
  ): Promise<import("../types").ServiceBooking> => {
    const response = await api.post("/services/bookings", data);
    return response.data;
  },
  updateBookingStatus: async (
    id: string,
    status: import("../types").BookingStatus,
  ): Promise<import("../types").ServiceBooking> => {
    const response = await api.patch(`/services/bookings/${id}/status`, {
      status,
    });
    return response.data;
  },
  reviewBooking: async (
    id: string,
    rating: number,
    comment?: string,
  ): Promise<import("../types").ServiceReview> => {
    const response = await api.post("/services/reviews", {
      bookingId: id,
      rating,
      comment,
    });
    return response.data;
  },
};

export const foodSharingApi = {
  getAll: async (
    parameters?: import("../types").SharedFoodQueryDto,
  ): Promise<import("../types").SharedFood[]> => {
    const response = await api.get("/food-sharing", { params: parameters });
    return response.data.listings || response.data;
  },
  getById: async (id: string): Promise<import("../types").SharedFood> => {
    const response = await api.get(`/food-sharing/${id}`);
    return response.data;
  },
  create: async (
    data: import("../types").CreateSharedFoodDto,
  ): Promise<import("../types").SharedFood> => {
    const response = await api.post("/food-sharing", data);
    return response.data;
  },
  update: async (
    id: string,
    data: import("../types").UpdateSharedFoodDto,
  ): Promise<import("../types").SharedFood> => {
    const response = await api.patch(`/food-sharing/${id}`, data);
    return response.data;
  },
  delete: async (id: string): Promise<void> => {
    await api.delete(`/food-sharing/${id}`);
  },
  reserve: async (id: string): Promise<import("../types").SharedFood> => {
    const response = await api.post(`/food-sharing/${id}/reserve`);
    return response.data;
  },
  cancelReservation: async (
    id: string,
  ): Promise<import("../types").SharedFood> => {
    const response = await api.post(`/food-sharing/${id}/cancel-reservation`);
    return response.data;
  },
  markAsTaken: async (id: string): Promise<import("../types").SharedFood> => {
    const response = await api.post(`/food-sharing/${id}/taken`);
    return response.data;
  },
  getMyListings: async (): Promise<import("../types").SharedFood[]> => {
    const response = await api.get("/food-sharing/my");
    return response.data;
  },
};

export const issuesApi = {
  getAll: async (
    parameters?: import("../types").IssueQueryDto,
  ): Promise<import("../types").Issue[]> => {
    const response = await api.get("/issues", { params: parameters });
    return response.data.issues || response.data;
  },
  getById: async (id: string): Promise<import("../types").Issue> => {
    const response = await api.get(`/issues/${id}`);
    return response.data;
  },
  create: async (
    data: import("../types").CreateIssueDto,
  ): Promise<import("../types").Issue> => {
    const response = await api.post("/issues", data);
    return response.data;
  },
  update: async (
    id: string,
    data: import("../types").UpdateIssueDto,
  ): Promise<import("../types").Issue> => {
    const response = await api.patch(`/issues/${id}`, data);
    return response.data;
  },
  delete: async (id: string): Promise<void> => {
    await api.delete(`/issues/${id}`);
  },
  upvote: async (id: string): Promise<import("../types").Issue> => {
    const response = await api.post(`/issues/${id}/upvote`);
    return response.data;
  },
  removeUpvote: async (id: string): Promise<import("../types").Issue> => {
    const response = await api.delete(`/issues/${id}/upvote`);
    return response.data;
  },
  addComment: async (
    id: string,
    content: string,
  ): Promise<import("../types").IssueComment> => {
    const response = await api.post(`/issues/${id}/comments`, { content });
    return response.data;
  },
  getComments: async (
    id: string,
  ): Promise<import("../types").IssueComment[]> => {
    const response = await api.get(`/issues/${id}/comments`);
    return response.data;
  },
  getMyIssues: async (): Promise<import("../types").Issue[]> => {
    const response = await api.get("/issues/my");
    return response.data;
  },
};

export const reviewsApi = {
  getReviews: async (
    parameters?: import("../types").ReviewQueryDto,
  ): Promise<import("../types").LocationReview[]> => {
    const response = await api.get("/reviews", { params: parameters });
    return response.data.reviews || response.data;
  },
  getReview: async (id: string): Promise<import("../types").LocationReview> => {
    const response = await api.get(`/reviews/${id}`);
    return response.data;
  },
  createReview: async (
    data: import("../types").CreateReviewDto,
  ): Promise<import("../types").LocationReview> => {
    const response = await api.post("/reviews", data);
    return response.data;
  },
  updateReview: async (
    id: string,
    data: Partial<import("../types").CreateReviewDto>,
  ): Promise<import("../types").LocationReview> => {
    const response = await api.patch(`/reviews/${id}`, data);
    return response.data;
  },
  deleteReview: async (id: string): Promise<void> => {
    await api.delete(`/reviews/${id}`);
  },
  getMyReviews: async (): Promise<import("../types").LocationReview[]> => {
    const response = await api.get("/reviews/my");
    return response.data;
  },
  getLocationStats: async (
    targetType: import("../types").ReviewTargetType,
    targetId: string,
  ): Promise<{
    averageRating: number | string;
    totalReviews: number;
    ratingDistribution: Record<number, number>;
  }> => {
    const response = await api.get("/reviews/stats", {
      params: { targetType, targetId },
    });
    return response.data;
  },

  getWishes: async (parameters?: {
    targetType?: string;
    targetId?: string;
  }): Promise<import("../types").LocationWish[]> => {
    const response = await api.get("/reviews/wishes", { params: parameters });
    return response.data.wishes || response.data;
  },
  createWish: async (
    data: import("../types").CreateWishDto,
  ): Promise<import("../types").LocationWish> => {
    const response = await api.post("/reviews/wishes", data);
    return response.data;
  },
  toggleWishVote: async (
    id: string,
  ): Promise<{ voted: boolean; upvotes: number }> => {
    const response = await api.post(`/reviews/wishes/${id}/vote`);
    return response.data;
  },
};

export const groupsApi = {
  getAll: async (
    parameters?: import("../types").GroupQueryDto,
  ): Promise<import("../types").CommunityGroup[]> => {
    const response = await api.get("/groups", { params: parameters });
    return response.data.groups || response.data;
  },
  getById: async (id: string): Promise<import("../types").CommunityGroup> => {
    const response = await api.get(`/groups/${id}`);
    return response.data;
  },
  create: async (
    data: import("../types").CreateGroupDto,
  ): Promise<import("../types").CommunityGroup> => {
    const response = await api.post("/groups", data);
    return response.data;
  },
  update: async (
    id: string,
    data: import("../types").UpdateGroupDto,
  ): Promise<import("../types").CommunityGroup> => {
    const response = await api.patch(`/groups/${id}`, data);
    return response.data;
  },
  delete: async (id: string): Promise<void> => {
    await api.delete(`/groups/${id}`);
  },
  join: async (id: string): Promise<import("../types").GroupMember> => {
    const response = await api.post(`/groups/${id}/join`);
    return response.data;
  },
  leave: async (id: string): Promise<void> => {
    await api.post(`/groups/${id}/leave`);
  },
  getMyGroups: async (): Promise<import("../types").CommunityGroup[]> => {
    const response = await api.get("/groups/my");
    return response.data;
  },

  getMembers: async (id: string): Promise<import("../types").GroupMember[]> => {
    const response = await api.get(`/groups/${id}/members`);
    return response.data;
  },
  updateMemberRole: async (
    groupId: string,
    userId: string,
    role: import("../types").GroupRole,
  ): Promise<import("../types").GroupMember> => {
    const response = await api.patch(
      `/groups/${groupId}/members/${userId}/role`,
      {
        role,
      },
    );
    return response.data;
  },
  removeMember: async (groupId: string, userId: string): Promise<void> => {
    await api.delete(`/groups/${groupId}/members/${userId}`);
  },

  getMessages: async (
    id: string,
    cursor?: string,
  ): Promise<import("../types").GroupMessage[]> => {
    const response = await api.get(`/groups/${id}/messages`, {
      params: { cursor },
    });
    return response.data.messages || response.data;
  },
  sendMessage: async (
    id: string,
    data: import("../types").CreateGroupMessageDto,
  ): Promise<import("../types").GroupMessage> => {
    const response = await api.post(`/groups/${id}/messages`, data);
    return response.data;
  },

  getEvents: async (id: string): Promise<import("../types").GroupEvent[]> => {
    const response = await api.get(`/groups/${id}/events`);
    return response.data;
  },
  createEvent: async (
    id: string,
    data: import("../types").CreateGroupEventDto,
  ): Promise<import("../types").GroupEvent> => {
    const response = await api.post(`/groups/${id}/events`, data);
    return response.data;
  },
  rsvpEvent: async (
    groupId: string,
    eventId: string,
  ): Promise<import("../types").GroupEventAttendee> => {
    const response = await api.post(
      `/groups/${groupId}/events/${eventId}/attend`,
    );
    return response.data;
  },
};

export const alertsApi = {
  getAll: async (
    parameters?: import("../types").AlertQueryDto,
  ): Promise<import("../types").LocalAlert[]> => {
    const response = await api.get("/alerts", { params: parameters });
    return response.data.alerts || response.data;
  },
  getById: async (id: string): Promise<import("../types").LocalAlert> => {
    const response = await api.get(`/alerts/${id}`);
    return response.data;
  },
  create: async (
    data: import("../types").CreateAlertDto,
  ): Promise<import("../types").LocalAlert> => {
    const response = await api.post("/alerts", data);
    return response.data;
  },
  update: async (
    id: string,
    data: import("../types").UpdateAlertDto,
  ): Promise<import("../types").LocalAlert> => {
    const response = await api.patch(`/alerts/${id}`, data);
    return response.data;
  },
  delete: async (id: string): Promise<void> => {
    await api.delete(`/alerts/${id}`);
  },
  verify: async (
    id: string,
    isValid: boolean,
  ): Promise<import("../types").AlertVerification> => {
    const response = await api.post(`/alerts/${id}/verify`, { isValid });
    return response.data;
  },
  getNearby: async (
    latitude: number,
    longitude: number,
    radius?: number,
  ): Promise<import("../types").LocalAlert[]> => {
    const response = await api.get("/alerts/nearby", {
      params: { latitude, longitude, radius },
    });
    return response.data;
  },
  getMyAlerts: async (): Promise<import("../types").LocalAlert[]> => {
    const response = await api.get("/alerts/my");
    return response.data;
  },
};

export default api;
