// import React, { useCallback, useMemo, useState } from "react";
// import {
//   Alert,
//   KeyboardAvoidingView,
//   Modal,
//   Platform,
//   Pressable,
//   ScrollView,
//   Text,
//   TextInput,
//   useWindowDimensions,
//   View,
// } from "react-native";
// import { Ionicons } from "@expo/vector-icons";
// import AsyncStorage from "@react-native-async-storage/async-storage";
// import { useFocusEffect } from "expo-router";
// import Head from 'expo-router/head';

// import {
//   CATEGORIES,
//   DEFAULT_MONTHLY_BUDGET,
//   Expense,
//   MonthOption,
//   CategoryFilter,
//   CategoryKey,
//   formatAmount,
//   formatCompactAmount,
//   formatDateLabel,
//   getCategoryMeta,
//   getDefaultDateForMonth,
//   getDaysInMonth,
//   getMonthKey,
//   getNextExpenseId,
//   loadCurrencySymbol,
//   loadExpensesWithHistory,
//   normalizeSequentialIds,
//   persistExpenses,
//   buildDynamicMonthOptions,
// } from "@/data/expenses";

// import { stylesMonthly as styles } from "@/styles/monthlyExpenses.styles";
// import { stylesExpensesHistory as monthStyles } from "@/styles/expensesHistory.styles";
// // ==========================================

// const CURRENT_MONTH_KEY = getMonthKey();
// const MONTHLY_BUDGETS_MAP_KEY = "monthly_budgets_map";


// function HighlightText({
//   text,
//   query,
//   style,
//   numberOfLines,
// }: {
//   text: string;
//   query: string;
//   style?: any;
//   numberOfLines?: number;
// }) {
//   const trimmed = query.trim();
//   if (!trimmed) {
//     return (
//       <Text style={style} numberOfLines={numberOfLines}>
//         {text}
//       </Text>
//     );
//   }

//   const escaped = trimmed.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
//   const parts = text.split(new RegExp(`(${escaped})`, "gi"));

//   return (
//     <Text style={style} numberOfLines={numberOfLines}>
//       {parts.map((part, index) =>
//         part.toLowerCase() === trimmed.toLowerCase() ? (
//           <Text
//             key={index}
//             style={{
//               backgroundColor: "#DCFCE7",
//               color: "#15803D",
//               fontWeight: "800",
//             }}
//           >
//             {part}
//           </Text>
//         ) : (
//           <Text key={index}>{part}</Text>
//         )
//       )}
//     </Text>
//   );
// }

// export default function MonthlyExpensesView() {
//   const { width } = useWindowDimensions();
//   const horizontalPadding = width >= 768 ? 40 : 20;

//   const [expenses, setExpenses] = useState<Expense[]>([]);
//   // Stores custom budgets per month key: { "2026-01": 5000, "2026-02": 7000 }
//   const [monthlyBudgetsMap, setMonthlyBudgetsMap] = useState<Record<string, number>>({});
//   const [currencySymbol, setCurrencySymbol] = useState<string>("R");

//   const [selectedMonthKey, setSelectedMonthKey] = useState<string>(CURRENT_MONTH_KEY);
//   const [monthModalVisible, setMonthModalVisible] = useState<boolean>(false);

//   const [searchQuery, setSearchQuery] = useState<string>("");
//   const [activeCategory, setActiveCategory] = useState<CategoryFilter>("All");

//   // const [addModalVisible, setAddModalVisible] = useState<boolean>(false);
//   // const [newTitle, setNewTitle] = useState<string>("");
//   // const [newAmount, setNewAmount] = useState<string>("");
//   // const [newCategory, setNewCategory] = useState<CategoryKey>("Food");
//   // const [newDate, setNewDate] = useState<string>(getTodayInputFallback());
//   // const [newNote, setNewNote] = useState<string>("");

//   const [budgetModalVisible, setBudgetModalVisible] = useState<boolean>(false);
//   const [budgetInput, setBudgetInput] = useState<string>(String(DEFAULT_MONTHLY_BUDGET));

//   const [focusedField, setFocusedField] = useState<string | null>(null);

//   // Dynamically generate available month options based on all recorded expenses + current month
//   const monthOptions = useMemo(
//     () => buildDynamicMonthOptions(expenses),
//     [expenses]
//   );

//   const selectedMonth =
//     monthOptions.find((month) => month.key === selectedMonthKey) ?? monthOptions[0];

//   // Derive budget for currently selected month (falls back to DEFAULT_MONTHLY_BUDGET)
//   const monthlyBudget = monthlyBudgetsMap[selectedMonth.key] ?? DEFAULT_MONTHLY_BUDGET;

//   useFocusEffect(
//     useCallback(() => {
//       let mounted = true;

//       const loadData = async () => {
//         try {
//           const [loadedExpenses, loadedBudgetsStr, loadedCurrency] = await Promise.all([
//             loadExpensesWithHistory(),
//             AsyncStorage.getItem(MONTHLY_BUDGETS_MAP_KEY),
//             loadCurrencySymbol(),
//           ]);

//           if (!mounted) return;

//           const parsedBudgetsMap = loadedBudgetsStr ? JSON.parse(loadedBudgetsStr) : {};

//           setExpenses(loadedExpenses);
//           setMonthlyBudgetsMap(parsedBudgetsMap);
//           setCurrencySymbol(loadedCurrency);
//         } catch (error) {
//           console.error("Failed to load monthly expenses data", error);
//         }
//       };

//       loadData();

//       return () => {
//         mounted = false;
//       };
//     }, [])
//   );

//   const monthSummaries = useMemo(() => {
//     const summaries = new Map<string, { count: number; total: number }>();

//     expenses.forEach((expense) => {
//       const monthKey = expense.date.slice(0, 7);
//       const current = summaries.get(monthKey) ?? { count: 0, total: 0 };
//       summaries.set(monthKey, {
//         count: current.count + 1,
//         total: current.total + expense.amount,
//       });
//     });

//     return summaries;
//   }, [expenses]);

//   const selectedMonthExpenses = useMemo(
//     () => expenses.filter((expense) => expense.date.startsWith(selectedMonth.key)),
//     [expenses, selectedMonth.key]
//   );

//   const totalSpent = useMemo(
//     () => selectedMonthExpenses.reduce((sum, expense) => sum + expense.amount, 0),
//     [selectedMonthExpenses]
//   );

//   const daysInMonth = getDaysInMonth(selectedMonth.key);
//   const daysCounted =
//     selectedMonth.key === CURRENT_MONTH_KEY ? new Date().getDate() : daysInMonth;
//   const dailyAverage = totalSpent / Math.max(daysCounted, 1);

//   const budgetPercent = monthlyBudget > 0 ? Math.round((totalSpent / monthlyBudget) * 100) : 0;
//   const isOverBudget = totalSpent > monthlyBudget;
//   const remainingBudget = Math.max(monthlyBudget - totalSpent, 0);

//   const categoryTotals = useMemo(
//     () =>
//       CATEGORIES.map((category) => ({
//         ...category,
//         total: selectedMonthExpenses
//           .filter((expense) => expense.category === category.key)
//           .reduce((sum, expense) => sum + expense.amount, 0),
//       }))
//         .filter((category) => category.total > 0)
//         .sort((a, b) => b.total - a.total),
//     [selectedMonthExpenses]
//   );

//   const visibleExpenses = useMemo(() => {
//     const query = searchQuery.trim().toLowerCase();

//     return selectedMonthExpenses
//       .filter((expense) => activeCategory === "All" || expense.category === activeCategory)
//       .filter((expense) => {
//         if (!query) return true;
//         return (
//           expense.title.toLowerCase().includes(query) ||
//           expense.category.toLowerCase().includes(query) ||
//           (expense.note ?? "").toLowerCase().includes(query)
//         );
//       })
//       .sort((a, b) => b.date.localeCompare(a.date) || b.id - a.id);
//   }, [selectedMonthExpenses, searchQuery, activeCategory]);

//   function getTodayInputFallback(): string {
//     const d = new Date();
//     return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
//   }

//   const notify = (title: string, message: string) => {
//     if (Platform.OS === "web") {
//       window.alert(`${title}\n\n${message}`);
//     } else {
//       Alert.alert(title, message);
//     }
//   };

//   const saveExpenses = async (nextExpenses: Expense[]) => {
//     setExpenses(nextExpenses);
//     try {
//       await persistExpenses(nextExpenses);
//     } catch (error) {
//       console.error("Failed to save expenses", error);
//     }
//   };

//   // const openAddModal = () => {
//   //   setNewTitle("");
//   //   setNewAmount("");
//   //   setNewCategory("Food");
//   //   setNewDate(getDefaultDateForMonth(selectedMonth));
//   //   setNewNote("");
//   //   setAddModalVisible(true);
//   // };

//   const handleAddExpense = () => {
//     const title = newTitle.trim();
//     const parsedAmount = Number(newAmount.replace(",", ".").trim());
//     const date = newDate.trim();

//     if (!title) {
//       notify("Missing details", "Please enter what you spent on.");
//       return;
//     }

//     if (!Number.isFinite(parsedAmount) || parsedAmount <= 0) {
//       notify("Invalid amount", "Please enter an amount greater than zero.");
//       return;
//     }

//     if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
//       notify("Invalid date", "Please use the YYYY-MM-DD format, for example 2026-10-29.");
//       return;
//     }

//     const newExpense: Expense = {
//       id: getNextExpenseId(expenses),
//       title,
//       amount: parsedAmount,
//       category: newCategory,
//       date,
//       note: newNote.trim() || undefined,
//     };

//     saveExpenses([newExpense, ...expenses]);

//     // Automatically switch to the month of the newly added expense
//     const expenseMonthKey = date.slice(0, 7);
//     setSelectedMonthKey(expenseMonthKey);

//     setAddModalVisible(false);
//   };

//   const handleDeleteExpense = (expense: Expense) => {
//     const removeExpense = () => {
//       const remaining = expenses.filter((item) => item.id !== expense.id);
//       saveExpenses(normalizeSequentialIds(remaining));
//     };

//     if (Platform.OS === "web") {
//       if (window.confirm(`Delete "${expense.title}"?`)) {
//         removeExpense();
//       }
//       return;
//     }

//     Alert.alert("Delete expense", `Remove "${expense.title}" from your expenses?`, [
//       { text: "Cancel", style: "cancel" },
//       { text: "Delete", style: "destructive", onPress: removeExpense },
//     ]);
//   };

//   const handleSelectMonth = (month: MonthOption) => {
//     setSelectedMonthKey(month.key);
//     setMonthModalVisible(false);
//     setSearchQuery("");
//     setActiveCategory("All");
//   };

//   const openBudgetModal = () => {
//     setBudgetInput(String(monthlyBudget));
//     setBudgetModalVisible(true);
//   };

