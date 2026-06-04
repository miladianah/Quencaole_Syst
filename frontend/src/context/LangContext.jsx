import { createContext, useContext, useState } from 'react';

const translations = {
  en: {
    welcome: 'Welcome Back', system: 'Hardware Inventory Management System',
    date: 'DATE', time: 'TIME',
    dashboard: 'Dashboard', categories: 'Categories', products: 'Products',
    sales: 'Sales', debts: 'Debts', expenses: 'Expenses', reports: 'Reports',
    dashboardTitle: 'Dashboard', dashboardSub: 'Overview of your business performance',
    totalRevenue: 'Total Revenue', totalExpenses: 'Total Expenses',
    costOfGoods: 'Cost of Goods', estTax: 'Est. Tax (3%)', rraSub: 'RRA Micro-business',
    netProfit: 'Net Profit', monthlyRevenueVsExp: 'Monthly Revenue vs Expenses',
    monthlyNetBalance: 'Monthly Net Balance', lowStockAlerts: 'Low Stock Alerts',
    stock: 'Stock', min: 'min',
    categoriesTitle: 'Categories', categoriesSub: 'Organize your products by categories',
    addCategory: 'Add Category', editCategory: 'Edit Category',
    addNewCategory: 'Add New Category', categoryName: 'Category Name',
    categoryPlaceholder: 'e.g., Nails, Wood, Paint...',
    noCategories: 'No categories yet', noCategoriesSub: 'Start by adding your first category',
    categoryCreated: 'Category created successfully', categoryUpdated: 'Category updated successfully',
    productsTitle: 'Products Inventory', addProduct: 'Add Product', editProduct: 'Edit Product',
    searchProducts: 'Search products...', allProducts: 'All', uncategorized: 'Uncategorized',
    productName: 'Product Name', category: 'Category', unit: 'Unit',
    colorVariant: 'Color Variant', sizeVariant: 'Size Variant', stockLabel: 'Stock',
    lowStockAlert: 'Low Stock Alert', buyingPrice: 'Buying Price (RWF)',
    sellingPrice: 'Selling Price (RWF)', profitPerUnit: 'Profit per unit',
    noProducts: 'No products found', productCreated: 'Product created successfully',
    productUpdated: 'Product updated successfully', addProductHere: 'Add Product Here',
    low: 'Low', setup: 'Setup', profit: 'Profit', buy: 'Buy', sell: 'Sell',
    saleLabel: 'Sale', salesTitle: 'Sales Management', newSale: 'New Sale', today: 'Today',
    customerName: 'Customer Name (Optional)', walkIn: 'Walk-in Customer',
    walkInPlaceholder: 'Walk-in customer', items: 'Items', selectProduct: 'Select product',
    addItem: '+ Add item', total: 'Total', recordSale: 'Record Sale',
    saleRecorded: 'Sale recorded successfully', saleUpdated: 'Sale updated successfully', view: 'View', receipt: 'Receipt',
    delete: 'Delete', noSales: 'No sales recorded', saleDetails: 'Sale Details',
    customer: 'Customer', dateTime: 'Date & Time', date: 'Date', qty: 'Qty', price: 'Price',
    printReceipt: 'Print Receipt',
    paymentMethod: 'Payment Method', amountPaid: 'Amount Paid',
    customerPhone: 'Customer Phone', debtDate: 'Debt Date', dueDate: 'Due Date',
    balance: 'Balance', fullDebt: 'Full Debt', partialPayment: 'Partial Payment',
    paid: 'Paid', totalDebt: 'Total Debt', unpaidCustomers: 'Unpaid Customers',
    phone: 'Phone', totalSale: 'Total Sale', remaining: 'Remaining',
    debtTakenAt: 'Debt Time', noDebts: 'No debts recorded', receivePayment: 'Receive Payment',
    amountToReceive: 'Amount to receive', confirmPayment: 'Confirm Payment',
    sold: 'Sold', yashize: 'Yashize', actions: 'Actions', debtsManagement: 'Debts Management',
    recent: 'Recent',
    expensesTitle: 'Expenses Tracker', addExpense: 'Add Expense', editExpense: 'Edit Expense',
    totalExpensesLabel: 'Total', thisMonth: 'This Month', description: 'Description',
    amount: 'Amount (RWF)', expDate: 'Date', descPlaceholder: 'e.g., Electricity bill...',
    expenseAdded: 'Expense added successfully', expenseUpdated: 'Expense updated successfully',
    noExpenses: 'No expenses recorded',
    reportsTitle: 'Reports', reportsSub: 'Generate and export business reports',
    download: 'Download', print: 'Print', period: 'Period', allTime: 'All Time',
    daily: 'Daily', weekly: 'Weekly', monthly: 'Monthly', reportType: 'Report Type',
    from: 'From', to: 'To', clear: 'Clear', financialSummary: 'Financial Summary',
    salesReport: 'Sales Report', expensesReport: 'Expenses Report',
    inventoryReport: 'Inventory Report', generated: 'Generated',
    noData: 'No data in this period', totalInventoryValue: 'TOTAL INVENTORY VALUE',
    status: 'Status', lowStock: 'Low Stock', ok: 'OK',
    value: 'Value', error: 'Error', close: 'Close',
    edit: 'Edit', cancel: 'Cancel', create: 'Create', update: 'Update',
    debt: 'Debt', add: 'Add', none: 'None', products_in_cat: 'products in this category',
     deleteConfirm: 'Delete this item?', cannotDelete: 'Cannot delete',
     changeLanguage: 'Change Language',
   },
   fr: {
    welcome: 'Bienvenue', system: "Système de Gestion d'Inventaire Matériel",
    date: 'DATE', time: 'HEURE',
    dashboard: 'Tableau de bord', categories: 'Catégories', products: 'Produits',
    sales: 'Ventes', debts: 'Dettes', expenses: 'Dépenses', reports: 'Rapports',
    dashboardTitle: 'Tableau de bord', dashboardSub: 'Aperçu des performances de votre entreprise',
    totalRevenue: 'Revenu Total', totalExpenses: 'Dépenses Totales',
    costOfGoods: 'Coût des Marchandises', estTax: 'Taxe Est. (3%)', rraSub: 'RRA Micro-entreprise',
    netProfit: 'Bénéfice Net', monthlyRevenueVsExp: 'Revenus vs Dépenses Mensuels',
    monthlyNetBalance: 'Solde Net Mensuel', lowStockAlerts: 'Alertes Stock Faible',
    stock: 'Stock', min: 'min',
    categoriesTitle: 'Catégories', categoriesSub: 'Organisez vos produits par catégories',
    addCategory: 'Ajouter Catégorie', editCategory: 'Modifier Catégorie',
    addNewCategory: 'Nouvelle Catégorie', categoryName: 'Nom de la Catégorie',
    categoryPlaceholder: 'ex: Clous, Bois, Peinture...',
    noCategories: 'Aucune catégorie', noCategoriesSub: 'Commencez par ajouter une catégorie',
    categoryCreated: 'Catégorie créée avec succès', categoryUpdated: 'Catégorie mise à jour',
    productsTitle: 'Inventaire des Produits', addProduct: 'Ajouter Produit',
    editProduct: 'Modifier Produit', searchProducts: 'Rechercher...',
    allProducts: 'Tous', uncategorized: 'Non catégorisé', productName: 'Nom du Produit',
    category: 'Catégorie', unit: 'Unité', colorVariant: 'Couleur', sizeVariant: 'Taille',
    stockLabel: 'Stock', lowStockAlert: 'Alerte Stock Faible',
    buyingPrice: "Prix d'Achat (RWF)", sellingPrice: 'Prix de Vente (RWF)',
    profitPerUnit: 'Profit par unité', noProducts: 'Aucun produit trouvé',
    productCreated: 'Produit créé avec succès', productUpdated: 'Produit mis à jour',
    addProductHere: 'Ajouter ici', low: 'Faible', setup: 'Config',
    profit: 'Profit', buy: 'Achat', sell: 'Vente',
    saleLabel: 'Vente', salesTitle: 'Gestion des Ventes', newSale: 'Nouvelle Vente', today: "Aujourd'hui",
    customerName: 'Nom du Client (Optionnel)', walkIn: 'Client de passage',
    walkInPlaceholder: 'Client de passage', items: 'Articles',
    selectProduct: 'Sélectionner produit', addItem: '+ Ajouter article',
    total: 'Total', recordSale: 'Enregistrer Vente',
    saleRecorded: 'Vente enregistrée avec succès', saleUpdated: 'Vente mise à jour avec succès', view: 'Voir', receipt: 'Reçu',
    delete: 'Supprimer', noSales: 'Aucune vente enregistrée',
    saleDetails: 'Détails Vente', customer: 'Client', dateTime: 'Date & Heure', date: 'Date',
    qty: 'Qté', price: 'Prix', printReceipt: 'Imprimer Reçu',
    paymentMethod: 'Moyen de Paiement', amountPaid: 'Montant Payé',
    customerPhone: 'Téléphone Client', debtDate: 'Date de la Dette', dueDate: "Date d'Échéance",
    balance: 'Solde', fullDebt: 'Dette Totale', partialPayment: 'Paiement Partiel',
    paid: 'Payé', totalDebt: 'Dette Totale', unpaidCustomers: 'Clients Impayés',
    phone: 'Téléphone', totalSale: 'Total Vente', remaining: 'Restant',
    debtTakenAt: 'Heure de la Dette', noDebts: 'Aucune dette enregistrée', receivePayment: 'Recevoir Paiement',
    amountToReceive: 'Montant à recevoir', confirmPayment: 'Confirmer Paiement',
    sold: 'Vendu', yashize: 'Épuisé', actions: 'Actions', debtsManagement: 'Gestion des Dettes',
    recent: 'Récent',
    expensesTitle: 'Suivi des Dépenses', addExpense: 'Ajouter Dépense',
    editExpense: 'Modifier Dépense', totalExpensesLabel: 'Total', thisMonth: 'Ce Mois',
    description: 'Description', amount: 'Montant (RWF)', expDate: 'Date',
    descPlaceholder: 'ex: Facture électricité...', expenseAdded: 'Dépense ajoutée avec succès',
    expenseUpdated: 'Dépense mise à jour', noExpenses: 'Aucune dépense enregistrée',
    reportsTitle: 'Rapports', reportsSub: 'Générer et exporter des rapports',
    download: 'Télécharger', print: 'Imprimer', period: 'Période', allTime: 'Tout',
    daily: 'Quotidien', weekly: 'Hebdomadaire', monthly: 'Mensuel',
    reportType: 'Type de Rapport', from: 'De', to: 'À', clear: 'Effacer',
    financialSummary: 'Résumé Financier', salesReport: 'Rapport des Ventes',
    expensesReport: 'Rapport des Dépenses', inventoryReport: "Rapport d'Inventaire",
    generated: 'Généré', noData: 'Aucune donnée pour cette période',
    totalInventoryValue: "VALEUR TOTALE DE L'INVENTAIRE",
    status: 'Statut', lowStock: 'Stock Faible', ok: 'OK',
    value: 'Valeur', error: 'Erreur', close: 'Fermer',
    edit: 'Modifier', cancel: 'Annuler', create: 'Créer', update: 'Mettre à jour',
    debt: 'Dette', add: 'Ajouter', none: 'Aucun', products_in_cat: 'produits dans cette catégorie',
     deleteConfirm: 'Supprimer cet élément?', cannotDelete: 'Impossible de supprimer',
     changeLanguage: 'Changer de Langue',
   },
   rw: {
    welcome: 'Murakaza neza', system: "Sisitemu y'Ububiko bw'Ibicuruzwa",
    date: 'ITARIKI', time: 'ISAHA',
    dashboard: 'Imbonerahamwe', categories: 'Indobanuro', products: 'Ibicuruzwa',
    sales: 'Kugurisha', debts: 'Amadeni', expenses: 'Ibyakoreshejwe', reports: 'Raporo',
    dashboardTitle: 'Imbonerahamwe', dashboardSub: "Incamake y'akazi ka buri munsi",
    totalRevenue: 'Amafaranga Yose Yinjiye', totalExpenses: 'Amafaranga Yose Yasohotse',
    costOfGoods: "Igiciro cy'Ibicuruzwa", estTax: 'Umusoro (3%)', rraSub: 'RRA - Ibigo bito',
    netProfit: 'Inyungu Isigaye', monthlyRevenueVsExp: 'Injizo na Pertes bya buri kwezi',
    monthlyNetBalance: 'Ikimari gisigaye buri kwezi', lowStockAlerts: 'Ibicuruzwa bike bisigaye',
    stock: 'Ingano', min: 'ntarengwa',
    categoriesTitle: 'Indobanuro', categoriesSub: 'Shyira ibicuruzwa mu matsinda',
    addCategory: 'Ongeraho Indobanuro', editCategory: 'Hindura Indobanuro',
    addNewCategory: 'Indobanuro Nshya', categoryName: "Izina ry'Indobanuro",
    categoryPlaceholder: 'urugero: Imisumari, Igiti...',
    noCategories: 'Nta ndobanuro zihari', noCategoriesSub: 'Tangira wongeraho indobanuro',
    categoryCreated: 'Indobanuro yashyizweho neza', categoryUpdated: 'Indobanuro yahinduwe neza',
    productsTitle: "Ububiko bw'Ibicuruzwa", addProduct: 'Ongeraho Igicuruzwa',
    editProduct: 'Hindura Igicuruzwa', searchProducts: 'Shakisha ibicuruzwa...',
    allProducts: 'Byose', uncategorized: 'Nta ndobanuro',
    productName: "Izina ry'Igicuruzwa", category: 'Indobanuro', unit: 'Ingano',
    colorVariant: 'Ibara', sizeVariant: 'Ubunini', stockLabel: 'Ingano',
    lowStockAlert: 'Umuhamagaro wa Stock bike', buyingPrice: 'Igiciro cyo Kugura (RWF)',
    sellingPrice: 'Igiciro cyo Kugurisha (RWF)', profitPerUnit: 'Inyungu kuri buri kimwe',
    noProducts: 'Nta bicuruzwa bibonetse', productCreated: 'Igicuruzwa gishyizweho neza',
    productUpdated: 'Igicuruzwa gihinduwe neza', addProductHere: 'Ongeraho hano',
    low: 'Bike', setup: 'Uzuza', profit: 'Inyungu', buy: 'Kugura', sell: 'Kugurisha',
    saleLabel: 'Kugurisha', salesTitle: 'Gucunga Kugurisha', newSale: 'Kugurisha Gushya', today: 'Uyu munsi',
    customerName: "Izina ry'Umukiriya (Ntibisabwa)", walkIn: 'Umukiriya',
    walkInPlaceholder: 'Umukiriya', items: 'Ibicuruzwa', selectProduct: 'Hitamo igicuruzwa',
    addItem: '+ Ongeraho igicuruzwa', total: 'Igiteranyo', recordSale: 'Bika Kugurisha',
    saleRecorded: 'Kugurisha kwabitswe neza', saleUpdated: 'Kugurisha kwahinduwe neza', view: 'Reba', receipt: 'Inyemeza',
    delete: 'Siba', noSales: 'Nta kugurisha kwabitswe', saleDetails: 'Amakuru yo Kugurisha',
    customer: 'Umukiriya', dateTime: 'Itariki na Isaha', date: 'Itariki', qty: 'Ingano', price: 'Igiciro',
    printReceipt: 'Sohora Inyemeza',
    paymentMethod: 'Uburyo bwo Kwishyura', amountPaid: 'Amafaranga Yishyuwe',
    customerPhone: "Terefone y'Umukiriya", debtDate: "Itariki y'Ideni", dueDate: "Itariki y'Isezerano",
    balance: 'Ibisigaye', fullDebt: 'Ideni Ryose', partialPayment: 'Igice Cyishyuwe',
    paid: 'Yishyuwe', totalDebt: 'Ideni Ryose', unpaidCustomers: 'Abakiriya Badafite',
    phone: 'Terefone', totalSale: 'Igurishwa Ryose', remaining: 'Ibisigaye',
    debtTakenAt: "Isaha atwariye ho ideni", noDebts: 'Nta madeni yabitswe', receivePayment: 'Kwakira Amafaranga',
    amountToReceive: 'Amafaranga yo Kwakira', confirmPayment: 'Emeza Kwishyura',
    sold: 'Byagurishijwe', yashize: 'Yashize', actions: 'Ibikorwa', debtsManagement: 'Gucunga Amadeni',
    recent: 'Vuba',
    expensesTitle: 'Gukurikirana Ibyakoreshejwe', addExpense: 'Ongeraho Ibyakoreshejwe',
    editExpense: 'Hindura Ibyakoreshejwe', totalExpensesLabel: 'Igiteranyo',
    thisMonth: 'Ukwezi kuno', description: 'Ibisobanuro', amount: 'Amafaranga (RWF)',
    expDate: 'Itariki', descPlaceholder: 'urugero: Umuriro, Gutwara...',
    expenseAdded: 'Ibyakoreshejwe byabitswe neza', expenseUpdated: 'Ibyakoreshejwe byahinduwe neza',
    noExpenses: 'Nta byakoreshejwe byabitswe',
    reportsTitle: 'Raporo', reportsSub: 'Kora no kohereza raporo',
    download: 'Pakurura', print: 'Sohora', period: 'Igihe', allTime: 'Igihe Cyose',
    daily: 'Buri Munsi', weekly: 'Buri Cyumweru', monthly: 'Buri Kwezi',
    reportType: 'Ubwoko bwa Raporo', from: 'Kuva', to: 'Kugeza', clear: 'Siba',
    financialSummary: "Incamake y'Imari", salesReport: 'Raporo yo Kugurisha',
    expensesReport: "Raporo y'Ibyakoreshejwe", inventoryReport: "Raporo y'Ububiko",
    generated: 'Yakozwe', noData: 'Nta makuru muri iki gihe',
    totalInventoryValue: "IGITERANYO CY'UBUBIKO",
    status: 'Imiterere', lowStock: 'Bike', ok: 'Neza',
    value: 'Igiciro', error: 'Ibyabaye', close: 'Funga',
    edit: 'Hindura', cancel: 'Hagarika', create: 'Shyiraho', update: 'Vugurura',
    debt: 'Ideni', add: 'Ongeraho', none: 'Nta na kimwe', products_in_cat: 'ibicuruzwa muri iyi ndobanuro',
     deleteConfirm: 'Siba iki kintu?', cannotDelete: 'Ntubashe gusiba',
     changeLanguage: 'Hindura Ururimi',
   },
 };

