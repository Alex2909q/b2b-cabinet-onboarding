/**
 * Nova Post B2B Digital Onboarding - CPO Architecture Portal & Simulator Engine
 * Author: Chief Product Officer (CPO) Architecture Suite
 */

document.addEventListener('DOMContentLoaded', () => {
    initVersionTabs();
    initMermaidDiagrams();
    initSimulator();
    initTelemetryLogger();
});

/* ----------------------------------------------------
   1. Version Tabs & Navigation
---------------------------------------------------- */
function initVersionTabs() {
    const tabButtons = document.querySelectorAll('.v-tab-btn');
    const versionCards = document.querySelectorAll('.version-card-main');

    tabButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            const targetVersion = btn.getAttribute('data-target');

            tabButtons.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');

            if (targetVersion === 'all') {
                versionCards.forEach(card => {
                    card.style.display = 'block';
                    card.classList.remove('v-active');
                });
            } else {
                versionCards.forEach(card => {
                    if (card.id === targetVersion) {
                        card.style.display = 'block';
                        card.classList.add('v-active');
                    } else {
                        card.style.display = 'none';
                        card.classList.remove('v-active');
                    }
                });
            }
        });
    });

    // Smooth scrolling for navigation links
    document.querySelectorAll('.nav-link').forEach(link => {
        link.addEventListener('click', (e) => {
            const href = link.getAttribute('href');
            if (href.startsWith('#')) {
                e.preventDefault();
                const target = document.querySelector(href);
                if (target) {
                    target.scrollIntoView({ behavior: 'smooth' });
                    document.querySelectorAll('.nav-link').forEach(l => l.classList.remove('active'));
                    link.classList.add('active');
                }
            }
        });
    });
}

/* ----------------------------------------------------
   2. Mermaid Diagrams Initialization
---------------------------------------------------- */
function initMermaidDiagrams() {
    if (window.mermaid) {
        mermaid.initialize({
            startOnLoad: true,
            theme: 'dark',
            securityLevel: 'loose',
            themeVariables: {
                darkMode: true,
                background: '#090B0E',
                primaryColor: '#EE1D23',
                primaryTextColor: '#FFFFFF',
                primaryBorderColor: '#FF4D52',
                lineColor: '#94A3B8',
                secondaryColor: '#1E293B',
                tertiaryColor: '#15181E'
            }
        });
    }
}

/* ----------------------------------------------------
   3. Interactive Simulator State & Engine
---------------------------------------------------- */
const simState = {
    version: 'v05', // 'v05', 'v075', 'v10', 'v11'
    currentScreen: 'auth', // 'auth', 'contract', 'sales_wait', 'crm_sync', 'cabinet', 'session_guide'
    userRegistered: false,
    contractSigned: false,
    crmActive: false,
    sessionCount: 1,
    tourActive: false,
    tourStep: 1,
    videoOpen: false,
    videoSpeed: 1,
    multiSessionGuide: 'session1' // 'session1', 'session3', 'session5'
};

function initSimulator() {
    const simVerButtons = document.querySelectorAll('.sim-ver-btn');
    simVerButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            simVerButtons.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            simState.version = btn.getAttribute('data-sim-ver');
            logEvent(`switch_version_simulator`, { version: simState.version });
            resetSimulator();
        });
    });

    const resetBtn = document.getElementById('simResetBtn');
    if (resetBtn) {
        resetBtn.addEventListener('click', resetSimulator);
    }

    renderSimulatorScreen();
}

function resetSimulator() {
    simState.currentScreen = 'auth';
    simState.userRegistered = false;
    simState.contractSigned = false;
    simState.crmActive = false;
    simState.tourActive = false;
    simState.tourStep = 1;
    simState.videoOpen = false;
    logEvent(`simulator_reset`, { version: simState.version });
    renderSimulatorScreen();
}

function renderSimulatorScreen() {
    const displayArea = document.getElementById('simAppDisplay');
    const stateBadge = document.getElementById('simStateBadge');
    if (!displayArea) return;

    if (stateBadge) {
        stateBadge.textContent = getScreenBadgeText();
    }

    switch (simState.currentScreen) {
        case 'auth':
            renderAuthScreen(displayArea);
            break;
        case 'contract_v05':
            renderDocuSignScreen(displayArea);
            break;
        case 'sales_wait':
            renderSalesWaitScreen(displayArea);
            break;
        case 'contract_native':
            renderNativeContractScreen(displayArea);
            break;
        case 'cabinet':
            renderCabinetScreen(displayArea);
            break;
        default:
            renderAuthScreen(displayArea);
    }
}

