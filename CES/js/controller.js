class BankController {
    constructor(model, view) {
        this.model = model;
        this.view = view;
        window.app = this; 
        this.handlers = {
            navigate: (page) => this.handleNavigation(page),
            showDetail: (id) => this.handleDetail(id),
            updateCompanies: () => this.updateServiceCompanies(),
            toggleYapeMode: (mode) => this.toggleYapeMode(mode)
        };
    }

    init() {
        if (this.model.session.isAuthenticated && this.model.session.user) this.redirectUser(this.model.session.user);
        else { this.view.renderLogin(); this.bindLoginEvents(); }
    }
    redirectUser(user) { if (user.role === 'admin') this.renderAdmin(); else this.renderDashboard(); }
    
    bindLoginEvents() {
        const form = document.getElementById('loginForm'); if(!form) return;
        form.addEventListener('submit', async (e) => { e.preventDefault(); try {
            const user = await this.model.validateCredentials(document.getElementById('dni').value, document.getElementById('pass').value);
            if(user.role === 'admin') { this.model.verifyOTP('123456'); this.renderAdmin(); }
            else { this.view.renderOTP(user.phone); this.bindOTPEvents(); }
        } catch(err) { this.view.showToast(err.message, 'error'); } });
    }
    bindOTPEvents() {
        const form = document.getElementById('otpForm'); if(!form) return;
        form.addEventListener('submit', (e) => { e.preventDefault(); try {
            this.model.verifyOTP(document.getElementById('otpCode').value);
            this.view.showToast("Bienvenido", 'success'); this.renderDashboard();
        } catch(err) { this.view.showToast(err.message, 'error'); } });
    }
    
    async renderDashboard() {
        try { const data = await this.model.getDashboardData(); this.view.renderCitizenDashboard(data); this.bindDashboardEvents(); }
        catch(e) { console.error(e); this.model.logout(); this.init(); }
    }
    renderAdmin() { const m = this.model.getAdminMetrics(); this.view.renderAdminDashboard(m); this.bindDashboardEvents(); }

    bindDashboardEvents() {
        document.getElementById('logoutBtn')?.addEventListener('click', () => { this.model.logout(); this.init(); });
        document.getElementById('btnClaimBonus')?.addEventListener('click', async () => {
            try { await this.model.claimBonus(); this.view.showToast("Bono Cobrado", 'success'); this.renderDashboard(); }
            catch(e) { this.view.showToast(e.message, 'error'); }
        });
    }

    bindProfileEvents() {
        const form = document.getElementById('profileForm'); if(!form) return;
        form.addEventListener('submit', async (e) => {
            e.preventDefault();
            const settings = {
                online: document.getElementById('setOnline').checked,
                abroad: document.getElementById('setAbroad').checked,
                limit: parseInt(document.getElementById('setLimit').value),
                alias: document.getElementById('setAlias').value
            };
            try {
                await this.model.updateUserSettings(settings);
                this.view.showToast("Configuración Guardada", 'success');
                this.renderDashboard();
            } catch(err) { this.view.showToast(err.message, 'error'); }
        });
    }

    async handleNavigation(page) {
        if (page === 'login') { this.view.renderLogin(); this.bindLoginEvents(); }
        else if (page === 'register') { this.view.renderRegister(); } 
        else if (page === 'profile') { 
            this.view.renderProfile(this.model.session.user); 
            this.bindProfileEvents(); 
        }
        else if (page === 'transfer') { this.view.renderOperationsForm('ahorros'); this.bindOperationEvents(); }
        else if (page === 'services') { this.view.renderOperationsForm('services'); this.bindOperationEvents(); }
        else if (page === 'transferWallet') {
            const contacts = await this.model.getContacts();
            this.view.renderOperationsForm('wallet', contacts);
            this.bindOperationEvents();
        } else if (page === 'dashboard') this.renderDashboard();
    }

    updateServiceCompanies() { 
        const t = document.getElementById('srvType').value; const s = document.getElementById('srvCompany'); s.innerHTML='';
        (t==='luz'?['Luz del Sur','Enel']:t==='agua'?['Sedapal']:['Claro','Movistar']).forEach(o=>{const e=document.createElement('option');e.text=o;s.add(e)});
    }
    toggleYapeMode(m) { 
        const c=document.getElementById('modeContact'); const t=document.querySelectorAll('#yapeTabs .nav-link');
        if(m==='contact'){c.style.display='block';t[0].classList.add('active');t[1].classList.remove('active');}
        else{c.style.display='none';document.getElementById('dest').value='';t[0].classList.remove('active');t[1].classList.add('active');}
    }

    bindOperationEvents() {
        const form = document.getElementById('operationForm'); if(!form) return;
        form.addEventListener('submit', async (e) => {
            e.preventDefault();
            const type = document.getElementById('opType').value;
            const dest = document.getElementById('dest').value;
            const amount = document.getElementById('amount').value;
            
            let desc = '';
            if (type === 'SAVINGS' && document.getElementById('bankDest')) desc = `Transf. a ${document.getElementById('bankDest').value} - ${document.getElementById('beneficiary').value}`;
            else if (type === 'SAVINGS' && document.getElementById('srvCompany')) desc = `Pago ${document.getElementById('srvCompany').value}`;

            try {
                const btn = form.querySelector('button[type="submit"]'); btn.disabled=true; btn.innerText="Procesando...";
                const tx = await this.model.processTransaction(type, amount, dest, desc);
                this.view.showReceipt(tx); setTimeout(()=>this.renderDashboard(), 500);
            } catch(err) { this.view.showToast(err.message, 'error'); form.querySelector('button').disabled=false; }
        });
    }
    handleDetail(id) { this.model.getDashboardData().then(d=>{const tx=d.transactions.find(t=>t.id===id);if(tx)this.view.showReceipt(tx)}); }
}