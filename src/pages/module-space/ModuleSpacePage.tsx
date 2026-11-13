import {
  Calendar,
  Check,
  ClipboardList,
  DollarSign,
  FileText,
  Home,
  MessageCircle,
  Plus,
  RotateCw,
  Send,
  ShoppingCart,
  Star,
  Users,
} from "lucide-react";
import { useEffect, useState } from "react";

import {
  choresApi,
  financeApi,
  invoiceApi,
  locationsApi,
  shoppingApi,
} from "../../api";
import { useAuthStore } from "../../stores";
import type {
  Chore,
  Expense,
  Invoice,
  Module,
  ModuleMessage,
  Settlement,
  ShoppingList,
  ShoppingRotation,
  UserBalance,
} from "../../types";
import "./ModuleSpace.css";

type FeatureTab = "chores" | "shopping" | "finance" | "invoices";

export function ModuleSpacePage() {
  const { user } = useAuthStore();
  const [activeTab, setActiveTab] = useState<FeatureTab>("chores");
  const [selectedModuleId, setSelectedModuleId] = useState<string>("");
  const [availableModules, setAvailableModules] = useState<Module[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Chores state
  const [chores, setChores] = useState<Chore[]>([]);
  const [moduleMessages, setModuleMessages] = useState<ModuleMessage[]>([]);

  // Shopping state
  const [shoppingLists, setShoppingLists] = useState<ShoppingList[]>([]);
  const [shoppingRotation, setShoppingRotation] = useState<ShoppingRotation[]>(
    [],
  );

  // Finance state
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [settlements, setSettlements] = useState<Settlement[]>([]);
  const [balances, setBalances] = useState<UserBalance[]>([]);

  // Invoice state
  const [invoices, setInvoices] = useState<Invoice[]>([]);

  // Load available modules from user's room
  useEffect(() => {
    const fetchModules = async () => {
      if (!user?.roomId) {
        return;
      }

      try {
        // Get user's room to find module
        const rooms = await locationsApi.getRooms(user.roomId);
        if (rooms.length > 0) {
          // For now, just get the module the user is in
          const moduleId = rooms[0].moduleId;
          const modules = await locationsApi.getModules(moduleId);
          setAvailableModules(modules);
          if (modules.length > 0) {
            setSelectedModuleId(modules[0].id);
          }
        }
      } catch (error) {
        console.error("Failed to fetch modules:", error);
      }
    };

    void fetchModules();
  }, [user?.roomId]);

  // Load data based on active tab and selected module
  useEffect(() => {
    if (!selectedModuleId) {
      setIsLoading(false);
      return;
    }

    const loadData = async () => {
      setIsLoading(true);
      try {
        switch (activeTab) {
          case "chores": {
            const [choresData, , messagesData] = await Promise.all([
              choresApi.getChores({ moduleId: selectedModuleId }),
              choresApi.getMyHistory(selectedModuleId),
              choresApi.getModuleMessages(selectedModuleId),
            ]);
            setChores(choresData);
            setModuleMessages(messagesData);
            break;
          }

          case "shopping": {
            const [listsData, rotationData] = await Promise.all([
              shoppingApi.getLists({ moduleId: selectedModuleId }),
              shoppingApi.getRotation(selectedModuleId).catch(() => []),
            ]);
            setShoppingLists(listsData);
            setShoppingRotation(rotationData);
            break;
          }

          case "finance": {
            const [expensesData, , settlementsData, balancesData] =
              await Promise.all([
                financeApi.getExpenses({ moduleId: selectedModuleId }),
                financeApi.getBudgets(selectedModuleId),
                financeApi.getSettlements(selectedModuleId),
                financeApi
                  .getBalances({ moduleId: selectedModuleId })
                  .catch(() => []),
              ]);
            setExpenses(expensesData);
            setSettlements(settlementsData);
            setBalances(balancesData);
            break;
          }

          case "invoices": {
            const invoicesData = await invoiceApi.getInvoices({
              moduleId: selectedModuleId,
            });
            setInvoices(invoicesData);
            break;
          }
        }
      } catch (error) {
        console.error("Failed to load data:", error);
      } finally {
        setIsLoading(false);
      }
    };

    void loadData();
  }, [activeTab, selectedModuleId]);

  const handleLogChore = async (choreId: string, completed: boolean) => {
    try {
      await choresApi.logChore(choreId, {
        status: completed ? "COMPLETED" : "SKIPPED",
      });
      // Refresh chores
      const choresData = await choresApi.getChores({
        moduleId: selectedModuleId,
      });
      setChores(choresData);
    } catch (error) {
      console.error("Failed to log chore:", error);
    }
  };

  const handleRotateChore = async (choreId: string) => {
    try {
      await choresApi.rotateChore(choreId);
      const choresData = await choresApi.getChores({
        moduleId: selectedModuleId,
      });
      setChores(choresData);
    } catch (error) {
      console.error("Failed to rotate chore:", error);
    }
  };

  const handleMarkItemPurchased = async (itemId: string) => {
    try {
      await shoppingApi.markItemPurchased(itemId);
      const listsData = await shoppingApi.getLists({
        moduleId: selectedModuleId,
      });
      setShoppingLists(listsData);
    } catch (error) {
      console.error("Failed to mark item purchased:", error);
    }
  };

  const handleAdvanceRotation = async () => {
    try {
      await shoppingApi.advanceRotation(selectedModuleId);
      const rotationData = await shoppingApi.getRotation(selectedModuleId);
      setShoppingRotation(rotationData);
    } catch (error) {
      console.error("Failed to advance rotation:", error);
    }
  };

  const handleSendInvoice = async (invoiceId: string) => {
    try {
      await invoiceApi.sendInvoice(invoiceId);
      const invoicesData = await invoiceApi.getInvoices({
        moduleId: selectedModuleId,
      });
      setInvoices(invoicesData);
    } catch (error) {
      console.error("Failed to send invoice:", error);
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("pl-PL", {
      style: "currency",
      currency: "PLN",
    }).format(amount);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
    });
  };

  const getCategoryIcon = (category: string) => {
    const icons: Record<string, string> = {
      RENT: "🏠",
      UTILITIES: "💡",
      GROCERIES: "🛒",
      HOUSEHOLD: "🧹",
      ENTERTAINMENT: "🎮",
      TRANSPORT: "🚗",
      FOOD_DELIVERY: "🍕",
      INTERNET: "📶",
      SUBSCRIPTIONS: "📺",
      OTHER: "📦",
    };
    return icons[category] || "📦";
  };

  const renderChoresSection = () => (
    <div className="chores-section">
      <div className="chores-header">
        <h2>
          <ClipboardList size={24} />
          Chore Management
        </h2>
        <button className="btn btn-primary">
          <Plus size={18} />
          Add Chore
        </button>
      </div>

      {chores.length === 0 ? (
        <div className="empty-state">
          <span className="empty-icon">🧹</span>
          <h3>No Chores Yet</h3>
          <p>Create your first chore to start organizing module tasks!</p>
          <button className="btn btn-primary">
            <Plus size={18} />
            Create First Chore
          </button>
        </div>
      ) : (
        <>
          <div className="chores-grid">
            {chores.map((chore) => (
              <div key={chore.id} className="chore-card">
                <div className="chore-card-header">
                  <h3>{chore.name}</h3>
                  <span className="chore-frequency">
                    {chore.frequency.toLowerCase()}
                  </span>
                </div>
                {chore.description ? <p>{chore.description}</p> : null}
                <div className="chore-card-footer">
                  <span className="chore-points">
                    <Star size={16} />
                    {chore.points} pts
                  </span>
                  <div className="chore-actions">
                    <button
                      className="btn btn-sm btn-success"
                      onClick={async () => handleLogChore(chore.id, true)}
                      title="Mark as done"
                    >
                      <Check size={14} />
                    </button>
                    <button
                      className="btn btn-sm btn-secondary"
                      onClick={async () => handleRotateChore(chore.id)}
                      title="Rotate assignee"
                    >
                      <RotateCw size={14} />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Module Messages */}
          <div className="module-messages">
            <h3>
              <MessageCircle size={20} />
              Anonymous Module Board
            </h3>
            <div className="messages-list">
              {moduleMessages.length === 0 ? (
                <p className="text-muted">
                  No messages yet. Start the conversation!
                </p>
              ) : (
                moduleMessages.map((message) => (
                  <div
                    key={message.id}
                    className={`message-card ${
                      message.isAnonymous ? "anonymous" : ""
                    }`}
                  >
                    <div className="message-header">
                      <span className="message-author">
                        {message.isAnonymous
                          ? "🎭 Anonymous"
                          : message.author?.nickname || "User"}
                      </span>
                      <span className="message-time">
                        {formatDate(message.createdAt)}
                      </span>
                    </div>
                    <p className="message-content">{message.content}</p>
                  </div>
                ))
              )}
            </div>
            <div className="message-input-wrapper">
              <input type="text" placeholder="Write a message..." />
              <button className="btn btn-primary">
                <Send size={18} />
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );

  const renderShoppingSection = () => {
    return (
      <div className="shopping-section">
        <div className="shopping-header">
          <h2>
            <ShoppingCart size={24} />
            Shopping Lists
          </h2>
          <button className="btn btn-primary">
            <Plus size={18} />
            New List
          </button>
        </div>

        {/* Rotation Banner */}
        {shoppingRotation.length > 0 && (
          <div className="rotation-banner">
            <h3>
              <Users size={18} /> Shopping Rotation
            </h3>
            <div className="rotation-users">
              {shoppingRotation.map((rotation) => (
                <div
                  key={rotation.id}
                  className={`rotation-user ${
                    rotation.isCurrentTurn ? "current" : ""
                  }`}
                >
                  <span className="order">{rotation.order + 1}</span>
                  {rotation.user?.nickname || rotation.user?.firstName}
                  {rotation.isCurrentTurn ? " 👈" : null}
                </div>
              ))}
            </div>
            <button
              className="btn btn-sm btn-secondary"
              onClick={handleAdvanceRotation}
              style={{ marginTop: "var(--space-md)" }}
            >
              <RotateCw size={14} />
              Advance Turn
            </button>
          </div>
        )}

        {shoppingLists.length === 0 ? (
          <div className="empty-state">
            <span className="empty-icon">🛒</span>
            <h3>No Shopping Lists</h3>
            <p>Create a shared shopping list for your module!</p>
            <button className="btn btn-primary">
              <Plus size={18} />
              Create List
            </button>
          </div>
        ) : (
          <div className="shopping-lists">
            {shoppingLists.map((list) => (
              <div key={list.id} className="shopping-list-card">
                <div className="shopping-list-header">
                  <h3>{list.name}</h3>
                  <span className="badge">
                    {list.items?.filter((index) => !index.isPurchased).length ||
                      0}{" "}
                    items
                  </span>
                </div>
                <div className="shopping-list-items">
                  {list.items?.map((item) => (
                    <div key={item.id} className="shopping-item">
                      <div
                        className={`shopping-item-checkbox ${
                          item.isPurchased ? "checked" : ""
                        }`}
                        onClick={async () =>
                          !item.isPurchased && handleMarkItemPurchased(item.id)
                        }
                      >
                        {item.isPurchased ? <Check size={14} /> : null}
                      </div>
                      <div className="shopping-item-info">
                        <span
                          className={`name ${
                            item.isPurchased ? "purchased" : ""
                          }`}
                        >
                          {item.name}
                        </span>
                        <span className="details">
                          {item.quantity} {item.unit || "pcs"}
                          {item.category ? ` · ${item.category}` : null}
                        </span>
                      </div>
                      {item.estimatedPrice ? (
                        <span className="shopping-item-price">
                          ~{formatCurrency(item.estimatedPrice)}
                        </span>
                      ) : null}
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  };

  const renderFinanceSection = () => {
    const myBalance = balances.find((b) => b.userId === user?.id);
    const totalExpenses = expenses.reduce((sum, e) => sum + e.amount, 0);

    return (
      <div className="finance-section">
        <div className="finance-header">
          <h2>
            <DollarSign size={24} />
            Finance Tracker
          </h2>
          <button className="btn btn-primary">
            <Plus size={18} />
            Add Expense
          </button>
        </div>

        {/* Balance Overview */}
        <div className="balance-overview">
          <div className="balance-card">
            <div className="label">Total Expenses</div>
            <div className="amount">{formatCurrency(totalExpenses)}</div>
          </div>
          <div
            className={`balance-card ${
              (myBalance?.balance || 0) >= 0 ? "positive" : "negative"
            }`}
          >
            <div className="label">Your Balance</div>
            <div className="amount">
              {myBalance ? formatCurrency(myBalance.balance) : "—"}
            </div>
          </div>
          <div className="balance-card">
            <div className="label">You Paid</div>
            <div className="amount">
              {myBalance ? formatCurrency(myBalance.totalPaid) : "—"}
            </div>
          </div>
          <div className="balance-card">
            <div className="label">You Owe</div>
            <div className="amount">
              {myBalance ? formatCurrency(myBalance.totalOwed) : "—"}
            </div>
          </div>
        </div>

        {expenses.length === 0 ? (
          <div className="empty-state">
            <span className="empty-icon">💰</span>
            <h3>No Expenses Yet</h3>
            <p>Start tracking shared expenses with your roommates!</p>
            <button className="btn btn-primary">
              <Plus size={18} />
              Add First Expense
            </button>
          </div>
        ) : (
          <div className="expenses-list">
            <h3 style={{ marginBottom: "var(--space-md)" }}>Recent Expenses</h3>
            {expenses.slice(0, 10).map((expense) => (
              <div key={expense.id} className="expense-card">
                <div className="expense-icon">
                  <span style={{ fontSize: "1.5rem" }}>
                    {getCategoryIcon(expense.category)}
                  </span>
                </div>
                <div className="expense-info">
                  <h4>{expense.title}</h4>
                  <div className="expense-meta">
                    <span>
                      <Calendar size={14} /> {formatDate(expense.date)}
                    </span>
                    <span>Paid by {expense.paidBy?.nickname || "User"}</span>
                  </div>
                </div>
                <span className="expense-category">{expense.category}</span>
                <span className="expense-amount">
                  {formatCurrency(expense.amount)}
                </span>
              </div>
            ))}
          </div>
        )}

        {/* Settlements */}
        {settlements.length > 0 && (
          <div style={{ marginTop: "var(--space-xl)" }}>
            <h3 style={{ marginBottom: "var(--space-md)" }}>
              Pending Settlements
            </h3>
            {settlements
              .filter((s) => !s.isPaid)
              .map((settlement) => (
                <div key={settlement.id} className="expense-card">
                  <div className="expense-info">
                    <h4>
                      {settlement.fromUser?.nickname} →{" "}
                      {settlement.toUser?.nickname}
                    </h4>
                    <div className="expense-meta">
                      <span>{settlement.notes || "Settlement"}</span>
                    </div>
                  </div>
                  <span className="expense-amount">
                    {formatCurrency(settlement.amount)}
                  </span>
                  <button className="btn btn-sm btn-success">
                    <Check size={14} /> Mark Paid
                  </button>
                </div>
              ))}
          </div>
        )}
      </div>
    );
  };

  const renderInvoicesSection = () => {
    const pendingInvoices = invoices.filter(
      (index) => index.status === "SENT" || index.status === "PARTIALLY_PAID",
    );
    const paidInvoices = invoices.filter((index) => index.status === "PAID");
    const overdueInvoices = invoices.filter(
      (index) => index.status === "OVERDUE",
    );

    return (
      <div className="invoices-section">
        <div className="invoices-header">
          <h2>
            <FileText size={24} />
            Invoices
          </h2>
          <button className="btn btn-primary">
            <Plus size={18} />
            Create Invoice
          </button>
        </div>

        {/* Invoice Stats */}
        <div className="invoice-stats">
          <div className="invoice-stat">
            <div className="stat-value">{invoices.length}</div>
            <div className="stat-label">Total</div>
          </div>
          <div className="invoice-stat pending">
            <div className="stat-value">{pendingInvoices.length}</div>
            <div className="stat-label">Pending</div>
          </div>
          <div className="invoice-stat paid">
            <div className="stat-value">{paidInvoices.length}</div>
            <div className="stat-label">Paid</div>
          </div>
          <div className="invoice-stat overdue">
            <div className="stat-value">{overdueInvoices.length}</div>
            <div className="stat-label">Overdue</div>
          </div>
        </div>

        {invoices.length === 0 ? (
          <div className="empty-state">
            <span className="empty-icon">📄</span>
            <h3>No Invoices</h3>
            <p>
              Create invoices from expenses or generate them for your roommates!
            </p>
            <button className="btn btn-primary">
              <Plus size={18} />
              Create First Invoice
            </button>
          </div>
        ) : (
          <div className="invoices-list">
            {invoices.map((invoice) => (
              <div key={invoice.id} className="invoice-card">
                <span className="invoice-number">{invoice.invoiceNumber}</span>
                <div className="invoice-info">
                  <h4>
                    {invoice.title ||
                      `Invoice to ${invoice.toUser?.nickname ?? ""}`}
                  </h4>
                  <div className="invoice-meta">
                    <span>
                      <Calendar size={14} /> {formatDate(invoice.createdAt)}
                    </span>
                    {invoice.dueDate ? (
                      <span>Due: {formatDate(invoice.dueDate)}</span>
                    ) : null}
                  </div>
                </div>
                <span className="invoice-amount">
                  {formatCurrency(invoice.totalAmount)}
                </span>
                <span
                  className={`invoice-status ${invoice.status.toLowerCase()}`}
                >
                  {invoice.status.replace("_", " ")}
                </span>
                {invoice.status === "DRAFT" && (
                  <button
                    className="btn btn-sm btn-primary"
                    onClick={async () => handleSendInvoice(invoice.id)}
                  >
                    <Send size={14} /> Send
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    );
  };

  const renderContent = () => {
    if (!selectedModuleId) {
      return (
        <div className="no-module-state">
          <span className="state-icon">🏠</span>
          <h3>No Module Selected</h3>
          <p>
            Join a module or select one to access shared space features.
            <br />
            Module space features are available for roommates sharing a module.
          </p>
        </div>
      );
    }

    if (isLoading) {
      return (
        <div className="loading-state">
          <div className="atomic-spinner">
            <div className="nucleus"></div>
            <div className="electron e1"></div>
            <div className="electron e2"></div>
            <div className="electron e3"></div>
          </div>
          <p>Loading...</p>
        </div>
      );
    }

    switch (activeTab) {
      case "chores": {
        return renderChoresSection();
      }
      case "shopping": {
        return renderShoppingSection();
      }
      case "finance": {
        return renderFinanceSection();
      }
      case "invoices": {
        return renderInvoicesSection();
      }
      default: {
        return null;
      }
    }
  };

  return (
    <div className="module-space-page">
      <div className="page-container">
        {/* Header */}
        <header className="module-space-header">
          <div className="header-content">
            <div className="header-title-section">
              <h1>
                <Home size={32} />
                Module Space
              </h1>
              <p className="page-subtitle">
                Manage shared living with your roommates
              </p>
            </div>

            {availableModules.length > 0 && (
              <div className="module-selector">
                <label>Module:</label>
                <select
                  value={selectedModuleId}
                  onChange={(e) => {
                    setSelectedModuleId(e.target.value);
                  }}
                >
                  {availableModules.map((module_) => (
                    <option key={module_.id} value={module_.id}>
                      {module_.name}
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>
        </header>

        {/* Feature Tabs */}
        <div className="feature-tabs">
          <button
            className={`feature-tab ${activeTab === "chores" ? "active" : ""}`}
            onClick={() => {
              setActiveTab("chores");
            }}
          >
            <ClipboardList size={18} />
            <span>Chores</span>
          </button>
          <button
            className={`feature-tab ${
              activeTab === "shopping" ? "active" : ""
            }`}
            onClick={() => {
              setActiveTab("shopping");
            }}
          >
            <ShoppingCart size={18} />
            <span>Shopping</span>
          </button>
          <button
            className={`feature-tab ${activeTab === "finance" ? "active" : ""}`}
            onClick={() => {
              setActiveTab("finance");
            }}
          >
            <DollarSign size={18} />
            <span>Finance</span>
          </button>
          <button
            className={`feature-tab ${
              activeTab === "invoices" ? "active" : ""
            }`}
            onClick={() => {
              setActiveTab("invoices");
            }}
          >
            <FileText size={18} />
            <span>Invoices</span>
          </button>
        </div>

        {/* Feature Content */}
        <div className="feature-content">{renderContent()}</div>
      </div>
    </div>
  );
}