function getScreenBadgeText() {
    switch (simState.currentScreen) {
        case 'auth': return 'Етап 1: Реєстрація та OTP';
        case 'contract_v05': return 'Етап 2: Зовнішня форма DocuSign';
        case 'sales_wait': return 'Етап 3: Очікування Сейлс SLA (до 2 год)';
        case 'contract_native': return 'Етап 2: Нативна форма в кабінеті + Auto-CRM';
        case 'cabinet': return 'Етап 4: Робочий простір Кабінету & Тур';
        default: return 'Онбординг Флоу';
    }
}

/* Screen 1: Registration */
function renderAuthScreen(container) {
    container.innerHTML = `
        <div class="sim-auth-box">
            <div style="text-align: center; margin-bottom: 20px;">
                <div style="display: inline-flex; align-items: center; justify-content: center; width: 44px; height: 44px; background: #EE1D23; border-radius: 10px; color: #fff; font-weight: 800; font-size: 1.2rem; margin-bottom: 10px;">
                    NP
                </div>
                <div class="sim-auth-title">Створення кабінету My Nova Post</div>
                <div class="sim-auth-sub">Введіть email або номер телефону для отримання коду</div>
            </div>

            <div class="sim-form-group">
                <label class="sim-form-label">Email або Телефон</label>
                <input type="text" id="simAuthInput" class="sim-input" value="business.partner@company.cz" placeholder="example@domain.com або +420...">
            </div>

            <div class="sim-form-group" id="simOtpSection" style="margin-top: 16px;">
                <label class="sim-form-label">Код підтвердження (OTP)</label>
                <div class="sim-otp-row">
                    <input type="text" maxlength="1" class="sim-input sim-otp-input" value="7">
                    <input type="text" maxlength="1" class="sim-input sim-otp-input" value="4">
                    <input type="text" maxlength="1" class="sim-input sim-otp-input" value="2">
                    <input type="text" maxlength="1" class="sim-input sim-otp-input" value="9">
                </div>
                <div style="font-size: 0.75rem; color: #10B981; margin-top: 6px; font-weight: 600;">✓ OTP верифіковано успішно</div>
            </div>

            <div class="sim-form-group" style="margin-top: 16px;">
                <label class="sim-form-label">Створіть пароль (необов'язково)</label>
                <input type="password" class="sim-input" value="••••••••••••" placeholder="Введіть пароль">
            </div>

            <div style="margin-top: 24px;">
                <button id="simBtnSignContract" class="sim-btn-block">
                    ✍️ Підписати договір зараз (${simState.version === 'v05' ? 'DocuSign' : 'Швидка форма'})
                </button>
                <button id="simBtnSkipContract" class="sim-btn-skip">
                    Пропустити цей крок та перейти в кабінет →
                </button>
            </div>
        </div>
    `;

    document.getElementById('simBtnSignContract').addEventListener('click', () => {
        logEvent('auth_contract_click', { version: simState.version });
        if (simState.version === 'v05') {
            simState.currentScreen = 'contract_v05';
        } else {
            simState.currentScreen = 'contract_native';
        }
        renderSimulatorScreen();
    });

    document.getElementById('simBtnSkipContract').addEventListener('click', () => {
        logEvent('auth_contract_skipped', { version: simState.version });
        simState.contractSigned = false;
        simState.crmActive = false;
        simState.currentScreen = 'cabinet';
        simState.tourActive = true;
        renderSimulatorScreen();
    });
}