//   const handleSaveBudget = async () => {
//     const parsedBudget = Number(budgetInput.replace(",", ".").trim());

//     if (!Number.isFinite(parsedBudget) || parsedBudget <= 0) {
//       notify("Invalid budget", "Please enter a monthly budget greater than zero.");
//       return;
//     }

//     const updatedBudgetsMap = {
//       ...monthlyBudgetsMap,
//       [selectedMonth.key]: parsedBudget,
//     };

//     setMonthlyBudgetsMap(updatedBudgetsMap);
//     setBudgetModalVisible(false);

//     try {
//       await AsyncStorage.setItem(
//         MONTHLY_BUDGETS_MAP_KEY,
//         JSON.stringify(updatedBudgetsMap)
//       );
//     } catch (error) {
//       console.error("Failed to save month budget", error);
//     }
//   };

//   const renderCategoryIcon = (category: CategoryKey) => {
//     const meta = getCategoryMeta(category);

//     return (
//       <View style={[styles.categoryIconWrap, { backgroundColor: meta.background }]}>
//         <Ionicons name={meta.icon} size={20} color={meta.color} />
//       </View>
//     );
//   };

//   // ---
// // Find matching month from the previous year (e.g., selected "2026-11" -> compares with "2025-11")
// const lastYearMonthKey = useMemo(() => {
//   const [year, month] = selectedMonth.key.split("-");
//   return `${Number(year) - 1}-${month}`;
// }, [selectedMonth.key]);

// const lastYearMonthExpenses = useMemo(
//   () => expenses.filter((expense) => expense.date.startsWith(lastYearMonthKey)),
//   [expenses, lastYearMonthKey]
// );

// const lastYearTotalSpent = useMemo(
//   () => lastYearMonthExpenses.reduce((sum, expense) => sum + expense.amount, 0),
//   [lastYearMonthExpenses]
// );

// const hasLastYearData = lastYearMonthExpenses.length > 0;

// const yoyDifference = totalSpent - lastYearTotalSpent;
// const yoyPercentChange =
//   lastYearTotalSpent > 0 ? Math.round((yoyDifference / lastYearTotalSpent) * 100) : 0;
// const isSpendingMore = yoyDifference > 0;
// // ---


// // NEW
// // Add to your state inside MonthlyExpensesView:
// const [datePickerVisible, setDatePickerVisible] = useState<boolean>(false);
// const [pickerYear, setPickerYear] = useState<number>(new Date().getFullYear());
// const [pickerMonth, setPickerMonth] = useState<number>(new Date().getMonth() + 1); // 1-12
// const [pickerDay, setPickerDay] = useState<number>(new Date().getDate());

// const openDatePicker = () => {
//   const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(newDate.trim());
//   if (match) {
//     const y = Number(match[1]);
//     const m = Math.min(Math.max(Number(match[2]), 1), 12);
//     const maxD = new Date(y, m, 0).getDate();
//     const d = Math.min(Math.max(Number(match[3]), 1), maxD);
//     setPickerYear(y);
//     setPickerMonth(m);
//     setPickerDay(d);
//   } else {
//     const now = new Date();
//     setPickerYear(now.getFullYear());
//     setPickerMonth(now.getMonth() + 1);
//     setPickerDay(now.getDate());
//   }
//   setDatePickerVisible(true);
// };

// const applyPickedDate = () => {
//   const maxDay = new Date(pickerYear, pickerMonth, 0).getDate();
//   const safeDay = Math.min(pickerDay, maxDay);
//   const formatted = `${pickerYear}-${String(pickerMonth).padStart(2, "0")}-${String(safeDay).padStart(2, "0")}`;
//   setNewDate(formatted);
//   setDatePickerVisible(false);
// };

// const setQuickDate = (offsetDays: number) => {
//   const d = new Date();
//   d.setDate(d.getDate() + offsetDays);
//   const formatted = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
//   setNewDate(formatted);
// };


// const mainScrollRef = React.useRef<ScrollView>(null);
//   const [listSectionY, setListSectionY] = useState<number>(0);

//   // Add / Edit modal state (editingExpenseId === null means creating new)
//   const [addModalVisible, setAddModalVisible] = useState<boolean>(false);
//   const [editingExpenseId, setEditingExpenseId] = useState<number | null>(null);
//   const [newTitle, setNewTitle] = useState<string>("");
//   const [newAmount, setNewAmount] = useState<string>("");
//   const [newCategory, setNewCategory] = useState<CategoryKey>("Food");
//   const [newDate, setNewDate] = useState<string>(getTodayInputFallback());
//   const [newNote, setNewNote] = useState<string>("");

//   const openAddModal = () => {
//     setEditingExpenseId(null);
//     setNewTitle("");
//     setNewAmount("");
//     setNewCategory("Food");
//     setNewDate(getDefaultDateForMonth(selectedMonth));
//     setNewNote("");
//     setAddModalVisible(true);
//   };

//   const openEditModal = (expense: Expense) => {
//     setEditingExpenseId(expense.id);
//     setNewTitle(expense.title);
//     setNewAmount(String(expense.amount));
//     setNewCategory(expense.category);
//     setNewDate(expense.date);
//     setNewNote(expense.note ?? "");
//     setAddModalVisible(true);
//   };

//   const handleSaveExpense = () => {
//     const title = newTitle.trim();
//     const parsedAmount = Number(newAmount.replace(",", ".").trim());
//     const date = newDate.trim();

//     if (!title) {
//       notify("Missing details", "Please enter what you spent on.");
//       return;
//     }

//     if (!Number.isFinite(parsedAmount) || parsedAmount <= 0) {
//       notify("Invalid amount", "Please enter an amount greater than zero.");
//       return;
//     }

//     if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
//       notify("Invalid date", "Please use the YYYY-MM-DD format, for example 2026-10-29.");
//       return;
//     }

//     const expenseMonthKey = date.slice(0, 7);

//     if (editingExpenseId !== null) {
//       const updatedExpenses = expenses.map((item) =>
//         item.id === editingExpenseId
//           ? {
//               ...item,
//               title,
//               amount: parsedAmount,
//               category: newCategory,
//               date,
//               note: newNote.trim() || undefined,
//             }
//           : item
//       );
//       saveExpenses(updatedExpenses);
//     } else {
//       const newExpense: Expense = {
//         id: getNextExpenseId(expenses),
//         title,
//         amount: parsedAmount,
//         category: newCategory,
//         date,
//         note: newNote.trim() || undefined,
//       };
//       saveExpenses([newExpense, ...expenses]);
//     }

//     setSelectedMonthKey(expenseMonthKey);
//     setEditingExpenseId(null);
//     setAddModalVisible(false);
//   };

//   const scrollToResults = () => {
//     if (listSectionY > 0) {
//       mainScrollRef.current?.scrollTo({
//         y: Math.max(listSectionY - 90, 0),
//         animated: true,
//       });
//     }
//   };


// // ------------------------------------------------

//   return (
//      <>
//           <Head>
//             <title>Monthly Expenses</title>
//           </Head>

//     <KeyboardAvoidingView
//       behavior={Platform.OS === "ios" ? "padding" : undefined}
//       style={[styles.outerContainer, { paddingHorizontal: horizontalPadding }]}
//     >
//         <ScrollView
//           ref={mainScrollRef}
//           contentContainerStyle={[styles.scrollContent, { paddingBottom: 140 }]}
//           showsVerticalScrollIndicator={false}
//           keyboardShouldPersistTaps="handled"
//           keyboardDismissMode="on-drag"
//         >
//           <View style={styles.contentWrapper}>
//             {/* ... Header, Month Combobox, Summary Card, YoY Card ... */}

//             {/* Enhanced Search Bar */}
//             <View style={styles.searchContainer}>
//               <Ionicons name="search" size={18} color="#9CA3AF" style={styles.searchIcon} />
//               <TextInput
//                 style={styles.searchInput}
//                 placeholder={`Search ${selectedMonth.label} by title, category, or note...`}
//                 placeholderTextColor="#9CA3AF"
//                 value={searchQuery}
//                 returnKeyType="search"
//                 onFocus={scrollToResults}
//                 onSubmitEditing={scrollToResults}
//                 onChangeText={(text) => {
//                   setSearchQuery(text);
//                   if (text.trim().length === 1) {
//                     scrollToResults();
//                   }
//                 }}
//               />
//               {searchQuery.trim().length > 0 && (
//                 <View
//                   style={{
//                     backgroundColor: "#ECFDF5",
//                     paddingHorizontal: 8,
//                     paddingVertical: 3,
//                     borderRadius: 999,
//                     marginRight: 6,
//                   }}
//                 >
//                   <Text style={{ fontSize: 11, fontWeight: "700", color: "#15803D" }}>
//                     {visibleExpenses.length} {visibleExpenses.length === 1 ? "match" : "matches"}
//                   </Text>
//                 </View>
//               )}
//               {searchQuery.length > 0 && (
//                 <Pressable onPress={() => setSearchQuery("")} hitSlop={8}>
//                   <Ionicons name="close-circle" size={18} color="#9CA3AF" />
//                 </Pressable>
//               )}
//             </View>

//             {/* Category filters */}
//             <ScrollView
//               horizontal
//               showsHorizontalScrollIndicator={false}
//               keyboardShouldPersistTaps="handled"
//               style={styles.chipsScroll}
//               contentContainerStyle={styles.chipsRow}
//             >
//               {/* ...existing category chips... */}
//             </ScrollView>

//             {/* Hide category breakdown chart while actively searching so results stay right below the search bar */}
//             {categoryTotals.length > 0 && searchQuery.trim().length === 0 && (
//               <View style={styles.breakdownCard}>
//                 {/* ...existing categoryTotals breakdown... */}
//               </View>
//             )}

//             {/* Expense list for the selected month */}
//             <View
//               style={styles.listSection}
//               onLayout={(event) => setListSectionY(event.nativeEvent.layout.y)}
//             >
//               <View style={styles.listHeaderRow}>
//                 <Text style={styles.sectionTitle}>
//                   {searchQuery.trim()
//                     ? `Search results in ${selectedMonth.shortLabel}`
//                     : `Expenses in ${selectedMonth.shortLabel}`}
//                 </Text>
//                 <Text style={styles.sectionCount}>{visibleExpenses.length} shown</Text>
//               </View>

