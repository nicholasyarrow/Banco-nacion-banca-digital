class BankView {
    constructor() {
        this.app = document.getElementById('app');
        this.modalEl = new bootstrap.Modal(document.getElementById('receiptModal'));
        this.toastEl = document.getElementById('liveToast');
        this.toast = new bootstrap.Toast(this.toastEl);
    }

    showToast(msg, type = 'info') {
        const body = document.getElementById('toastMessage');
        const el = document.getElementById('liveToast');
        body.innerText = msg;
        el.className = `toast align-items-center text-white border-0 ${type === 'error' ? 'bg-danger' : 'bg-primary'}`;
        this.toast.show();
    }

    showReceipt(tx) {
        const body = document.getElementById('receiptBody');
        body.innerHTML = `
            <ul class="list-group list-group-flush">
                <li class="list-group-item d-flex justify-content-between"><span>Operación:</span> <strong>${tx.id}</strong></li>
                <li class="list-group-item d-flex justify-content-between"><span>Fecha:</span> <span>${tx.date}</span></li>
                <li class="list-group-item d-flex justify-content-between text-end"><span class="me-3">Detalle:</span> <span>${tx.description}</span></li>
                <li class="list-group-item d-flex justify-content-between fs-5 text-bn-red"><span>Monto:</span> <strong>S/ ${Math.abs(tx.amount).toFixed(2)}</strong></li>
                <li class="list-group-item text-center text-success fw-bold"><i class="fas fa-check-circle"></i> Transacción Exitosa</li>
            </ul>
        `;
        this.modalEl.show();
    }

    renderLogin() {
        document.body.className = "bg-light";
        this.app.innerHTML = `
            <div class="container d-flex justify-content-center align-items-center vh-100 fade-in">
                <div class="card shadow-lg border-0" style="width: 24rem;">
                    <div class="card-header bg-white text-center border-0 pt-4">
                        <div class="rounded-circle bg-bn-red text-white d-inline-flex justify-content-center align-items-center mb-2" style="width: 50px; height: 50px; font-weight:bold;">BN</div>
                        <h4 class="text-bn-red fw-bold">Multired Virtual</h4>
                        <p class="text-muted small">Banca Segura por Internet</p>
                    </div>
                    <div class="card-body px-4 pb-4">
                        <form id="loginForm">
                            <div class="mb-3"><label class="fw-bold">DNI / Usuario</label><input type="text" id="dni" class="form-control" maxlength="8" placeholder="Ingrese 8 dígitos"></div>
                            <div class="mb-3"><label class="fw-bold">Clave</label><input type="password" id="pass" class="form-control" maxlength="6" placeholder="6 dígitos"></div>
                            <button type="submit" class="btn btn-bn-red w-100 py-2 fw-bold">Ingresar</button>
                        </form>
                        <div class="mt-3 text-center pt-3 border-top">
                            <button class="btn btn-link text-decoration-none text-bn-red" onclick="app.handlers.navigate('register')">Crear Cuenta Digital</button>
                        </div>
                    </div>
                </div>
            </div>
        `;
    }

    renderOTP(phone) {
        const masked = phone ? phone.replace(/(\d{2})(\d{4})(\d{3})/, "$1****$3") : "9** *** **9";
        this.app.innerHTML = `
            <div class="container d-flex justify-content-center align-items-center vh-100 fade-in">
                <div class="card shadow-lg border-0" style="width: 22rem;">
                    <div class="card-body px-4 py-5 text-center">
                        <div class="bg-light rounded-circle p-3 mb-3 text-bn-red"><i class="fas fa-shield-alt fa-2x"></i></div>
                        <h4 class="fw-bold mb-2">Token Digital</h4>
                        <p class="text-muted small mb-4">Código enviado a <strong>${masked}</strong></p>
                        <form id="otpForm">
                            <div class="mb-4"><input type="text" id="otpCode" class="form-control text-center fw-bold" placeholder="000000" maxlength="6" style="letter-spacing: 5px;"></div>
                            <button type="submit" class="btn btn-bn-red w-100 py-2 fw-bold">Validar</button>
                        </form>
                        <button class="btn btn-link text-muted mt-3" onclick="app.handlers.navigate('login')">Cancelar</button>
                    </div>
                </div>
            </div>
        `;
    }

    renderRegister() {
        this.app.innerHTML = `
            <div class="container d-flex justify-content-center align-items-center min-vh-100 py-5">
                <div class="card shadow-lg border-0" style="width: 26rem;">
                    <div class="card-header bg-white text-center border-0 pt-4"><h4 class="text-bn-red fw-bold">Registro Digital</h4></div>
                    <div class="card-body px-4 pb-4">
                        <form id="registerForm">
                            <div class="mb-3"><label class="fw-bold">DNI</label><input type="text" id="regDni" class="form-control" maxlength="8" required></div>
                            <div class="mb-3"><label class="fw-bold">Nombre Completo</label><input type="text" id="regName" class="form-control" required></div>
                            <div class="mb-3"><label class="fw-bold">Celular</label><input type="text" id="regPhone" class="form-control" maxlength="9" required></div>
                            <div class="mb-3"><label class="fw-bold">Clave (6 dígitos)</label><input type="password" id="regPass" class="form-control" maxlength="6" required></div>
                            <button type="submit" class="btn btn-bn-red w-100 fw-bold">Crear Cuenta</button>
                        </form>
                        <div class="mt-3 text-center"><button class="btn btn-link text-muted text-decoration-none" onclick="app.handlers.navigate('login')">Volver</button></div>
                    </div>
                </div>
            </div>
        `;
    }

    renderCitizenDashboard(data) {
        document.body.className = "bg-light";
        const savBal = Number(data.accounts.savings.balance);
        const walBal = Number(data.accounts.wallet.balance);
        const alias = data.user.settings?.alias ? `(${data.user.settings.alias})` : '';

        const navbar = `
            <nav class="navbar navbar-expand-lg navbar-light bg-white border-bottom shadow-sm sticky-top">
                <div class="container">
                    <a class="navbar-brand fw-bold" href="#"><span class="text-bn-red">Banco</span> Nación</a>
                    <div class="d-flex align-items-center gap-3">
                        <div class="d-none d-md-block text-end"><div class="fw-bold text-dark">${data.user.full_name}</div><small class="text-muted">Cliente</small></div>
                        <div class="user-avatar" onclick="app.handlers.navigate('profile')" style="width:38px;height:38px;background:#f1f1f1;border-radius:50%;display:grid;place-items:center;cursor:pointer;border:1px solid #ddd;" title="Configuración"><i class="fas fa-cog text-secondary"></i></div>
                        <button id="logoutBtn" class="btn btn-outline-danger btn-sm rounded-pill px-3">Salir</button>
                    </div>
                </div>
            </nav>
        `;

        const products = `
            <div class="row g-4 mb-4">
                <div class="col-md-6">
                    <div class="card shadow-sm border-0 h-100 product-card">
                        <div class="card-body">
                            <div class="d-flex justify-content-between mb-3"><h5 class="card-title text-secondary">Ahorros ${alias}</h5><span class="badge bg-light text-dark border">Soles</span></div>
                            <h2 class="display-6 fw-bold text-bn-red mb-3">S/ ${savBal.toFixed(2)}</h2>
                            <p class="text-muted small mb-4">${data.accounts.savings.account_number}</p>
                            <div class="d-grid gap-2 d-md-flex">
                                <button class="btn btn-bn-red flex-grow-1" onclick="app.handlers.navigate('transfer')">Transferir</button>
                                <button class="btn btn-outline-secondary flex-grow-1" onclick="app.handlers.navigate('services')">Pagos</button>
                            </div>
                        </div>
                    </div>
                </div>
                <div class="col-md-6">
                    <div class="card shadow-sm border-0 h-100 product-card wallet-card">
                        <div class="card-body">
                            <div class="d-flex justify-content-between mb-3"><h5 class="card-title text-secondary">Billetera Digital</h5><span class="badge bg-light text-dark border">Móvil</span></div>
                            <h2 class="display-6 fw-bold text-dark mb-3">S/ ${walBal.toFixed(2)}</h2>
                            <p class="text-muted small mb-4">Cel: ${data.accounts.wallet.account_number}</p>
                            <button class="btn btn-primary w-100" style="background-color: a30f1d; border:none;" onclick="app.handlers.navigate('transferWallet')">Yapear / Plinear</button>
                        </div>
                    </div>
                </div>
            </div>
        `;

        const txList = data.transactions.map(tx => `
            <div class="list-group-item list-group-item-action d-flex justify-content-between align-items-center p-3 border-0 border-bottom" onclick="app.handlers.showDetail(${tx.id})">
                <div class="d-flex align-items-center">
                    <div class="bg-light rounded-circle p-2 me-3 text-center" style="width:40px; height:40px;"><i class="fas ${tx.transaction_type === 'CREDIT' ? 'fa-arrow-down text-success' : 'fa-arrow-up text-danger'}"></i></div>
                    <div><div class="fw-bold">${tx.description}</div><small class="text-muted">${tx.date}</small></div>
                </div>
                <div class="fw-bold ${tx.transaction_type === 'CREDIT' ? 'text-success' : 'text-danger'}">${tx.transaction_type === 'CREDIT' ? '+' : ''} S/ ${Math.abs(tx.amount).toFixed(2)}</div>
            </div>
        `).join('');

        this.app.innerHTML = `${navbar}<div class="container py-4 fade-in">${products}<div class="alert alert-warning border-warning d-flex align-items-center shadow-sm mb-4"><i class="fas fa-gift fs-1 me-3 text-warning"></i><div class="flex-grow-1"><h5 class="alert-heading fw-bold mb-0">Bono Yanapay</h5><small>Subsidio disponible.</small></div><button id="btnClaimBonus" class="btn btn-warning text-white fw-bold shadow-sm" ${data.user.bonus_claimed ? 'disabled' : ''}>${data.user.bonus_claimed ? 'Cobrado' : 'Consultar'}</button></div><div class="card shadow-sm border-0 mt-4"><div class="card-header bg-white fw-bold py-3">Últimos Movimientos</div><div class="list-group list-group-flush">${txList.length ? txList : '<div class="p-4 text-center text-muted">Sin movimientos</div>'}</div></div></div>`;
    }

    renderProfile(user) {
        const settings = user.settings || {};
        this.app.innerHTML = `
            <div class="container py-5 fade-in" style="max-width: 600px;">
                <div class="card shadow border-0">
                    <div class="card-header bg-white border-0 pt-4 px-4 d-flex justify-content-between align-items-center"><h4 class="text-bn-red fw-bold m-0">Mi Perfil</h4><button class="btn btn-sm btn-outline-secondary" onclick="app.renderDashboard()">Volver</button></div>
                    <div class="card-body p-4">
                        <form id="profileForm">
                            <h6 class="text-muted mb-3 text-uppercase small fw-bold">Datos Personales</h6>
                            <div class="mb-3"><label class="form-label">Nombre</label><input type="text" class="form-control bg-light" value="${user.full_name}" disabled></div>
                            <div class="mb-3"><label class="form-label">DNI</label><input type="text" class="form-control bg-light" value="${user.dni}" disabled></div>
                            <hr class="my-4">
                            <h6 class="text-muted mb-3 text-uppercase small fw-bold">Configuración</h6>
                            <div class="d-flex justify-content-between align-items-center mb-3"><label class="form-check-label fw-bold" for="setOnline">Compras Web</label><div class="form-check form-switch"><input class="form-check-input" type="checkbox" id="setOnline" ${settings.online ? 'checked' : ''} style="width: 3em; height: 1.5em;"></div></div>
                            <div class="d-flex justify-content-between align-items-center mb-3"><label class="form-check-label fw-bold" for="setAbroad">Uso Exterior</label><div class="form-check form-switch"><input class="form-check-input" type="checkbox" id="setAbroad" ${settings.abroad ? 'checked' : ''} style="width: 3em; height: 1.5em;"></div></div>
                            <div class="mb-3 mt-4"><label class="form-label fw-bold">Límite Diario</label><select class="form-select" id="setLimit"><option value="500" ${settings.limit==500?'selected':''}>S/ 500</option><option value="1500" ${settings.limit==1500?'selected':''}>S/ 1,500</option><option value="5000" ${settings.limit==5000?'selected':''}>S/ 5,000</option></select></div>
                            <div class="mb-3"><label class="form-label fw-bold">Alias</label><input type="text" id="setAlias" class="form-control" value="${settings.alias || ''}" placeholder="Ej: Mi Sueldo"></div>
                            <button type="submit" class="btn btn-bn-red w-100 mt-3 py-2 fw-bold">Guardar Cambios</button>
                        </form>
                    </div>
                </div>
            </div>
        `;
    }

    renderAdminDashboard(metrics) {
        document.body.className = "bg-light"; 
        const navbar = `<nav class="navbar navbar-expand-lg navbar-light bg-white border-bottom shadow-sm"><div class="container-fluid"><span class="navbar-brand fw-bold"><i class="fas fa-chart-line me-2 text-primary"></i>Centro de Control AWS</span><button id="logoutBtn" class="btn btn-sm btn-outline-dark">Salir</button></div></nav>`;
        const bars = Array.from({length: 12}, () => Math.floor(Math.random() * (90 - 20) + 20)).map((h, i) => `<div class="chart-bar" style="height: ${h}%; animation-delay: ${i * 0.1}s;" title="${h} reqs"></div>`).join('');
        this.app.innerHTML = `${navbar}<div class="container-fluid py-4 fade-in"><div class="row g-4 mb-4"><div class="col-md-3"><div class="card border-0 shadow-sm h-100 border-start border-4 border-primary"><div class="card-body"><div class="text-muted small text-uppercase fw-bold">Usuarios</div><h2 class="fw-bold text-dark">${metrics.users}</h2></div></div></div><div class="col-md-3"><div class="card border-0 shadow-sm h-100 border-start border-4 border-info"><div class="card-body"><div class="text-muted small text-uppercase fw-bold">Transacciones</div><h2 class="fw-bold text-dark">${metrics.tx_count}</h2></div></div></div><div class="col-md-3"><div class="card border-0 shadow-sm h-100 border-start border-4 border-success"><div class="card-body"><div class="text-muted small text-uppercase fw-bold">Latencia</div><h2 class="fw-bold text-success">${metrics.latency}ms</h2></div></div></div><div class="col-md-3"><div class="card border-0 shadow-sm h-100 border-start border-4 border-danger"><div class="card-body"><div class="text-muted small text-uppercase fw-bold">Alertas</div><h2 class="fw-bold text-danger">${metrics.waf}</h2></div></div></div></div><div class="row g-4"><div class="col-md-8"><div class="card border-0 shadow-sm p-4 h-100"><h5 class="mb-4 fw-bold">Tráfico de Red</h5><div class="chart-container border-bottom pb-0">${bars}</div></div></div><div class="col-md-4"><div class="card border-0 shadow-sm p-4 h-100"><h5 class="mb-4 fw-bold">Infraestructura</h5><ul class="list-group list-group-flush"><li class="list-group-item border-0 px-0 py-2 d-flex justify-content-between"><span class="fw-bold text-secondary">RDS</span><span class="badge bg-success">Online</span></li><li class="list-group-item border-0 px-0 py-2 d-flex justify-content-between"><span class="fw-bold text-secondary">EC2</span><span class="badge bg-success">Healthy</span></li><li class="list-group-item border-0 px-0 py-2 d-flex justify-content-between"><span class="fw-bold text-secondary">WAF</span><span class="badge bg-success">Active</span></li></ul></div></div></div></div>`;
    }

    renderOperationsForm(type, contacts = []) {
        let content = '', title = '';
        let dbValue = 'SAVINGS'; 

        if (type === 'ahorros') {
            title = 'Transferencia Bancaria';
            dbValue = 'SAVINGS';
            content = `
                <div class="mb-3"><label class="fw-bold">Banco Destino</label><select class="form-select" id="bankDest"><option>BCP</option><option>BBVA</option><option>Interbank</option></select></div>
                <div class="mb-3"><label class="fw-bold">CCI</label><input type="text" id="dest" class="form-control" maxlength="20" required></div>
                <div class="mb-3"><label class="fw-bold">Beneficiario</label><input type="text" id="beneficiary" class="form-control"></div>
            `;
        } else if (type === 'services') {
            title = 'Pago de Servicios';
            dbValue = 'SAVINGS';
            content = `
                <div class="mb-3"><label class="fw-bold">Servicio</label><select id="srvType" class="form-select" onchange="app.handlers.updateCompanies()"><option value="luz">Luz</option><option value="agua">Agua</option></select></div>
                <div class="mb-3"><label class="fw-bold">Empresa</label><select id="srvCompany" class="form-select"><option>Luz del Sur</option><option>Enel</option></select></div>
                <div class="mb-3"><label class="fw-bold">Suministro</label><input type="text" id="dest" class="form-control" required></div>
            `;
        } else {
            title = 'Yapear a Contacto';
            dbValue = 'WALLET';
            const opts = contacts.map(c => `<option value="${c.phone}">${c.name} (${c.alias})</option>`).join('');
            content = `
                <ul class="nav nav-tabs mb-3" id="yapeTabs"><li class="nav-item"><a class="nav-link active" href="#" onclick="app.handlers.toggleYapeMode('contact')">Contactos</a></li><li class="nav-item"><a class="nav-link" href="#" onclick="app.handlers.toggleYapeMode('number')">Número</a></li></ul>
                <div id="modeContact" class="mb-3"><label class="fw-bold">Contacto</label><select class="form-select" onchange="document.getElementById('dest').value=this.value"><option value="">Elegir...</option>${opts}</select></div>
                <div class="mb-3"><label class="fw-bold">Celular</label><input type="text" id="dest" class="form-control" maxlength="9" required></div>
            `;
        }
        
        this.app.innerHTML = `
            <div class="container py-5 fade-in" style="max-width: 500px;">
                <div class="card shadow border-0">
                    <div class="card-header bg-white border-0 pt-4 px-4"><h4 class="text-bn-red fw-bold">${title}</h4></div>
                    <div class="card-body p-4">
                        <form id="operationForm">
                            <!-- INPUT HIDDEN CORRECTO -->
                            <input type="hidden" id="opType" value="${dbValue}">
                            ${content}
                            <div class="mb-3"><label class="fw-bold">Monto (S/)</label><input type="number" id="amount" class="form-control" step="0.01" required></div>
                            <div class="d-grid gap-2 mt-4"><button type="submit" class="btn btn-bn-red py-2">Confirmar</button><button type="button" class="btn btn-outline-secondary" onclick="app.renderDashboard()">Cancelar</button></div>
                        </form>
                    </div>
                </div>
            </div>
        `;
    }
}