/* Screen 2A: v0.5 DocuSign Form & Digital Signing */
function renderDocuSignScreen(container) {
    container.innerHTML = `
        <div class="sim-modal-overlay">
            <div class="sim-docusign-window">
                <div class="docusign-bar">
                    <div style="display:flex; align-items:center; gap:8px;">
                        <span style="color:#38BDF8;">●</span> DocuSign PowerForm v0.5 — Nova Post Agreement
                    </div>
                    <span style="font-size:0.75rem; opacity:0.7;">eIDAS / QES Certified</span>
                </div>
                <div class="docusign-content">
                    <div style="background:#F1F5F9; border-radius:8px; padding:12px 16px; margin-bottom:16px; font-size:0.8rem; color:#475569;">
                        ⚠️ <strong>v0.5 Обмеження:</strong> Клієнт вручну заповнює всі реквізити в зовнішній формі DocuSign. Після підпису дані передаються на ручну обробку сейлз-менеджеру.
                    </div>

                    <div class="sim-form-group">
                        <label class="sim-form-label">Повна юридична назва компанії</label>
                        <input type="text" id="dsCompany" class="sim-input" value="Bohemia Logistics s.r.o.">
                    </div>

                    <div style="display:grid; grid-template-columns: 1fr 1fr; gap:12px;">
                        <div class="sim-form-group">
                            <label class="sim-form-label">IČO / Реєстраційний номер</label>
                            <input type="text" class="sim-input" value="28472911">
                        </div>
                        <div class="sim-form-group">
                            <label class="sim-form-label">DIČ / VAT ID</label>
                            <input type="text" class="sim-input" value="CZ28472911">
                        </div>
                    </div>

                    <div class="sim-form-group">
                        <label class="sim-form-label">ПІБ Директора / Уповноваженої особи</label>
                        <input type="text" class="sim-input" value="Jan Novák">
                    </div>

                    <div class="sim-form-group">
                        <label class="sim-form-label">Електронний цифровий підпис (Клікніть для підпису)</label>
                        <div id="dsSignaturePad" class="signature-pad-mock">
                            ✍️ Натисніть сюди, щоб згенерувати підпис DocuSign
                        </div>
                    </div>

                    <div style="margin-top:20px; display:flex; gap:12px;">
                        <button id="dsSubmitBtn" class="sim-btn-block" style="background:#1E293B;" disabled>
                            Підписати та відправити на перевірку
                        </button>
                    </div>
                </div>
            </div>
        </div>
    `;

    const sigPad = document.getElementById('dsSignaturePad');
    const submitBtn = document.getElementById('dsSubmitBtn');

    sigPad.addEventListener('click', () => {
        sigPad.classList.add('signed');
        sigPad.innerHTML = 'Jan Novák (DocuSign Verified)';
        submitBtn.disabled = false;
        submitBtn.style.background = '#EE1D23';
        logEvent('docusign_signature_placed', { signer: 'Jan Novák' });
    });

    submitBtn.addEventListener('click', () => {
        logEvent('docusign_flow_completed_v05', { company: 'Bohemia Logistics s.r.o.' });
        simState.contractSigned = true;
        simState.currentScreen = 'sales_wait';
        renderSimulatorScreen();
    });
}

/* Screen 2B: v0.5 Sales Waiting Queue Simulation (SLA 2 hours) */
function renderSalesWaitScreen(container) {
    container.innerHTML = `
        <div class="sim-auth-box" style="text-align:center; max-width:500px;">
            <div style="font-size:2.4rem; margin-bottom:12px;">⏳</div>
            <div class="sim-auth-title">Договір відправлено на верифікацію</div>
            <div class="sim-auth-sub" style="margin-bottom:16px;">
                Менеджер відділу продажів отримав дані та вносить інформацію в CRM вручну.
            </div>

            <div style="background:#FFFBEB; border:1px solid #FDE68A; border-radius:8px; padding:16px; margin-bottom:20px; text-align:left;">
                <div style="font-size:0.85rem; font-weight:700; color:#B45309; margin-bottom:4px;">⏱️ SLA створення клієнта: до 2 робочих годин</div>
                <div style="font-size:0.78rem; color:#78350F; line-height:1.4;">
                    Після перевірки та активації в CRM вам надійде email із підтвердженням бізнес-статусу.
                </div>
            </div>

            <div style="display:flex; justify-content:center; gap:12px;">
                <button id="simSimulateSalesApprove" class="sim-btn-block" style="background:#10B981;">
                    ⚡ Симулювати схвалення менеджером (Внести в CRM)
                </button>
            </div>
            <button id="simGoToCabinetPending" class="sim-btn-skip" style="margin-top:12px;">
                Перейти в кабінет в режимі очікування →
            </button>
        </div>
    `;

    document.getElementById('simSimulateSalesApprove').addEventListener('click', () => {
        logEvent('sales_manual_crm_created', { sla_duration: '1h 12m' });
        simState.crmActive = true;
        simState.currentScreen = 'cabinet';
        simState.tourActive = true;
        renderSimulatorScreen();
    });

    document.getElementById('simGoToCabinetPending').addEventListener('click', () => {
        simState.crmActive = false;
        simState.currentScreen = 'cabinet';
        simState.tourActive = true;
        renderSimulatorScreen();
    });
}