const rwDays = ['Ku cyumweru', 'Kuwa mbere', 'Kuwa kabiri', 'Kuwa gatatu', 'Kuwa kane', 'Kuwa gatanu', 'Kuwa gatandatu'];
const rwMonths = ['Mutarama', 'Gashyantare', 'Werurwe', 'Mata', 'Gicurasi', 'Kamena', 'Nyakanga', 'Kanama', 'Nzeri', 'Ukwakira', 'Ugushyingo', 'Ukuboza'];

const LangContext = createContext();

export function LangProvider({ children }) {
  const [lang, setLang] = useState('en');
  const t = (key) => translations[lang][key] || translations['en'][key] || key;

  const formatDate = (d, opts = {}) => {
    if (lang === 'rw') {
      const { weekday, year, month, day } = opts;
      const parts = [];
      if (weekday) parts.push(rwDays[d.getDay()]);
      if (day) parts.push(d.getDate());
      if (month) parts.push(rwMonths[d.getMonth()]);
      if (year) parts.push(d.getFullYear());
      return parts.join(' ') || d.toLocaleDateString('en-US');
    }
    return d.toLocaleDateString(lang, opts);
  };

  const formatDateTime = (d) => {
    if (lang === 'rw') {
      const date = `${rwDays[d.getDay()]}, ${d.getDate()} ${rwMonths[d.getMonth()]} ${d.getFullYear()}`;
      const time = d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true });
      return `${date} ${time}`;
    }
    return d.toLocaleString(lang);
  };

  return (
    <LangContext.Provider value={{ lang, setLang, t, formatDate, formatDateTime }}>
      {children}
    </LangContext.Provider>
  );
}

export const useLang = () => useContext(LangContext);