//               {visibleExpenses.length === 0 ? (
//                 <View style={styles.emptyCard}>
//                   <Ionicons
//                     name={searchQuery.trim() ? "search-outline" : "calendar-outline"}
//                     size={48}
//                     color="#D1D5DB"
//                   />
//                   <Text style={styles.emptyTitle}>
//                     {searchQuery.trim()
//                       ? `No matches for "${searchQuery.trim()}"`
//                       : `No expenses in ${selectedMonth.label}`}
//                   </Text>
//                   <Text style={styles.emptyText}>
//                     {searchQuery.trim()
//                       ? "Try a different keyword or clear your active filters."
//                       : "Add an expense for this month or choose another month from the selector."}
//                   </Text>
//                   {(searchQuery.trim().length > 0 || activeCategory !== "All") && (
//                     <Pressable
//                       onPress={() => {
//                         setSearchQuery("");
//                         setActiveCategory("All");
//                       }}
//                       style={{
//                         marginTop: 12,
//                         paddingHorizontal: 14,
//                         paddingVertical: 8,
//                         borderRadius: 999,
//                         backgroundColor: "#ECFDF5",
//                       }}
//                     >
//                       <Text style={{ color: "#15803D", fontWeight: "700", fontSize: 13 }}>
//                         Clear search & filters
//                       </Text>
//                     </Pressable>
//                   )}
//                 </View>
//               ) : (
//                 visibleExpenses.map((expense) => {
//                   const meta = getCategoryMeta(expense.category);

//                   return (
//                     <Pressable
//                       key={expense.id}
//                       style={styles.expenseCard}
//                       onPress={() => openEditModal(expense)}
//                       accessibilityRole="button"
//                       accessibilityLabel={`Edit ${expense.title}`}
//                     >
//                       {renderCategoryIcon(expense.category)}

//                       <View style={styles.expenseDetails}>
//                         <HighlightText
//                           text={expense.title}
//                           query={searchQuery}
//                           style={styles.expenseTitle}
//                           numberOfLines={1}
//                         />
//                         <Text style={styles.expenseMeta}>
//                           <HighlightText
//                             text={meta.label}
//                             query={searchQuery}
//                             style={styles.expenseMeta}
//                           />{" "}
//                           · {formatDateLabel(expense.date)}
//                         </Text>
//                         {expense.note ? (
//                           <HighlightText
//                             text={expense.note}
//                             query={searchQuery}
//                             style={styles.expenseNote}
//                             numberOfLines={1}
//                           />
//                         ) : null}
//                       </View>

//                       <View style={styles.expenseRight}>
//                         <Text style={styles.expenseAmount}>
//                           -{currencySymbol} {formatAmount(expense.amount)}
//                         </Text>
//                         <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
//                           <Pressable
//                             style={styles.deleteButton}
//                             onPress={() => openEditModal(expense)}
//                             hitSlop={8}
//                             accessibilityLabel={`Edit ${expense.title}`}
//                           >
//                             <Ionicons name="create-outline" size={16} color="#15803D" />
//                           </Pressable>
//                           <Pressable
//                             style={styles.deleteButton}
//                             onPress={() => handleDeleteExpense(expense)}
//                             hitSlop={8}
//                             accessibilityLabel={`Delete ${expense.title}`}
//                           >
//                             <Ionicons name="trash-outline" size={16} color="#9CA3AF" />
//                           </Pressable>
//                         </View>
//                       </View>
//                     </Pressable>
//                   );
//                 })
//               )}
//             </View>
//           </View>
//         </ScrollView>

//       {/* === MODALS */}
//       {/* --- Month picker */}
//       <Modal
//         animationType="fade"
//         transparent
//         visible={monthModalVisible}
//         onRequestClose={() => setMonthModalVisible(false)}
//       >
//         <View style={monthStyles.monthModalOverlay}>
//           <View style={monthStyles.monthModalCard}>
//             <View style={monthStyles.monthModalHeader}>
//               <Text style={monthStyles.monthModalTitle}>Choose a month</Text>
//               <Pressable onPress={() => setMonthModalVisible(false)} hitSlop={8}>
//                 <Ionicons name="close" size={24} color="#111827" />
//               </Pressable>
//             </View>

//             <Text style={monthStyles.monthModalSubtitle}>
//               View any month with recorded expenses or the current month.
//             </Text>

//             <ScrollView
//               style={monthStyles.monthOptionsScroll}
//               showsVerticalScrollIndicator={false}
//             >
//               {monthOptions.map((month) => {
//                 const summary = monthSummaries.get(month.key);
//                 const isActive = month.key === selectedMonthKey;
//                 const isCurrent = month.key === CURRENT_MONTH_KEY;
//                 const count = summary?.count ?? 0;
//                 const total = summary?.total ?? 0;

//                 return (
//                   <Pressable
//                     key={month.key}
//                     style={[monthStyles.monthOption, isActive && monthStyles.monthOptionActive]}
//                     onPress={() => handleSelectMonth(month)}
//                   >
//                     <View style={monthStyles.monthOptionLeft}>
//                       <Text
//                         style={[
//                           monthStyles.monthOptionLabel,
//                           isActive && monthStyles.monthOptionLabelActive,
//                         ]}
//                       >
//                         {month.label}
//                       </Text>
//                       <Text style={monthStyles.monthOptionMeta}>
//                         {count} {count === 1 ? "expense" : "expenses"}
//                         {isCurrent ? " · Current month" : ""}
//                       </Text>
//                     </View>

//                     <View style={monthStyles.monthOptionRight}>
//                       <Text
//                         style={[
//                           monthStyles.monthOptionTotal,
//                           isActive && monthStyles.monthOptionTotalActive,
//                         ]}
//                       >
//                         {count > 0
//                           ? `${currencySymbol} ${formatCompactAmount(total)}`
//                           : "—"}
//                       </Text>
//                       {isActive && (
//                         <Ionicons
//                           name="checkmark-circle"
//                           size={18}
//                           color="#15803D"
//                           style={monthStyles.monthOptionCheck}
//                         />
//                       )}
//                     </View>
//                   </Pressable>
//                 );
//               })}
//             </ScrollView>
//           </View>
//         </View>
//       </Modal>

//       {/* --- Add expense modal */}
    
// <Modal
//   animationType="slide"
//   transparent
//   visible={addModalVisible}
//   onRequestClose={() => setAddModalVisible(false)}
// >
//   <KeyboardAvoidingView
//     behavior={Platform.OS === "ios" ? "padding" : "height"}
//     style={[styles.modalOverlay, { justifyContent: "flex-end" }]}
//   >
//     <View
//       style={[
//         styles.modalContent,
//         {
//           maxHeight: "88%",
//           width: "100%",
//         },
//       ]}
//     >
//       <View style={styles.modalHeader}>
//         {/* <Text style={styles.modalTitle}>New Expense</Text> */}
        
//         <Text style={styles.modalTitle}>
//   {editingExpenseId !== null ? "Edit Expense" : "New Expense"}
// </Text>
//         <Pressable onPress={() => setAddModalVisible(false)} hitSlop={8}>
//           <Ionicons name="close" size={24} color="#111827" />
//         </Pressable>
//       </View>

//       <ScrollView
//         showsVerticalScrollIndicator={false}
//         keyboardShouldPersistTaps="handled"
//         contentContainerStyle={{ paddingBottom: 28 }}
//       >
//         <Text style={styles.inputLabel}>What did you spend on?</Text>
//         <TextInput
//           style={[
//             styles.textInput,
//             focusedField === "title" && { borderColor: "#1aaa00", backgroundColor: "#FFFFFF" },
//           ]}
//           // @ts-ignore
//           outlineStyle="none"
//           placeholder="e.g. Weekly groceries"
//           placeholderTextColor="#9CA3AF"
//           value={newTitle}
//           onChangeText={setNewTitle}
//           onFocus={() => setFocusedField("title")}
//           onBlur={() => setFocusedField(null)}
//         />

//         <Text style={styles.inputLabel}>Amount ({currencySymbol})</Text>
//         <TextInput
//           style={[
//             styles.textInput,
//             styles.amountInput,
//             focusedField === "amount" && { borderColor: "#1aaa00", backgroundColor: "#FFFFFF" },
//           ]}
//           // @ts-ignore
//           outlineStyle="none"
//           placeholder="0.00"
//           placeholderTextColor="#9CA3AF"
//           keyboardType="decimal-pad"
//           value={newAmount}
//           onChangeText={setNewAmount}
//           onFocus={() => setFocusedField("amount")}
//           onBlur={() => setFocusedField(null)}
//         />

//         <Text style={styles.inputLabel}>Category</Text>
//         <View style={styles.categoryPicker}>
//           {CATEGORIES.map((category) => {
//             const isActive = newCategory === category.key;
//             return (
//               <Pressable
//                 key={category.key}
//                 style={[styles.categoryOption, isActive && styles.categoryOptionActive]}
//                 onPress={() => setNewCategory(category.key)}
//               >
//                 <Ionicons
//                   name={category.icon}
//                   size={16}
//                   color={isActive ? "#B45309" : category.color}
//                 />
//                 <Text style={[styles.categoryOptionText, isActive && styles.categoryOptionTextActive]}>
//                   {category.label}
//                 </Text>
//               </Pressable>
//             );
//           })}
//         </View>

//         {/* Date: Manual input + Picker button + Quick presets */}
//         <Text style={styles.inputLabel}>Date (pick or type YYYY-MM-DD)</Text>
//         <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
//           <TextInput
//             style={[
//               styles.textInput,
//               { flex: 1, marginTop: 0 },
//               focusedField === "date" && { borderColor: "#1aaa00", backgroundColor: "#FFFFFF" },
//             ]}
//             // @ts-ignore
//             outlineStyle="none"
//             placeholder="YYYY-MM-DD"
//             placeholderTextColor="#9CA3AF"
//             value={newDate}
//             onChangeText={setNewDate}
//             autoCapitalize="none"
//             onFocus={() => setFocusedField("date")}
//             onBlur={() => setFocusedField(null)}
//           />

//           <Pressable
//             onPress={openDatePicker}
//             accessibilityLabel="Open date picker"
//             style={{
//               height: 46,
//               paddingHorizontal: 14,
//               borderRadius: 12,
//               backgroundColor: "#ECFDF5",
//               borderWidth: 1,
//               borderColor: "#1aaa00",
//               flexDirection: "row",
//               alignItems: "center",
//               justifyContent: "center",
//               gap: 6,
//             }}
//           >
//             <Ionicons name="calendar-outline" size={18} color="#15803D" />
//             <Text style={{ color: "#15803D", fontWeight: "700", fontSize: 13 }}>Pick</Text>
//           </Pressable>
//         </View>

//         <View style={{ flexDirection: "row", gap: 8, marginTop: 8 }}>
//           <Pressable
//             onPress={() => setQuickDate(0)}
//             style={{
//               paddingHorizontal: 10,
//               paddingVertical: 6,
//               borderRadius: 999,
//               backgroundColor: "#F3F4F6",
//             }}
//           >
//             <Text style={{ fontSize: 12, fontWeight: "600", color: "#374151" }}>Today</Text>
//           </Pressable>