/* Screen 2C: v0.75+ Native Cabinet Form & Instant CRM Sync */
function renderNativeContractScreen(container) {
    container.innerHTML = `
        <div class="sim-modal-overlay">
            <div class="sim-docusign-window" style="max-width:620px;">
                <div class="docusign-bar" style="background:#EE1D23;">
                    <div style="display:flex; align-items:center; gap:8px;">
                        <span>⚡</span> Нативна бізнес-форма в кабінеті (${simState.version.toUpperCase()})
                    </div>
                    <span style="font-size:0.75rem; background:rgba(0,0,0,0.25); padding:2px 8px; border-radius:4px;">Auto-CRM Sync &lt; 2s</span>
                </div>
                <div class="docusign-content">
                    <div style="background:#EFF6FF; border:1px solid #BFDBFE; border-radius:8px; padding:12px 16px; margin-bottom:16px; font-size:0.8rem; color:#1E40AF;">
                        ✨ <strong>v0.75 / v1.0 / v1.1 Інновація:</strong> Введення IČO автоматично підтягує дані з реєстру ARES / ЄДРПОУ. Миттєве створення бізнес-клієнта в CRM через API без участі сейлза!
                    </div>

                    <div style="display:flex; gap:10px; margin-bottom:16px;">
                        <div style="flex-grow:1;">
                            <label class="sim-form-label">Введіть IČO / Код компанії для автопошуку</label>
                            <input type="text" id="simIcoInput" class="sim-input" value="28472911">
                        </div>
                        <button id="simBtnAutoFill" style="margin-top:22px; padding:0 16px; background:#3B82F6; color:#fff; border:none; border-radius:6px; font-weight:700; font-size:0.8rem; cursor:pointer;">
                            🔍 Знайти
                        </button>
                    </div>

                    <div class="sim-form-group">
                        <label class="sim-form-label">Юридична назва (підтягнуто з реєстру)</label>
                        <input type="text" id="simNativeName" class="sim-input" value="Bohemia Logistics Solutions s.r.o." readonly style="background:#F8FAFC;">
                    </div>

                    <div style="display:grid; grid-template-columns: 1fr 1fr; gap:12px;">
                        <div class="sim-form-group">
                            <label class="sim-form-label">Юридична адреса</label>
                            <input type="text" class="sim-input" value="Václavské nám. 846/1, Praha 1" readonly style="background:#F8FAFC;">
                        </div>
                        <div class="sim-form-group">
                            <label class="sim-form-label">IBAN Рахунок</label>
                            <input type="text" class="sim-input" value="CZ6508000000192000145399">
                        </div>
                    </div>

                    <div class="sim-form-group">
                        <label class="sim-form-label">Електронний підпис договору</label>
                        <div id="simNativeSignPad" class="signature-pad-mock signed">
                            Jan Novák (Підтверджено через SmartID / DocuSign API)
                        </div>
                    </div>

                    <div style="margin-top:20px;">
                        <button id="simBtnNativeSubmit" class="sim-btn-block">
                            🚀 Підтвердити та миттєво активувати бізнес-аккаунт (1.2 сек)
                        </button>
                    </div>
                </div>
            </div>
        </div>
    `;

    document.getElementById('simBtnNativeSubmit').addEventListener('click', () => {
        logEvent('native_form_submitted', { version: simState.version, company: 'Bohemia Logistics Solutions s.r.o.' });
        logEvent('instant_crm_sync_success', { latency_ms: 1140 });
        simState.contractSigned = true;
        simState.crmActive = true;
        simState.currentScreen = 'cabinet';
        simState.tourActive = true;
        renderSimulatorScreen();
    });
}

