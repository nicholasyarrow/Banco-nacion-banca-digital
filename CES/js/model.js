class BankModel {
    constructor() {
        this.API_URL = 'http://localhost:3000/api';
        this.session = { user: null, isAuthenticated: false };
    }

    async validateCredentials(dni, password) {
        const response = await fetch(`${this.API_URL}/login`, {
            method: 'POST', headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ dni, password })
        });
        const data = await response.json();
        if (!data.success) throw new Error(data.message);
        sessionStorage.setItem('tempUser', JSON.stringify(data.user));
        return data.user;
    }

    verifyOTP(code) {
        if (code !== '123456') throw new Error("Código incorrecto.");
        const stored = sessionStorage.getItem('tempUser');
        if (!stored) throw new Error("Sesión expirada.");
        this.session.user = JSON.parse(stored);
        this.session.isAuthenticated = true;
        sessionStorage.removeItem('tempUser');
        return this.session.user;
    }

    async getDashboardData() {
        if (!this.session.user) throw new Error("No autenticado");
        const response = await fetch(`${this.API_URL}/dashboard?userId=${this.session.user.id}`);
        const data = await response.json();
        
        if(data.user) {
            this.session.user = { ...this.session.user, ...data.user };
        }

        if(data.accounts.savings) data.accounts.savings.balance = parseFloat(data.accounts.savings.balance);
        if(data.accounts.wallet) data.accounts.wallet.balance = parseFloat(data.accounts.wallet.balance);
        return { user: this.session.user, accounts: data.accounts, transactions: data.transactions };
    }

    async updateUserSettings(settings) {
        if (!this.session.user) return;
        const response = await fetch(`${this.API_URL}/settings`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ userId: this.session.user.id, settings })
        });
        const data = await response.json();
        if (!data.success) throw new Error(data.error);
        this.session.user.settings = settings;
    }

    async processTransaction(type, amount, dest, desc) {
        const response = await fetch(`${this.API_URL}/transaction`, {
            method: 'POST', headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ userId: this.session.user.id, type: type, amount, dest, desc_override: desc })
        });
        const data = await response.json();
        if (!data.success) throw new Error(data.error);
        return {
            id: data.txId, date: new Date().toLocaleString(),
            description: desc || `Operación a ${dest}`,
            amount: -parseFloat(amount), transaction_type: 'DEBIT'
        };
    }

    async getContacts() {
        const response = await fetch(`${this.API_URL}/contacts?userId=${this.session.user.id}`);
        const data = await response.json();
        return data.contacts || [];
    }

    async registerUser(dni, name, phone, password) {
        const response = await fetch(`${this.API_URL}/register`, {
            method: 'POST', headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ dni, name, phone, password })
        });
        const data = await response.json();
        if (!data.success) throw new Error(data.error);
        return true;
    }

    async claimBonus() {
        if (this.session.user.bonus_claimed) throw new Error("Ya cobrado");
        this.session.user.bonus_claimed = true;
        return true;
    }

    getAdminMetrics() { return { users: 1540, tx_count: 8500, latency: 45, waf: 2 }; }
    logout() { this.session = { user: null, isAuthenticated: false }; sessionStorage.clear(); }
}