//           <Pressable
//             onPress={() => setQuickDate(-1)}
//             style={{
//               paddingHorizontal: 10,
//               paddingVertical: 6,
//               borderRadius: 999,
//               backgroundColor: "#F3F4F6",
//             }}
//           >
//             <Text style={{ fontSize: 12, fontWeight: "600", color: "#374151" }}>Yesterday</Text>
//           </Pressable>

//           <Pressable
//             onPress={() => {
//               const firstOfMonth = `${selectedMonth.key}-01`;
//               setNewDate(firstOfMonth);
//             }}
//             style={{
//               paddingHorizontal: 10,
//               paddingVertical: 6,
//               borderRadius: 999,
//               backgroundColor: "#F3F4F6",
//             }}
//           >
//             <Text style={{ fontSize: 12, fontWeight: "600", color: "#374151" }}>
//               1st of {selectedMonth.shortLabel}
//             </Text>
//           </Pressable>
//         </View>

//         <Text style={styles.inputLabel}>Note (optional)</Text>
//         <TextInput
//           style={[
//             styles.textInput,
//             focusedField === "note" && { borderColor: "#1aaa00", backgroundColor: "#FFFFFF" },
//           ]}
//           // @ts-ignore
//           outlineStyle="none"
//           placeholder="e.g. Paid by card"
//           placeholderTextColor="#9CA3AF"
//           value={newNote}
//           onChangeText={setNewNote}
//           onFocus={() => setFocusedField("note")}
//           onBlur={() => setFocusedField(null)}
//         />

//         <View style={styles.modalActions}>
//           <Pressable style={styles.cancelButton} onPress={() => setAddModalVisible(false)}>
//             <Text style={styles.cancelButtonText}>Cancel</Text>
//           </Pressable>

//           {/* <Pressable style={styles.saveButton} onPress={handleAddExpense}>
//             <Ionicons name="checkmark" size={18} color="#FFFFFF" />
//             <Text style={styles.saveButtonText}>Save Expense</Text>
//           </Pressable> */}

// <Pressable style={styles.saveButton} onPress={handleSaveExpense}>
//   <Ionicons name="checkmark" size={18} color="#FFFFFF" />
//   <Text style={styles.saveButtonText}>
//     {editingExpenseId !== null ? "Update Expense" : "Save Expense"}
//   </Text>
// </Pressable>

//         </View>
//       </ScrollView>
//     </View>
//   </KeyboardAvoidingView>
// </Modal>

// {/* --- Date Picker Modal */}
// <Modal
//   animationType="fade"
//   transparent
//   visible={datePickerVisible}
//   onRequestClose={() => setDatePickerVisible(false)}
// >
//   <View
//     style={{
//       flex: 1,
//       backgroundColor: "rgba(0, 0, 0, 0.55)",
//       justifyContent: "center",
//       alignItems: "center",
//       padding: 20,
//     }}
//   >
//     <View
//       style={{
//         width: "100%",
//         maxWidth: 360,
//         backgroundColor: "#FFFFFF",
//         borderRadius: 20,
//         padding: 20,
//         gap: 16,
//       }}
//     >
//       <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
//         <Text style={{ fontSize: 18, fontWeight: "800", color: "#111827" }}>Select Date</Text>
//         <Pressable onPress={() => setDatePickerVisible(false)} hitSlop={8}>
//           <Ionicons name="close" size={22} color="#111827" />
//         </Pressable>
//       </View>

//       {/* Year & Month Stepper */}
//       <View style={{ flexDirection: "row", justifyContent: "space-between", gap: 10 }}>
//         <View
//           style={{
//             flex: 1,
//             flexDirection: "row",
//             alignItems: "center",
//             justifyContent: "space-between",
//             backgroundColor: "#F3F4F6",
//             borderRadius: 12,
//             paddingHorizontal: 10,
//             paddingVertical: 8,
//           }}
//         >
//           <Pressable onPress={() => setPickerYear((y) => y - 1)} hitSlop={8}>
//             <Ionicons name="chevron-back" size={18} color="#111827" />
//           </Pressable>
//           <Text style={{ fontWeight: "700", fontSize: 15, color: "#111827" }}>{pickerYear}</Text>
//           <Pressable onPress={() => setPickerYear((y) => y + 1)} hitSlop={8}>
//             <Ionicons name="chevron-forward" size={18} color="#111827" />
//           </Pressable>
//         </View>

//         <View
//           style={{
//             flex: 1,
//             flexDirection: "row",
//             alignItems: "center",
//             justifyContent: "space-between",
//             backgroundColor: "#F3F4F6",
//             borderRadius: 12,
//             paddingHorizontal: 10,
//             paddingVertical: 8,
//           }}
//         >
//           <Pressable
//             onPress={() => setPickerMonth((m) => (m === 1 ? 12 : m - 1))}
//             hitSlop={8}
//           >
//             <Ionicons name="chevron-back" size={18} color="#111827" />
//           </Pressable>
//           <Text style={{ fontWeight: "700", fontSize: 15, color: "#111827" }}>
//             {String(pickerMonth).padStart(2, "0")}
//           </Text>
//           <Pressable
//             onPress={() => setPickerMonth((m) => (m === 12 ? 1 : m + 1))}
//             hitSlop={8}
//           >
//             <Ionicons name="chevron-forward" size={18} color="#111827" />
//           </Pressable>
//         </View>
//       </View>

//       {/* Day Grid */}
//       <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 6 }}>
//         {Array.from(
//           { length: new Date(pickerYear, pickerMonth, 0).getDate() },
//           (_, idx) => idx + 1
//         ).map((dayNum) => {
//           const isSelected = pickerDay === dayNum;
//           return (
//             <Pressable
//               key={dayNum}
//               onPress={() => setPickerDay(dayNum)}
//               style={{
//                 width: "12.5%",
//                 aspectRatio: 1,
//                 borderRadius: 10,
//                 alignItems: "center",
//                 justifyContent: "center",
//                 backgroundColor: isSelected ? "#1aaa00" : "#F9FAFB",
//                 borderWidth: 1,
//                 borderColor: isSelected ? "#1aaa00" : "#E5E7EB",
//               }}
//             >
//               <Text
//                 style={{
//                   fontSize: 13,
//                   fontWeight: isSelected ? "700" : "500",
//                   color: isSelected ? "#FFFFFF" : "#111827",
//                 }}
//               >
//                 {dayNum}
//               </Text>
//             </Pressable>
//           );
//         })}
//       </View>

//       <View style={{ flexDirection: "row", justifyContent: "flex-end", gap: 10 }}>
//         <Pressable
//           onPress={() => setDatePickerVisible(false)}
//           style={{
//             paddingHorizontal: 16,
//             paddingVertical: 10,
//             borderRadius: 10,
//             backgroundColor: "#F3F4F6",
//           }}
//         >
//           <Text style={{ fontWeight: "600", color: "#374151" }}>Cancel</Text>
//         </Pressable>

//         <Pressable
//           onPress={applyPickedDate}
//           style={{
//             paddingHorizontal: 18,
//             paddingVertical: 10,
//             borderRadius: 10,
//             backgroundColor: "#1aaa00",
//           }}
//         >
//           <Text style={{ fontWeight: "700", color: "#FFFFFF" }}>Use Date</Text>
//         </Pressable>
//       </View>
//     </View>
//   </View>
// </Modal>


//       {/* --- Monthly budget modal */}
//       <Modal
//         animationType="fade"
//         transparent
//         visible={budgetModalVisible}
//         onRequestClose={() => setBudgetModalVisible(false)}
//       >
//         <View style={styles.budgetModalOverlay}>
//           <View style={styles.budgetModalCard}>
//             <View style={styles.modalHeader}>
//               <Text style={styles.modalTitle}>Budget for {selectedMonth.shortLabel}</Text>
//               <Pressable onPress={() => setBudgetModalVisible(false)} hitSlop={8}>
//                 <Ionicons name="close" size={24} color="#111827" />
//               </Pressable>
//             </View>

//             <Text style={styles.budgetHelpText}>
//               Set how much you plan to spend in {selectedMonth.label}. Each month can have its own unique budget target.
//             </Text>

//             <Text style={styles.inputLabel}>Budget amount ({currencySymbol})</Text>
//             <TextInput
//               style={[
//                 styles.textInput,
//                 styles.amountInput,
//                 focusedField === "budget" && { borderColor: "#1aaa00", backgroundColor: "#FFFFFF" },
//               ]}
//               placeholder="5000"
//               placeholderTextColor="#9CA3AF"
//               keyboardType="decimal-pad"
//               value={budgetInput}
//               onChangeText={setBudgetInput}
//               onFocus={() => setFocusedField("budget")}
//               onBlur={() => setFocusedField(null)}
//             />

//             <View style={styles.modalActions}>
//               <Pressable style={styles.cancelButton} onPress={() => setBudgetModalVisible(false)}>
//                 <Text style={styles.cancelButtonText}>Cancel</Text>
//               </Pressable>

//               <Pressable style={styles.saveButton} onPress={handleSaveBudget}>
//                 <Text style={styles.saveButtonText}>Save Budget</Text>
//               </Pressable>
//             </View>
//           </View>
//         </View>
//       </Modal>
//     </KeyboardAvoidingView>

//     </>
//   );
// }



// newer2
import React, { useCallback, useMemo, useRef, useState } from "react";
import {
  Alert,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  useWindowDimensions,
  View,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useFocusEffect } from "expo-router";
import Head from "expo-router/head";

import {
  CATEGORIES,
  DEFAULT_MONTHLY_BUDGET,
  Expense,
  MonthOption,
  CategoryFilter,
  CategoryKey,
  formatAmount,
  formatCompactAmount,
  formatDateLabel,
  getCategoryMeta,
  getDefaultDateForMonth,
  getDaysInMonth,
  getMonthKey,
  getNextExpenseId,
  loadCurrencySymbol,
  loadExpensesWithHistory,
  normalizeSequentialIds,
  persistExpenses,
  buildDynamicMonthOptions,
} from "@/data/expenses";

import { stylesMonthly as styles } from "@/styles/monthlyExpenses.styles";
import { stylesExpensesHistory as monthStyles } from "@/styles/expensesHistory.styles";
// ==========================================

const CURRENT_MONTH_KEY = getMonthKey();
const MONTHLY_BUDGETS_MAP_KEY = "monthly_budgets_map";