/* Screen 3: Interactive Cabinet Dashboard & Tour Overlay */
function renderCabinetScreen(container) {
    const isBusiness = simState.crmActive;
    const hasContractSkipped = !simState.contractSigned;

    container.innerHTML = `
        <div class="sim-cabinet-header">
            <div class="sim-cab-logo">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="#EE1D23"><path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"/></svg>
                <span>My Nova Post</span>
            </div>

            <div class="sim-cab-actions">
                ${hasContractSkipped ? `
                    <button id="simHeaderContractBtn" class="sim-cab-btn-contract">
                        ✍️ Підписати договір (Стати Бізнес-клієнтом)
                    </button>
                ` : ''}

                <div class="sim-cab-user-status">
                    <span style="display:inline-block; width:8px; height:8px; border-radius:50%; background:${isBusiness ? '#10B981' : '#F59E0B'};"></span>
                    <span>${isBusiness ? '🏆 Бізнес-Клієнт (Активний)' : '👤 Фізична особа'}</span>
                </div>
            </div>
        </div>

        <div class="sim-cabinet-body">
            <!-- Top Dashboard Stats -->
            <div style="display:grid; grid-template-columns: repeat(4, 1fr); gap:16px;">
                <div style="background:#fff; border:1px solid #E2E8F0; padding:16px; border-radius:10px;" id="tourTargetStats">
                    <div style="font-size:0.75rem; color:#64748B; font-weight:600;">Відправлені посилки</div>
                    <div style="font-size:1.4rem; font-weight:800; color:#0F172A; margin-top:4px;">0</div>
                </div>
                <div style="background:#fff; border:1px solid #E2E8F0; padding:16px; border-radius:10px;">
                    <div style="font-size:0.75rem; color:#64748B; font-weight:600;">В дорозі</div>
                    <div style="font-size:1.4rem; font-weight:800; color:#0F172A; margin-top:4px;">0</div>
                </div>
                <div style="background:#fff; border:1px solid #E2E8F0; padding:16px; border-radius:10px;">
                    <div style="font-size:0.75rem; color:#64748B; font-weight:600;">Баланс / Бонуси</div>
                    <div style="font-size:1.4rem; font-weight:800; color:#0F172A; margin-top:4px;">0.00 CZK</div>
                </div>
                <div style="background:#fff; border:1px solid #E2E8F0; padding:16px; border-radius:10px;">
                    <div style="font-size:0.75rem; color:#64748B; font-weight:600;">Договір</div>
                    <div style="font-size:0.95rem; font-weight:700; color:${isBusiness ? '#10B981' : '#F59E0B'}; margin-top:6px;">
                        ${isBusiness ? '№ NP-CZ-2026/894' : 'Не укладено'}
                    </div>
                </div>
            </div>

            <!-- Main Interactive Workspace Area -->
            <div style="display:grid; grid-template-columns: 2fr 1fr; gap:20px;">
                <div style="background:#fff; border:1px solid #E2E8F0; border-radius:12px; padding:24px;" id="tourTargetParcel">
                    <div style="display:flex; align-items:center; justify-content:space-between; margin-bottom:16px;">
                        <h4 style="font-size:1.1rem; font-weight:800;">📦 Оформити посилку</h4>
                        <span style="font-size:0.8rem; color:#EE1D23; font-weight:700;">-15% B2B Тариф</span>
                    </div>
                    <div style="display:grid; grid-template-columns: 1fr 1fr; gap:12px; margin-bottom:12px;">
                        <input type="text" class="sim-input" placeholder="Відправник: Jan Novák" value="Jan Novák (Bohemia Logistics)">
                        <input type="text" class="sim-input" placeholder="Отримувач: Олена Ковальчук, Київ" value="Олена Ковальчук (+380...)">
                    </div>
                    <div style="display:flex; gap:12px;">
                        <button id="simBtnCreateParcelAction" style="background:#EE1D23; color:#fff; border:none; padding:10px 18px; border-radius:6px; font-weight:700; font-size:0.85rem; cursor:pointer;">
                            Розрахувати та створити посилку
                        </button>
                    </div>
                </div>

                <div style="background:#fff; border:1px solid #E2E8F0; border-radius:12px; padding:24px;" id="tourTargetTools">
                    <h4 style="font-size:1.1rem; font-weight:800; margin-bottom:12px;">⚡ Швидкі дії</h4>
                    <div style="display:flex; flex-direction:column; gap:8px;">
                        <button id="simBtnCallCourier" style="text-align:left; background:#F8FAFC; border:1px solid #E2E8F0; padding:10px 14px; border-radius:8px; font-size:0.85rem; font-weight:600; cursor:pointer;">
                            🚚 Викликати кур'єра
                        </button>
                        <button id="simBtnAddressBook" style="text-align:left; background:#F8FAFC; border:1px solid #E2E8F0; padding:10px 14px; border-radius:8px; font-size:0.85rem; font-weight:600; cursor:pointer;">
                            📇 Книга контактів
                        </button>
                        <button id="simBtnTemplates" style="text-align:left; background:#F8FAFC; border:1px solid #E2E8F0; padding:10px 14px; border-radius:8px; font-size:0.85rem; font-weight:600; cursor:pointer;">
                            📋 Шаблони відправлень & пакування
                        </button>
                    </div>
                </div>
            </div>

            <!-- Progressive Multi-Session Selector Bar (v1.1 Special Mode) -->
            ${simState.version === 'v11' ? `
                <div style="background:#0F172A; color:#fff; border-radius:12px; padding:16px 20px; display:flex; align-items:center; justify-content:space-between; margin-top:auto;">
                    <div style="display:flex; align-items:center; gap:12px;">
                        <span style="font-size:1.2rem;">🎯</span>
                        <div>
                            <div style="font-size:0.88rem; font-weight:800;">Контекстне навчання по сесіях (v1.1 Multi-Session Engine)</div>
                            <div style="font-size:0.75rem; color:#94A3B8;">Оберіть номер сесії користувача для тестування адаптивного онбордингу:</div>
                        </div>
                    </div>
                    <div style="display:flex; gap:8px;">
                        <button class="sim-sess-switch-btn ${simState.multiSessionGuide === 'session1' ? 'active' : ''}" data-sess="session1" style="padding:6px 12px; border-radius:6px; font-size:0.78rem; font-weight:700; cursor:pointer; background:${simState.multiSessionGuide === 'session1' ? '#EE1D23' : '#1E293B'}; color:#fff; border:none;">
                            1-ша сесія (Посилка)
                        </button>
                        <button class="sim-sess-switch-btn ${simState.multiSessionGuide === 'session3' ? 'active' : ''}" data-sess="session3" style="padding:6px 12px; border-radius:6px; font-size:0.78rem; font-weight:700; cursor:pointer; background:${simState.multiSessionGuide === 'session3' ? '#10B981' : '#1E293B'}; color:#fff; border:none;">
                            3-тя сесія (Кур'єр)
                        </button>
                        <button class="sim-sess-switch-btn ${simState.multiSessionGuide === 'session5' ? 'active' : ''}" data-sess="session5" style="padding:6px 12px; border-radius:6px; font-size:0.78rem; font-weight:700; cursor:pointer; background:${simState.multiSessionGuide === 'session5' ? '#3B82F6' : '#1E293B'}; color:#fff; border:none;">
                            5-та сесія (Шаблони & Доповнення)
                        </button>
                    </div>
                </div>
            ` : ''}
        </div>

        <!-- Render Floating Product Tour or Video Modal if active -->
        ${renderTourOverlayHTML()}
    `;

    attachCabinetEvents();
}

function renderTourOverlayHTML() {
    if (!simState.tourActive) return '';

    const hasVideo = (simState.version === 'v10' || simState.version === 'v11');
    const isMultiSession = (simState.version === 'v11');

    let title = 'Тур по кабінету: Основні розділи';
    let desc = 'Ознайомтесь зі статистикою відправлень, балансом та швидким створенням посилок.';

    if (isMultiSession) {
        if (simState.multiSessionGuide === 'session1') {
            title = 'Сесія 1: Створення першої посилки';
            desc = 'Покроковий гайд: заповніть дані отримувача, оберіть відділення або поштомат і згенеруйте накладну в 1 клік.';
        } else if (simState.multiSessionGuide === 'session3') {
            title = 'Сесія 3: Виклик першого кур\'єра';
            desc = 'Замовляйте кур\'єра прямо до вашого офісу чи складу з вибором зручного часового вікна.';
        } else if (simState.multiSessionGuide === 'session5') {
            title = 'Сесія 5: Розумні доповнення (Шаблони & Контакти)';
            desc = 'Пришвидшіть відправку в 3 рази за допомогою Книги контактів, шаблонів пакувань та постійних замовлень.';
        }
    }

    return `
        <div class="spotlight-tour-tooltip">
            <div class="tour-step-badge">🚀 Крок ${simState.tourStep} з 3 • ${simState.version.toUpperCase()}</div>
            <div class="tour-title">${title}</div>
            <div class="tour-desc">${desc}</div>

            ${hasVideo ? `
                <div class="video-player-box">
                    <div class="video-screen">
                        <div class="play-pulse-btn" id="simPlayVideoBtn">
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="#FFFFFF"><path d="M8 5v14l11-7z"/></svg>
                        </div>
                        <div style="font-size:0.75rem; margin-top:8px; font-weight:600;">Відео-інструкція (0:28 хв)</div>
                    </div>
                    <div class="video-controls-bar">
                        <span>▶ 0:12</span>
                        <div class="video-progress-line">
                            <div class="video-progress-fill"></div>
                        </div>
                        <span>0:28</span>
                        <span style="margin-left:6px; cursor:pointer; color:#38BDF8;" id="simVideoSpeedBtn">${simState.videoSpeed}x</span>
                    </div>
                </div>
            ` : ''}

            <div class="tour-nav-btns">
                <button id="simTourCloseBtn" style="background:transparent; border:none; color:#64748B; font-size:0.78rem; font-weight:600; cursor:pointer;">
                    Закрити тур
                </button>
                <button id="simTourNextBtn" class="tour-btn-next">
                    ${simState.tourStep === 3 ? 'Завершити навчання ✓' : 'Далі →'}
                </button>
            </div>
        </div>
    `;
}

function attachCabinetEvents() {
    const headerBtn = document.getElementById('simHeaderContractBtn');
    if (headerBtn) {
        headerBtn.addEventListener('click', () => {
            logEvent('header_contract_btn_clicked', { version: simState.version });
            if (simState.version === 'v05') {
                simState.currentScreen = 'contract_v05';
            } else {
                simState.currentScreen = 'contract_native';
            }
            renderSimulatorScreen();
        });
    }

    const nextBtn = document.getElementById('simTourNextBtn');
    if (nextBtn) {
        nextBtn.addEventListener('click', () => {
            if (simState.tourStep < 3) {
                simState.tourStep++;
                logEvent('tour_step_next', { step: simState.tourStep, version: simState.version });
            } else {
                simState.tourActive = false;
                logEvent('tour_completed', { version: simState.version });
            }
            renderSimulatorScreen();
        });
    }

    const closeBtn = document.getElementById('simTourCloseBtn');
    if (closeBtn) {
        closeBtn.addEventListener('click', () => {
            simState.tourActive = false;
            logEvent('tour_dismissed', { step: simState.tourStep, version: simState.version });
            renderSimulatorScreen();
        });
    }

    const videoPlayBtn = document.getElementById('simPlayVideoBtn');
    if (videoPlayBtn) {
        videoPlayBtn.addEventListener('click', () => {
            logEvent('video_instruction_played', { step: simState.tourStep, video_duration: 28 });
            alert('🎬 Відео-інструкція запущена у вбудованому плеєрі кабінету!');
        });
    }

    const videoSpeedBtn = document.getElementById('simVideoSpeedBtn');
    if (videoSpeedBtn) {
        videoSpeedBtn.addEventListener('click', () => {
            simState.videoSpeed = simState.videoSpeed === 1 ? 1.25 : simState.videoSpeed === 1.25 ? 1.5 : 1;
            videoSpeedBtn.textContent = `${simState.videoSpeed}x`;
            logEvent('video_speed_changed', { speed: simState.videoSpeed });
        });
    }

    const sessSwitchBtns = document.querySelectorAll('.sim-sess-switch-btn');
    sessSwitchBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            simState.multiSessionGuide = btn.getAttribute('data-sess');
            simState.tourActive = true;
            simState.tourStep = 1;
            logEvent('session_guide_switched', { session: simState.multiSessionGuide });
            renderSimulatorScreen();
        });
    });
}

/* ----------------------------------------------------
   4. Telemetry & Analytics Event Logger
---------------------------------------------------- */
function initTelemetryLogger() {
    logEvent('portal_loaded', { timestamp: new Date().toISOString() });
}

function logEvent(eventName, properties = {}) {
    const logBox = document.getElementById('simStateLog');
    if (!logBox) return;

    const time = new Date().toLocaleTimeString('uk-UA');
    const entry = document.createElement('div');
    entry.className = 'log-entry';
    entry.innerHTML = `<span style="color:#64748B;">[${time}]</span> <span class="log-highlight">${eventName}</span>: ${JSON.stringify(properties)}`;

    logBox.insertBefore(entry, logBox.firstChild);
}