function getTodayInputFallback(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(
    d.getDate()
  ).padStart(2, "0")}`;
}

function HighlightText({
  text,
  query,
  style,
  numberOfLines,
}: {
  text: string;
  query: string;
  style?: any;
  numberOfLines?: number;
}) {
  const trimmed = query.trim();
  if (!trimmed) {
    return (
      <Text style={style} numberOfLines={numberOfLines}>
        {text}
      </Text>
    );
  }

  const escaped = trimmed.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const parts = text.split(new RegExp(`(${escaped})`, "gi"));

  return (
    <Text style={style} numberOfLines={numberOfLines}>
      {parts.map((part, index) =>
        part.toLowerCase() === trimmed.toLowerCase() ? (
          <Text
            key={index}
            style={{
              backgroundColor: "#DCFCE7",
              color: "#15803D",
              fontWeight: "800",
            }}
          >
            {part}
          </Text>
        ) : (
          <Text key={index}>{part}</Text>
        )
      )}
    </Text>
  );
}

export default function MonthlyExpensesView() {
  const { width } = useWindowDimensions();
  const horizontalPadding = width >= 768 ? 40 : 20;

  const mainScrollRef = useRef<ScrollView>(null);
  const [listSectionY, setListSectionY] = useState<number>(0);

  const [expenses, setExpenses] = useState<Expense[]>([]);
  // Stores custom budgets per month key: { "2026-01": 5000, "2026-02": 7000 }
  const [monthlyBudgetsMap, setMonthlyBudgetsMap] = useState<Record<string, number>>({});
  const [currencySymbol, setCurrencySymbol] = useState<string>("R");

  const [selectedMonthKey, setSelectedMonthKey] = useState<string>(CURRENT_MONTH_KEY);
  const [monthModalVisible, setMonthModalVisible] = useState<boolean>(false);

  const [searchQuery, setSearchQuery] = useState<string>("");
  const [activeCategory, setActiveCategory] = useState<CategoryFilter>("All");

  // Add / Edit Expense modal state (editingExpenseId === null creates a new expense)
  const [addModalVisible, setAddModalVisible] = useState<boolean>(false);
  const [editingExpenseId, setEditingExpenseId] = useState<number | null>(null);
  const [newTitle, setNewTitle] = useState<string>("");
  const [newAmount, setNewAmount] = useState<string>("");
  const [newCategory, setNewCategory] = useState<CategoryKey>("Food");
  const [newDate, setNewDate] = useState<string>(getTodayInputFallback());
  const [newNote, setNewNote] = useState<string>("");

  // Date picker modal state
  const [datePickerVisible, setDatePickerVisible] = useState<boolean>(false);
  const [pickerYear, setPickerYear] = useState<number>(new Date().getFullYear());
  const [pickerMonth, setPickerMonth] = useState<number>(new Date().getMonth() + 1);
  const [pickerDay, setPickerDay] = useState<number>(new Date().getDate());

  const [budgetModalVisible, setBudgetModalVisible] = useState<boolean>(false);
  const [budgetInput, setBudgetInput] = useState<string>(String(DEFAULT_MONTHLY_BUDGET));

  const [focusedField, setFocusedField] = useState<string | null>(null);

  // Dynamically generate available month options based on all recorded expenses + current month
  const monthOptions = useMemo(
    () => buildDynamicMonthOptions(expenses),
    [expenses]
  );

  const selectedMonth =
    monthOptions.find((month) => month.key === selectedMonthKey) ?? monthOptions[0];

  // Derive budget for currently selected month (falls back to DEFAULT_MONTHLY_BUDGET)
  const monthlyBudget = monthlyBudgetsMap[selectedMonth.key] ?? DEFAULT_MONTHLY_BUDGET;

  useFocusEffect(
    useCallback(() => {
      let mounted = true;

      const loadData = async () => {
        try {
          const [loadedExpenses, loadedBudgetsStr, loadedCurrency] = await Promise.all([
            loadExpensesWithHistory(),
            AsyncStorage.getItem(MONTHLY_BUDGETS_MAP_KEY),
            loadCurrencySymbol(),
          ]);

          if (!mounted) return;

          const parsedBudgetsMap = loadedBudgetsStr ? JSON.parse(loadedBudgetsStr) : {};

          setExpenses(loadedExpenses);
          setMonthlyBudgetsMap(parsedBudgetsMap);
          setCurrencySymbol(loadedCurrency);
        } catch (error) {
          console.error("Failed to load monthly expenses data", error);
        }
      };

      loadData();

      return () => {
        mounted = false;
      };
    }, [])
  );

  const monthSummaries = useMemo(() => {
    const summaries = new Map<string, { count: number; total: number }>();

    expenses.forEach((expense) => {
      const monthKey = expense.date.slice(0, 7);
      const current = summaries.get(monthKey) ?? { count: 0, total: 0 };
      summaries.set(monthKey, {
        count: current.count + 1,
        total: current.total + expense.amount,
      });
    });

    return summaries;
  }, [expenses]);

  const selectedMonthExpenses = useMemo(
    () => expenses.filter((expense) => expense.date.startsWith(selectedMonth.key)),
    [expenses, selectedMonth.key]
  );

  const totalSpent = useMemo(
    () => selectedMonthExpenses.reduce((sum, expense) => sum + expense.amount, 0),
    [selectedMonthExpenses]
  );

  const daysInMonth = getDaysInMonth(selectedMonth.key);
  const daysCounted =
    selectedMonth.key === CURRENT_MONTH_KEY ? new Date().getDate() : daysInMonth;
  const dailyAverage = totalSpent / Math.max(daysCounted, 1);

  const budgetPercent = monthlyBudget > 0 ? Math.round((totalSpent / monthlyBudget) * 100) : 0;
  const isOverBudget = totalSpent > monthlyBudget;
  const remainingBudget = Math.max(monthlyBudget - totalSpent, 0);

  const categoryTotals = useMemo(
    () =>
      CATEGORIES.map((category) => ({
        ...category,
        total: selectedMonthExpenses
          .filter((expense) => expense.category === category.key)
          .reduce((sum, expense) => sum + expense.amount, 0),
      }))
        .filter((category) => category.total > 0)
        .sort((a, b) => b.total - a.total),
    [selectedMonthExpenses]
  );

  const visibleExpenses = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return selectedMonthExpenses
      .filter((expense) => activeCategory === "All" || expense.category === activeCategory)
      .filter((expense) => {
        if (!query) return true;
        const categoryLabel = getCategoryMeta(expense.category).label.toLowerCase();
        return (
          expense.title.toLowerCase().includes(query) ||
          expense.category.toLowerCase().includes(query) ||
          categoryLabel.includes(query) ||
          (expense.note ?? "").toLowerCase().includes(query)
        );
      })
      .sort((a, b) => b.date.localeCompare(a.date) || b.id - a.id);
  }, [selectedMonthExpenses, searchQuery, activeCategory]);

  // Year-over-Year comparison helpers
  const lastYearMonthKey = useMemo(() => {
    const [year, month] = selectedMonth.key.split("-");
    return `${Number(year) - 1}-${month}`;
  }, [selectedMonth.key]);

  const lastYearMonthExpenses = useMemo(
    () => expenses.filter((expense) => expense.date.startsWith(lastYearMonthKey)),
    [expenses, lastYearMonthKey]
  );

  const lastYearTotalSpent = useMemo(
    () => lastYearMonthExpenses.reduce((sum, expense) => sum + expense.amount, 0),
    [lastYearMonthExpenses]
  );

  const hasLastYearData = lastYearMonthExpenses.length > 0;
  const yoyDifference = totalSpent - lastYearTotalSpent;
  const yoyPercentChange =
    lastYearTotalSpent > 0 ? Math.round((yoyDifference / lastYearTotalSpent) * 100) : 0;
  const isSpendingMore = yoyDifference > 0;

  const notify = (title: string, message: string) => {
    if (Platform.OS === "web") {
      window.alert(`${title}\n\n${message}`);
    } else {
      Alert.alert(title, message);
    }
  };

  const saveExpenses = async (nextExpenses: Expense[]) => {
    setExpenses(nextExpenses);
    try {
      await persistExpenses(nextExpenses);
    } catch (error) {
      console.error("Failed to save expenses", error);
    }
  };

  // const scrollToResults = () => {
  //   if (listSectionY > 0) {
  //     mainScrollRef.current?.scrollTo({
  //       y: Math.max(listSectionY - 90, 0),
  //       animated: true,
  //     });
  //   }
  // };

const scrollToResults = () => {
    if (listSectionY <= 0) return;
    const targetY = Math.max(listSectionY - 90, 0);
    if (Platform.OS === "web") {
      requestAnimationFrame(() => {
        mainScrollRef.current?.scrollTo({ y: targetY, animated: true });
      });
    } else {
      mainScrollRef.current?.scrollTo({ y: targetY, animated: true });
    }
  };


  const openAddModal = () => {
    setEditingExpenseId(null);
    setNewTitle("");
    setNewAmount("");
    setNewCategory("Food");
    setNewDate(getDefaultDateForMonth(selectedMonth));
    setNewNote("");
    setAddModalVisible(true);
  };

  const openEditModal = (expense: Expense) => {
    setEditingExpenseId(expense.id);
    setNewTitle(expense.title);
    setNewAmount(String(expense.amount));
    setNewCategory(expense.category);
    setNewDate(expense.date);
    setNewNote(expense.note ?? "");
    setAddModalVisible(true);
  };

  const closeExpenseModal = () => {
    setAddModalVisible(false);
    setEditingExpenseId(null);
  };

  const handleSaveExpense = () => {
    const title = newTitle.trim();
    const parsedAmount = Number(newAmount.replace(",", ".").trim());
    const date = newDate.trim();

    if (!title) {
      notify("Missing details", "Please enter what you spent on.");
      return;
    }

    if (!Number.isFinite(parsedAmount) || parsedAmount <= 0) {
      notify("Invalid amount", "Please enter an amount greater than zero.");
      return;
    }

    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      notify("Invalid date", "Please use the YYYY-MM-DD format, for example 2026-10-29.");
      return;
    }

    const expenseMonthKey = date.slice(0, 7);

    if (editingExpenseId !== null) {
      const updatedExpenses = expenses.map((item) =>
        item.id === editingExpenseId
          ? {
              ...item,
              title,
              amount: parsedAmount,
              category: newCategory,
              date,
              note: newNote.trim() || undefined,
            }
          : item
      );
      saveExpenses(updatedExpenses);
    } else {
      const newExpense: Expense = {
        id: getNextExpenseId(expenses),
        title,
        amount: parsedAmount,
        category: newCategory,
        date,
        note: newNote.trim() || undefined,
      };
      saveExpenses([newExpense, ...expenses]);
    }

    setSelectedMonthKey(expenseMonthKey);
    closeExpenseModal();
  };

  const openDatePicker = () => {
    const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(newDate.trim());
    if (match) {
      const y = Number(match[1]);
      const m = Math.min(Math.max(Number(match[2]), 1), 12);
      const maxD = new Date(y, m, 0).getDate();
      const d = Math.min(Math.max(Number(match[3]), 1), maxD);
      setPickerYear(y);
      setPickerMonth(m);
      setPickerDay(d);
    } else {
      const now = new Date();
      setPickerYear(now.getFullYear());
      setPickerMonth(now.getMonth() + 1);
      setPickerDay(now.getDate());
    }
    setDatePickerVisible(true);
  };

  const applyPickedDate = () => {
    const maxDay = new Date(pickerYear, pickerMonth, 0).getDate();
    const safeDay = Math.min(pickerDay, maxDay);
    const formatted = `${pickerYear}-${String(pickerMonth).padStart(2, "0")}-${String(
      safeDay
    ).padStart(2, "0")}`;
    setNewDate(formatted);
    setDatePickerVisible(false);
  };

  const setQuickDate = (offsetDays: number) => {
    const d = new Date();
    d.setDate(d.getDate() + offsetDays);
    const formatted = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(
      d.getDate()
    ).padStart(2, "0")}`;
    setNewDate(formatted);
  };

  const handleDeleteExpense = (expense: Expense) => {
    const removeExpense = () => {
      const remaining = expenses.filter((item) => item.id !== expense.id);
      saveExpenses(normalizeSequentialIds(remaining));
    };

    if (Platform.OS === "web") {
      if (window.confirm(`Delete "${expense.title}"?`)) {
        removeExpense();
      }
      return;
    }

    Alert.alert("Delete expense", `Remove "${expense.title}" from your expenses?`, [
      { text: "Cancel", style: "cancel" },
      { text: "Delete", style: "destructive", onPress: removeExpense },
    ]);
  };

  const handleSelectMonth = (month: MonthOption) => {
    setSelectedMonthKey(month.key);
    setMonthModalVisible(false);
    setSearchQuery("");
    setActiveCategory("All");
  };

  const openBudgetModal = () => {
    setBudgetInput(String(monthlyBudget));
    setBudgetModalVisible(true);
  };

  const handleSaveBudget = async () => {
    const parsedBudget = Number(budgetInput.replace(",", ".").trim());

    if (!Number.isFinite(parsedBudget) || parsedBudget <= 0) {
      notify("Invalid budget", "Please enter a monthly budget greater than zero.");
      return;
    }

    const updatedBudgetsMap = {
      ...monthlyBudgetsMap,
      [selectedMonth.key]: parsedBudget,
    };

    setMonthlyBudgetsMap(updatedBudgetsMap);
    setBudgetModalVisible(false);

    try {
      await AsyncStorage.setItem(
        MONTHLY_BUDGETS_MAP_KEY,
        JSON.stringify(updatedBudgetsMap)
      );
    } catch (error) {
      console.error("Failed to save month budget", error);
    }
  };

  const renderCategoryIcon = (category: CategoryKey) => {
    const meta = getCategoryMeta(category);

    return (
      <View style={[styles.categoryIconWrap, { backgroundColor: meta.background }]}>
        <Ionicons name={meta.icon} size={20} color={meta.color} />
      </View>
    );
  };

  const isSearching = searchQuery.trim().length > 0;

  return (
    <>
      <Head>
        <title>Monthly Expenses</title>
      </Head>

      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={[styles.outerContainer, { paddingHorizontal: horizontalPadding }]}
      >
        <ScrollView
          ref={mainScrollRef}
          contentContainerStyle={[styles.scrollContent, { paddingBottom: 140 }]}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          // keyboardDismissMode="on-drag"
          keyboardDismissMode="none"
scrollEventThrottle={16}
        >
          <View style={styles.contentWrapper}>
            {/* Header */}
            <View style={styles.headerContainer}>
              <View style={styles.headerTextGroup}>
                <Text style={styles.headerTitle}>Monthly Expenses</Text>
                <Text style={styles.headerSubtitle}>
                  Browse your entire expense history across all months.
                </Text>
              </View>

              <Pressable style={styles.headerAddButton} onPress={openAddModal}>
                <Ionicons name="add" size={20} color="#FFFFFF" />
                <Text style={styles.headerAddButtonText}>Add</Text>
              </Pressable>
            </View>

            {/* Month combobox */}
            <Pressable
              style={monthStyles.monthSelector}
              onPress={() => setMonthModalVisible(true)}
            >
              <View style={monthStyles.monthSelectorIcon}>
                <Ionicons name="calendar-outline" size={22} color="#1aaa00" />
              </View>

              <View style={monthStyles.monthSelectorText}>
                <Text style={monthStyles.monthSelectorLabel}>Viewing month</Text>
                <Text style={monthStyles.monthSelectorValue}>{selectedMonth.label}</Text>
              </View>

              <View style={monthStyles.monthSelectorBadge}>
                <Text style={monthStyles.monthSelectorBadgeText}>
                  {selectedMonth.key === CURRENT_MONTH_KEY ? "Current" : "Past"}
                </Text>
              </View>

              <Ionicons name="chevron-down" size={20} color="#6B7280" />
            </Pressable>

            <Text style={monthStyles.rangeHint}>
              Showing all tracked months ({monthOptions.length} available)
            </Text>

            {/* Summary */}
            <View style={styles.summaryCard}>
              <View style={styles.summaryTopRow}>
                <Text style={styles.summaryLabel}>
                  SPENT IN {selectedMonth.shortLabel.toUpperCase()}
                </Text>
                <Pressable style={styles.budgetEditButton} onPress={openBudgetModal}>
                  <Ionicons name="options-outline" size={14} color="#D1FAE5" />
                  <Text style={styles.budgetEditText}>Budget</Text>
                </Pressable>
              </View>

              <Text style={styles.summaryAmount}>
                {currencySymbol} {formatAmount(totalSpent)}
              </Text>

              <View style={styles.summaryStatsRow}>
                <View style={styles.summaryStat}>
                  <Text style={styles.summaryStatValue}>{selectedMonthExpenses.length}</Text>
                  <Text style={styles.summaryStatLabel}>Transactions</Text>
                </View>

                <View style={styles.summaryDivider} />

                <View style={styles.summaryStat}>
                  <Text style={styles.summaryStatValue}>
                    {currencySymbol} {formatCompactAmount(dailyAverage)}
                  </Text>
                  <Text style={styles.summaryStatLabel}>Avg / day</Text>
                </View>

                <View style={styles.summaryDivider} />

                <View style={styles.summaryStat}>
                  <Text style={styles.summaryStatValue}>
                    {currencySymbol} {formatCompactAmount(monthlyBudget)}
                  </Text>
                  <Text style={styles.summaryStatLabel}>Budget</Text>
                </View>
              </View>

              <View style={styles.budgetRow}>
                <Text style={styles.budgetText}>{budgetPercent}% of monthly budget used</Text>
                <Text style={styles.budgetText}>
                  {isOverBudget
                    ? `${currencySymbol} ${formatAmount(totalSpent - monthlyBudget)} over`
                    : `${currencySymbol} ${formatAmount(remainingBudget)} left`}
                </Text>
              </View>

              <View style={styles.progressTrack}>
                <View
                  style={[
                    styles.progressFill,
                    {
                      width: `${Math.min(Math.max(budgetPercent, 0), 100)}%` as `${number}%`,
                      backgroundColor: isOverBudget ? "#EF4444" : "#95F376",
                    },
                  ]}
                />
              </View>
            </View>

            {/* Year-over-Year Comparison Card */}
            {hasLastYearData && (
              <View style={styles.summaryCard}>
                <View style={styles.summaryTopRow}>
                  <Text style={styles.summaryLabel}>YEAR-OVER-YEAR COMPARISON</Text>
                  <Ionicons
                    name={isSpendingMore ? "trending-up-outline" : "trending-down-outline"}
                    size={18}
                    color={isSpendingMore ? "#EF4444" : "#10B981"}
                  />
                </View>

                <View
                  style={{
                    flexDirection: "row",
                    justifyContent: "space-between",
                    alignItems: "center",
                    marginTop: 8,
                  }}
                >
                  <View>
                    <Text style={{ fontSize: 13, color: "#6B7280" }}>
                      {Number(selectedMonth.key.split("-")[0]) - 1} ({lastYearMonthKey})
                    </Text>
                    <Text
                      style={{
                        fontSize: 18,
                        fontWeight: "700",
                        color: "#f7fafd",
                        marginTop: 2,
                      }}
                    >
                      {currencySymbol} {formatAmount(lastYearTotalSpent)}
                    </Text>
                  </View>

                  <View style={{ alignItems: "flex-end" }}>
                    <Text style={{ fontSize: 13, color: "#6B7280" }}>Difference</Text>
                    <Text
                      style={{
                        fontSize: 16,
                        fontWeight: "700",
                        color: isSpendingMore ? "#EF4444" : "#10B981",
                        marginTop: 2,
                      }}
                    >
                      {isSpendingMore ? "+" : ""}
                      {currencySymbol} {formatAmount(yoyDifference)} ({yoyPercentChange}%)
                    </Text>
                  </View>
                </View>

                <Text style={{ fontSize: 12, color: "#9CA3AF", marginTop: 10 }}>
                  {isSpendingMore
                    ? `You spent ${Math.abs(yoyPercentChange)}% more compared to this month last year.`
                    : `You saved money! Spent ${Math.abs(yoyPercentChange)}% less than this month last year.`}
                </Text>
              </View>
            )}

            {/* Enhanced Search */}
            <View style={styles.searchContainer}>
              <Ionicons name="search" size={18} color="#9CA3AF" style={styles.searchIcon} />
              <TextInput
                style={styles.searchInput}
                placeholder={`Search ${selectedMonth.label} by title, category, or note...`}
                placeholderTextColor="#9CA3AF"
                value={searchQuery}
                returnKeyType="search"
                // onFocus={scrollToResults}
                onSubmitEditing={scrollToResults}
                onChangeText={(text) => {
                  setSearchQuery(text);
                  // if (text.trim().length === 1) {
                  //   scrollToResults();
                  // }
                }}
              />

              {isSearching && (
                <View
                  style={{
                    backgroundColor: "#ECFDF5",
                    paddingHorizontal: 8,
                    paddingVertical: 3,
                    borderRadius: 999,
                    marginRight: 6,
                  }}
                >
                  <Text style={{ fontSize: 11, fontWeight: "700", color: "#15803D" }}>
                    {visibleExpenses.length}{" "}
                    {visibleExpenses.length === 1 ? "match" : "matches"}
                  </Text>
                </View>
              )}

              {searchQuery.length > 0 && (
                <Pressable onPress={() => setSearchQuery("")} hitSlop={8}>
                  <Ionicons name="close-circle" size={18} color="#9CA3AF" />
                </Pressable>
              )}
            </View>

            {/* Category filters */}
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
              style={styles.chipsScroll}
              contentContainerStyle={styles.chipsRow}
            >
              <Pressable
                style={[styles.chip, activeCategory === "All" && styles.chipActive]}
                onPress={() => setActiveCategory("All")}
              >
                <Text style={[styles.chipText, activeCategory === "All" && styles.chipTextActive]}>
                  All
                </Text>
              </Pressable>

              {CATEGORIES.map((category) => {
                const isActive = activeCategory === category.key;
                return (
                  <Pressable
                    key={category.key}
                    style={[styles.chip, isActive && styles.chipActive]}
                    onPress={() => setActiveCategory(category.key)}
                  >
                    <Ionicons
                      name={category.icon}
                      size={15}
                      color={isActive ? "#FFFFFF" : category.color}
                    />
                    <Text style={[styles.chipText, isActive && styles.chipTextActive]}>
                      {category.label}
                    </Text>
                  </Pressable>
                );
              })}
            </ScrollView>

            {/* Spending by category for the selected month (hidden during active search so matches stay front & center) */}
            {/* {categoryTotals.length > 0 && !isSearching && ( */}
            {categoryTotals.length > 0 && (

              <View style={styles.breakdownCard}>
                <View style={styles.breakdownHeaderRow}>
                  <Text style={styles.sectionTitle}>Spending by category</Text>
                  <Text style={styles.sectionHint}>{selectedMonth.shortLabel}</Text>
                </View>

                {categoryTotals.map((category) => {
                  const maxTotal = categoryTotals[0]?.total || 1;
                  const barWidth = Math.max((category.total / maxTotal) * 100, 4);

                  return (
                    <View key={category.key} style={styles.breakdownRow}>
                      <View style={styles.breakdownLabelRow}>
                        <Text style={styles.breakdownLabel}>{category.label}</Text>
                        <Text style={styles.breakdownValue}>
                          {currencySymbol} {formatAmount(category.total)}
                        </Text>
                      </View>
                      <View style={styles.breakdownTrack}>
                        <View
                          style={[
                            styles.breakdownFill,
                            {
                              width: `${barWidth}%` as `${number}%`,
                              backgroundColor: category.color,
                            },
                          ]}
                        />
                      </View>
                    </View>
                  );
                })}
              </View>
            )}

            {/* Expense list for the selected month */}
            <View
              style={styles.listSection}
              onLayout={(event) => setListSectionY(event.nativeEvent.layout.y)}
            >
              <View style={styles.listHeaderRow}>
                <Text style={styles.sectionTitle}>
                  {isSearching
                    ? `Search results in ${selectedMonth.shortLabel}`
                    : `Expenses in ${selectedMonth.shortLabel}`}
                </Text>
                <Text style={styles.sectionCount}>{visibleExpenses.length} shown</Text>
              </View>

              {visibleExpenses.length === 0 ? (
                <View style={styles.emptyCard}>
                  <Ionicons
                    name={isSearching ? "search-outline" : "calendar-outline"}
                    size={48}
                    color="#D1D5DB"
                  />
                  <Text style={styles.emptyTitle}>
                    {isSearching
                      ? `No matches for "${searchQuery.trim()}"`
                      : `No expenses in ${selectedMonth.label}`}
                  </Text>
                  <Text style={styles.emptyText}>
                    {isSearching
                      ? "Try a different keyword or clear your active filters."
                      : "Add an expense for this month or choose another month from the selector."}
                  </Text>
                  {(isSearching || activeCategory !== "All") && (
                    <Pressable
                      onPress={() => {
                        setSearchQuery("");
                        setActiveCategory("All");
                      }}
                      style={{
                        marginTop: 12,
                        paddingHorizontal: 14,
                        paddingVertical: 8,
                        borderRadius: 999,
                        backgroundColor: "#ECFDF5",
                      }}
                    >
                      <Text style={{ color: "#15803D", fontWeight: "700", fontSize: 13 }}>
                        Clear search & filters
                      </Text>
                    </Pressable>
                  )}
                </View>
              ) : (
                visibleExpenses.map((expense) => {
                  const meta = getCategoryMeta(expense.category);

                  return (
                    <Pressable
                      key={expense.id}
                      style={styles.expenseCard}
                      onPress={() => openEditModal(expense)}
                      accessibilityRole="button"
                      accessibilityLabel={`Edit ${expense.title}`}
                    >
                      {renderCategoryIcon(expense.category)}

                      <View style={styles.expenseDetails}>
                        <HighlightText
                          text={expense.title}
                          query={searchQuery}
                          style={styles.expenseTitle}
                          numberOfLines={1}
                        />
                        <Text style={styles.expenseMeta}>
                          <HighlightText
                            text={meta.label}
                            query={searchQuery}
                            style={styles.expenseMeta}
                          />{" "}
                          · {formatDateLabel(expense.date)}
                        </Text>
                        {expense.note ? (
                          <HighlightText
                            text={expense.note}
                            query={searchQuery}
                            style={styles.expenseNote}
                            numberOfLines={1}
                          />
                        ) : null}
                      </View>

                      <View style={styles.expenseRight}>
                        <Text style={styles.expenseAmount}>
                          -{currencySymbol} {formatAmount(expense.amount)}
                        </Text>
                        <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
                          <Pressable
                            style={styles.deleteButton}
                            onPress={() => openEditModal(expense)}
                            hitSlop={8}
                            accessibilityLabel={`Edit ${expense.title}`}
                          >
                            <Ionicons name="create-outline" size={16} color="#15803D" />
                          </Pressable>
                          <Pressable
                            style={styles.deleteButton}
                            onPress={() => handleDeleteExpense(expense)}
                            hitSlop={8}
                            accessibilityLabel={`Delete ${expense.title}`}
                          >
                            <Ionicons name="trash-outline" size={16} color="#9CA3AF" />
                          </Pressable>
                        </View>
                      </View>
                    </Pressable>
                  );
                })
              )}
            </View>
          </View>
        </ScrollView>

        {/* === MODALS */}
        {/* --- Month picker */}
        <Modal
          animationType="fade"
          transparent
          visible={monthModalVisible}
          onRequestClose={() => setMonthModalVisible(false)}
        >
          <View style={monthStyles.monthModalOverlay}>
            <View style={monthStyles.monthModalCard}>
              <View style={monthStyles.monthModalHeader}>
                <Text style={monthStyles.monthModalTitle}>Choose a month</Text>
                <Pressable onPress={() => setMonthModalVisible(false)} hitSlop={8}>
                  <Ionicons name="close" size={24} color="#111827" />
                </Pressable>
              </View>

              <Text style={monthStyles.monthModalSubtitle}>
                View any month with recorded expenses or the current month.
              </Text>

              <ScrollView
                style={monthStyles.monthOptionsScroll}
                showsVerticalScrollIndicator={false}
              >
                {monthOptions.map((month) => {
                  const summary = monthSummaries.get(month.key);
                  const isActive = month.key === selectedMonthKey;
                  const isCurrent = month.key === CURRENT_MONTH_KEY;
                  const count = summary?.count ?? 0;
                  const total = summary?.total ?? 0;

                  return (
                    <Pressable
                      key={month.key}
                      style={[
                        monthStyles.monthOption,
                        isActive && monthStyles.monthOptionActive,
                      ]}
                      onPress={() => handleSelectMonth(month)}
                    >
                      <View style={monthStyles.monthOptionLeft}>
                        <Text
                          style={[
                            monthStyles.monthOptionLabel,
                            isActive && monthStyles.monthOptionLabelActive,
                          ]}
                        >
                          {month.label}
                        </Text>
                        <Text style={monthStyles.monthOptionMeta}>
                          {count} {count === 1 ? "expense" : "expenses"}
                          {isCurrent ? " · Current month" : ""}
                        </Text>
                      </View>

                      <View style={monthStyles.monthOptionRight}>
                        <Text
                          style={[
                            monthStyles.monthOptionTotal,
                            isActive && monthStyles.monthOptionTotalActive,
                          ]}
                        >
                          {count > 0
                            ? `${currencySymbol} ${formatCompactAmount(total)}`
                            : "—"}
                        </Text>
                        {isActive && (
                          <Ionicons
                            name="checkmark-circle"
                            size={18}
                            color="#15803D"
                            style={monthStyles.monthOptionCheck}
                          />
                        )}
                      </View>
                    </Pressable>
                  );
                })}
              </ScrollView>
            </View>
          </View>
        </Modal>

        {/* --- Add / Edit expense modal */}
        <Modal
          animationType="slide"
          transparent
          visible={addModalVisible}
          onRequestClose={closeExpenseModal}
        >
          <KeyboardAvoidingView
            behavior={Platform.OS === "ios" ? "padding" : "height"}
            style={[styles.modalOverlay, { justifyContent: "flex-end" }]}
          >
            <View
              style={[
                styles.modalContent,
                {
                  maxHeight: "88%",
                  width: "100%",
                },
              ]}
            >
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>
                  {editingExpenseId !== null ? "Edit Expense" : "New Expense"}
                </Text>
                <Pressable onPress={closeExpenseModal} hitSlop={8}>
                  <Ionicons name="close" size={24} color="#111827" />
                </Pressable>
              </View>

              <ScrollView
                showsVerticalScrollIndicator={false}
                keyboardShouldPersistTaps="handled"
                contentContainerStyle={{ paddingBottom: 28 }}
              >
                <Text style={styles.inputLabel}>What did you spend on?</Text>
                <TextInput
                  style={[
                    styles.textInput,
                    focusedField === "title" && {
                      borderColor: "#1aaa00",
                      backgroundColor: "#FFFFFF",
                    },
                  ]}
                  // @ts-ignore
                  outlineStyle="none"
                  placeholder="e.g. Weekly groceries"
                  placeholderTextColor="#9CA3AF"
                  value={newTitle}
                  onChangeText={setNewTitle}
                  onFocus={() => setFocusedField("title")}
                  onBlur={() => setFocusedField(null)}
                />

                <Text style={styles.inputLabel}>Amount ({currencySymbol})</Text>
                <TextInput
                  style={[
                    styles.textInput,
                    styles.amountInput,
                    focusedField === "amount" && {
                      borderColor: "#1aaa00",
                      backgroundColor: "#FFFFFF",
                    },
                  ]}
                  // @ts-ignore
                  outlineStyle="none"
                  placeholder="0.00"
                  placeholderTextColor="#9CA3AF"
                  keyboardType="decimal-pad"
                  value={newAmount}
                  onChangeText={setNewAmount}
                  onFocus={() => setFocusedField("amount")}
                  onBlur={() => setFocusedField(null)}
                />

                <Text style={styles.inputLabel}>Category</Text>
                <View style={styles.categoryPicker}>
                  {CATEGORIES.map((category) => {
                    const isActive = newCategory === category.key;
                    return (
                      <Pressable
                        key={category.key}
                        style={[
                          styles.categoryOption,
                          isActive && styles.categoryOptionActive,
                        ]}
                        onPress={() => setNewCategory(category.key)}
                      >
                        <Ionicons
                          name={category.icon}
                          size={16}
                          color={isActive ? "#B45309" : category.color}
                        />
                        <Text
                          style={[
                            styles.categoryOptionText,
                            isActive && styles.categoryOptionTextActive,
                          ]}
                        >
                          {category.label}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>

                {/* Date: Manual input + Picker button + Quick presets */}
                <Text style={styles.inputLabel}>Date (pick or type YYYY-MM-DD)</Text>
                <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
                  <TextInput
                    style={[
                      styles.textInput,
                      { flex: 1, marginTop: 0 },
                      focusedField === "date" && {
                        borderColor: "#1aaa00",
                        backgroundColor: "#FFFFFF",
                      },
                    ]}
                    // @ts-ignore
                    outlineStyle="none"
                    placeholder="YYYY-MM-DD"
                    placeholderTextColor="#9CA3AF"
                    value={newDate}
                    onChangeText={setNewDate}
                    autoCapitalize="none"
                    onFocus={() => setFocusedField("date")}
                    onBlur={() => setFocusedField(null)}
                  />

                  <Pressable
                    onPress={openDatePicker}
                    accessibilityLabel="Open date picker"
                    style={{
                      height: 46,
                      paddingHorizontal: 14,
                      borderRadius: 12,
                      backgroundColor: "#ECFDF5",
                      borderWidth: 1,
                      borderColor: "#1aaa00",
                      flexDirection: "row",
                      alignItems: "center",
                      justifyContent: "center",
                      gap: 6,
                    }}
                  >
                    <Ionicons name="calendar-outline" size={18} color="#15803D" />
                    <Text style={{ color: "#15803D", fontWeight: "700", fontSize: 13 }}>
                      Pick
                    </Text>
                  </Pressable>
                </View>

                <View style={{ flexDirection: "row", gap: 8, marginTop: 8 }}>
                  <Pressable
                    onPress={() => setQuickDate(0)}
                    style={{
                      paddingHorizontal: 10,
                      paddingVertical: 6,
                      borderRadius: 999,
                      backgroundColor: "#F3F4F6",
                    }}
                  >
                    <Text style={{ fontSize: 12, fontWeight: "600", color: "#374151" }}>
                      Today
                    </Text>
                  </Pressable>

                  <Pressable
                    onPress={() => setQuickDate(-1)}
                    style={{
                      paddingHorizontal: 10,
                      paddingVertical: 6,
                      borderRadius: 999,
                      backgroundColor: "#F3F4F6",
                    }}
                  >
                    <Text style={{ fontSize: 12, fontWeight: "600", color: "#374151" }}>
                      Yesterday
                    </Text>
                  </Pressable>

                  <Pressable
                    onPress={() => setNewDate(`${selectedMonth.key}-01`)}
                    style={{
                      paddingHorizontal: 10,
                      paddingVertical: 6,
                      borderRadius: 999,
                      backgroundColor: "#F3F4F6",
                    }}
                  >
                    <Text style={{ fontSize: 12, fontWeight: "600", color: "#374151" }}>
                      1st of {selectedMonth.shortLabel}
                    </Text>
                  </Pressable>
                </View>

                <Text style={styles.inputLabel}>Note (optional)</Text>
                <TextInput
                  style={[
                    styles.textInput,
                    focusedField === "note" && {
                      borderColor: "#1aaa00",
                      backgroundColor: "#FFFFFF",
                    },
                  ]}
                  // @ts-ignore
                  outlineStyle="none"
                  placeholder="e.g. Paid by card"
                  placeholderTextColor="#9CA3AF"
                  value={newNote}
                  onChangeText={setNewNote}
                  onFocus={() => setFocusedField("note")}
                  onBlur={() => setFocusedField(null)}
                />

                <View style={styles.modalActions}>
                  <Pressable style={styles.cancelButton} onPress={closeExpenseModal}>
                    <Text style={styles.cancelButtonText}>Cancel</Text>
                  </Pressable>

                  <Pressable style={styles.saveButton} onPress={handleSaveExpense}>
                    <Ionicons name="checkmark" size={18} color="#FFFFFF" />
                    <Text style={styles.saveButtonText}>
                      {editingExpenseId !== null ? "Update Expense" : "Save Expense"}
                    </Text>
                  </Pressable>
                </View>
              </ScrollView>
            </View>
          </KeyboardAvoidingView>
        </Modal>

        {/* --- Date Picker Modal */}
        <Modal
          animationType="fade"
          transparent
          visible={datePickerVisible}
          onRequestClose={() => setDatePickerVisible(false)}
        >
          <View
            style={{
              flex: 1,
              backgroundColor: "rgba(0, 0, 0, 0.55)",
              justifyContent: "center",
              alignItems: "center",
              padding: 20,
            }}
          >
            <View
              style={{
                width: "100%",
                maxWidth: 360,
                backgroundColor: "#FFFFFF",
                borderRadius: 20,
                padding: 20,
                gap: 16,
              }}
            >
              <View
                style={{
                  flexDirection: "row",
                  justifyContent: "space-between",
                  alignItems: "center",
                }}
              >
                <Text style={{ fontSize: 18, fontWeight: "800", color: "#111827" }}>
                  Select Date
                </Text>
                <Pressable onPress={() => setDatePickerVisible(false)} hitSlop={8}>
                  <Ionicons name="close" size={22} color="#111827" />
                </Pressable>
              </View>

              {/* Year & Month Stepper */}
              <View style={{ flexDirection: "row", justifyContent: "space-between", gap: 10 }}>
                <View
                  style={{
                    flex: 1,
                    flexDirection: "row",
                    alignItems: "center",
                    justifyContent: "space-between",
                    backgroundColor: "#F3F4F6",
                    borderRadius: 12,
                    paddingHorizontal: 10,
                    paddingVertical: 8,
                  }}
                >
                  <Pressable onPress={() => setPickerYear((y) => y - 1)} hitSlop={8}>
                    <Ionicons name="chevron-back" size={18} color="#111827" />
                  </Pressable>
                  <Text style={{ fontWeight: "700", fontSize: 15, color: "#111827" }}>
                    {pickerYear}
                  </Text>
                  <Pressable onPress={() => setPickerYear((y) => y + 1)} hitSlop={8}>
                    <Ionicons name="chevron-forward" size={18} color="#111827" />
                  </Pressable>
                </View>

                <View
                  style={{
                    flex: 1,
                    flexDirection: "row",
                    alignItems: "center",
                    justifyContent: "space-between",
                    backgroundColor: "#F3F4F6",
                    borderRadius: 12,
                    paddingHorizontal: 10,
                    paddingVertical: 8,
                  }}
                >
                  <Pressable
                    onPress={() => setPickerMonth((m) => (m === 1 ? 12 : m - 1))}
                    hitSlop={8}
                  >
                    <Ionicons name="chevron-back" size={18} color="#111827" />
                  </Pressable>
                  <Text style={{ fontWeight: "700", fontSize: 15, color: "#111827" }}>
                    {String(pickerMonth).padStart(2, "0")}
                  </Text>
                  <Pressable
                    onPress={() => setPickerMonth((m) => (m === 12 ? 1 : m + 1))}
                    hitSlop={8}
                  >
                    <Ionicons name="chevron-forward" size={18} color="#111827" />
                  </Pressable>
                </View>
              </View>

              {/* Day Grid */}
              <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 6 }}>
                {Array.from(
                  { length: new Date(pickerYear, pickerMonth, 0).getDate() },
                  (_, idx) => idx + 1
                ).map((dayNum) => {
                  const isSelected = pickerDay === dayNum;
                  return (
                    <Pressable
                      key={dayNum}
                      onPress={() => setPickerDay(dayNum)}
                      style={{
                        width: "12.5%",
                        aspectRatio: 1,
                        borderRadius: 10,
                        alignItems: "center",
                        justifyContent: "center",
                        backgroundColor: isSelected ? "#1aaa00" : "#F9FAFB",
                        borderWidth: 1,
                        borderColor: isSelected ? "#1aaa00" : "#E5E7EB",
                      }}
                    >
                      <Text
                        style={{
                          fontSize: 13,
                          fontWeight: isSelected ? "700" : "500",
                          color: isSelected ? "#FFFFFF" : "#111827",
                        }}
                      >
                        {dayNum}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>

              <View style={{ flexDirection: "row", justifyContent: "flex-end", gap: 10 }}>
                <Pressable
                  onPress={() => setDatePickerVisible(false)}
                  style={{
                    paddingHorizontal: 16,
                    paddingVertical: 10,
                    borderRadius: 10,
                    backgroundColor: "#F3F4F6",
                  }}
                >
                  <Text style={{ fontWeight: "600", color: "#374151" }}>Cancel</Text>
                </Pressable>

                <Pressable
                  onPress={applyPickedDate}
                  style={{
                    paddingHorizontal: 18,
                    paddingVertical: 10,
                    borderRadius: 10,
                    backgroundColor: "#1aaa00",
                  }}
                >
                  <Text style={{ fontWeight: "700", color: "#FFFFFF" }}>Use Date</Text>
                </Pressable>
              </View>
            </View>
          </View>
        </Modal>

        {/* --- Monthly budget modal */}
        <Modal
          animationType="fade"
          transparent
          visible={budgetModalVisible}
          onRequestClose={() => setBudgetModalVisible(false)}
        >
          <View style={styles.budgetModalOverlay}>
            <View style={styles.budgetModalCard}>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>Budget for {selectedMonth.shortLabel}</Text>
                <Pressable onPress={() => setBudgetModalVisible(false)} hitSlop={8}>
                  <Ionicons name="close" size={24} color="#111827" />
                </Pressable>
              </View>

              <Text style={styles.budgetHelpText}>
                Set how much you plan to spend in {selectedMonth.label}. Each month can have its
                own unique budget target.
              </Text>

              <Text style={styles.inputLabel}>Budget amount ({currencySymbol})</Text>
              <TextInput
                style={[
                  styles.textInput,
                  styles.amountInput,
                  focusedField === "budget" && {
                    borderColor: "#1aaa00",
                    backgroundColor: "#FFFFFF",
                  },
                ]}
                placeholder="5000"
                placeholderTextColor="#9CA3AF"
                keyboardType="decimal-pad"
                value={budgetInput}
                onChangeText={setBudgetInput}
                onFocus={() => setFocusedField("budget")}
                onBlur={() => setFocusedField(null)}
              />

              <View style={styles.modalActions}>
                <Pressable
                  style={styles.cancelButton}
                  onPress={() => setBudgetModalVisible(false)}
                >
                  <Text style={styles.cancelButtonText}>Cancel</Text>
                </Pressable>

                <Pressable style={styles.saveButton} onPress={handleSaveBudget}>
                  <Ionicons name="checkmark" size={18} color="#FFFFFF" />
                  <Text style={styles.saveButtonText}>Save Budget</Text>
                </Pressable>
              </View>
            </View>
          </View>
        </Modal>
      </KeyboardAvoidingView>
    </>
  );
}

