// App State
let currentUser = {
    role: null, // 'elder' or 'helper'
    name: 'User'
};

const requests = [
    {
        id: 1,
        title: "Grocery Shopping",
        desc: "I need help buying groceries for the week. Mostly heavy items.",
        time: "Tomorrow at 10:00 AM",
        loc: "Bengaluru, Karnataka",
        type: "Physical",
        status: "Matching...",
        progress: 30,
        postedBy: "Lakshmi Rao",
        helper: null
    },
    {
        id: 2,
        title: "Setup New Tablet",
        desc: "Got a new iPad for my birthday but don't know how to set up Zoom.",
        time: "Jan 20, 4:00 PM",
        loc: "https://meet.google.com/abc-def-ghi",
        type: "Virtual",
        status: "Scheduled",
        progress: 70,
        postedBy: "Robert Wilson",
        helper: {
            name: "John Doe",
            phone: "+91 98765 43210",
            email: "john.volunteer@example.com"
        }
    }
];

// Elements
const authOverlay = document.getElementById('auth-overlay');
const btnElder = document.getElementById('btn-elder');
const btnHelper = document.getElementById('btn-helper');
const elderView = document.getElementById('elder-view');
const helperView = document.getElementById('helper-view');
const trackingView = document.getElementById('tracking-view');
const userRoleDisplay = document.getElementById('user-role-display');
const postBtn = document.getElementById('post-request');
const helperFeed = document.getElementById('helper-feed');
const elderReqList = document.getElementById('elder-req-list');
const trackingList = document.getElementById('tracking-list');

const navHome = document.getElementById('nav-home');
const navTrack = document.getElementById('nav-track');

// Initialize
function init() {
    setupEventListeners();
    renderFeed();
}

function setupEventListeners() {
    btnElder.onclick = () => selectRole('elder');
    btnHelper.onclick = () => selectRole('helper');

    postBtn.onclick = handlePostRequest;

    navHome.onclick = (e) => {
        e.preventDefault();
        showSection('home');
    };
    navTrack.onclick = (e) => {
        e.preventDefault();
        showSection('track');
    };
}

function selectRole(role) {
    currentUser.role = role;
    authOverlay.style.opacity = '0';
    setTimeout(() => {
        authOverlay.classList.add('hidden');
        showSection('home');
        userRoleDisplay.innerText = role === 'elder' ? "Elderly User" : "Volunteer Helper";
    }, 500);
}

function showSection(section) {
    elderView.classList.add('hidden');
    helperView.classList.add('hidden');
    trackingView.classList.add('hidden');
    navHome.classList.remove('active');
    navTrack.classList.remove('active');

    if (section === 'home') {
        navHome.classList.add('active');
        if (currentUser.role === 'elder') elderView.classList.remove('hidden');
        else helperView.classList.remove('hidden');
    } else {
        navTrack.classList.add('active');
        trackingView.classList.remove('hidden');
        renderTracking();
    }
}

function handlePostRequest() {
    const title = document.getElementById('req-title').value;
    const desc = document.getElementById('req-desc').value;
    const time = document.getElementById('req-time').value;
    const loc = document.getElementById('req-loc').value;

    if (!title || !desc) {
        alert("Please fill in the title and description.");
        return;
    }

    const isVirtual = loc.toLowerCase().includes('http') || loc.toLowerCase().includes('meet');

    const newReq = {
        id: Date.now(),
        title,
        desc,
        time: formatDateTime(time),
        loc: isVirtual ? (loc || "https://meet.google.com/new") : loc,
        type: isVirtual ? "Virtual" : "Physical",
        status: "Finding Helper...",
        progress: 10,
        postedBy: "You",
        helper: null
    };

    requests.unshift(newReq);
    renderFeed();
    clearForm();
    alert("Request posted successfully! You can track it in 'Track My Activity'.");
}

function renderFeed() {
    helperFeed.innerHTML = requests.map(req => createCard(req, 'helper')).join('');
    const elderOwn = requests.filter(r => r.postedBy === "You");
    elderReqList.innerHTML = elderOwn.map(req => createCard(req, 'elder')).join('');
}

function renderTracking() {
    const myActivity = currentUser.role === 'elder'
        ? requests.filter(r => r.postedBy === "You")
        : requests.filter(r => r.helper !== null);

    trackingList.innerHTML = myActivity.length > 0
        ? myActivity.map(req => createTrackingCard(req)).join('')
        : `<p style="grid-column: 1/-1; text-align: center; padding: 2rem;">No active tracks yet.</p>`;
}

function createCard(req, viewType) {
    const isHelperView = viewType === 'helper';
    const isOpted = req.helper !== null;

    const actionBtn = isHelperView ?
        (isOpted ? `<span class="tag" style="background: #ccc; color: #666;">Opted by ${req.helper.name}</span>` :
            `<button class="chat-btn" onclick="offerHelp(${req.id})">Offer Help</button>`) :
        `<span class="tag">${req.status}</span>`;

    return `
        <div class="card glass-card">
            <div style="display: flex; justify-content: space-between; margin-bottom: 1rem;">
                <span class="tag">${req.type}</span>
                <small>${req.time}</small>
            </div>
            <h4>${req.title}</h4>
            <p>${req.desc}</p>
            <div class="card-meta">
                <div>
                    <small>By: <strong>${req.postedBy}</strong></small>
                </div>
                ${actionBtn}
            </div>
        </div>
    `;
}

function createTrackingCard(req) {
    const meetBtn = req.type === "Virtual" ?
        `<button class="btn primary" onclick="openMeet('${req.loc}')">Join Google Meet</button>` :
        `<button class="btn secondary" onclick="openMap('${req.loc}')">View Location</button>`;

    const helperSection = req.helper ? `
        <div class="helper-info glass-card" style="padding: 1rem; margin-top: 1rem; font-size: 0.85rem; background: rgba(16, 185, 129, 0.1);">
            <strong>Helper Assigned:</strong> ${req.helper.name}<br>
            📞 ${req.helper.phone}<br>
            📧 ${req.helper.email}
        </div>
    ` : '';

    return `
        <div class="card glass-card">
            <div style="display: flex; justify-content: space-between; margin-bottom: 1rem;">
                <span class="tag" style="background: #dcfce7; color: #166534;">${req.status}</span>
                <small>${req.time}</small>
            </div>
            <h4>${req.title}</h4>
            <div class="progress-container">
                <div class="progress-bar">
                    <div class="progress-fill" style="width: ${req.progress}%"></div>
                </div>
                <div class="progress-steps">
                    <span>Posted</span>
                    <span>Matched</span>
                    <span>Ongoing</span>
                </div>
            </div>
            <div style="margin-bottom: 1rem; font-size: 0.9rem;">
                <strong>Detail:</strong> ${req.type === "Virtual" ? 'Video Call' : req.loc}
            </div>
            ${helperSection}
            <div class="card-meta" style="margin-top: 1rem;">
                <div style="flex: 1;">
                   ${meetBtn}
                </div>
                <button class="chat-btn" style="margin-left: 10px;" onclick="window.location.href='mailto:${req.helper ? req.helper.email : '#'}'">Email</button>
            </div>
        </div>
    `;
}

// Logic for offering help
window.offerHelp = function (reqId) {
    const reqIndex = requests.findIndex(r => r.id === reqId);
    if (reqIndex === -1) return;

    // Simulate helper data
    const helperData = {
        name: "Sai Prakash (Volunteer)",
        phone: "+91 90000 12345",
        email: "sai.prakash@volunteer.org"
    };

    // Auto-update request
    requests[reqIndex].helper = helperData;
    requests[reqIndex].status = "Help Confirmed";
    requests[reqIndex].progress = 70;

    // Auto-generate Meet Link if not present
    if (requests[reqIndex].type === "Virtual" && !requests[reqIndex].loc.includes('meet.google.com')) {
        requests[reqIndex].loc = "https://meet.google.com/xyz-pdq-abc";
    } else if (requests[reqIndex].type === "Physical") {
        // For physical help, still generate a Meet link for a quick intro call
        requests[reqIndex].loc_meet = "https://meet.google.com/xyz-pdq-abc";
    }

    alert(`Success! We've sent your contact info to the elder. A Google Meet link has been generated to discuss the details.`);

    renderFeed();
    if (navTrack.classList.contains('active')) renderTracking();
};

function formatDateTime(dt) {
    if (!dt) return "TBD";
    return new Date(dt).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' });
}

function clearForm() {
    document.getElementById('req-title').value = '';
    document.getElementById('req-desc').value = '';
    document.getElementById('req-time').value = '';
    document.getElementById('req-loc').value = '';
}

window.openMeet = function (url) {
    const link = url || "https://meet.google.com/new";
    window.open(link, '_blank');
};

window.openMap = function (loc) {
    const encodedLoc = encodeURIComponent(loc);
    window.open(`https://www.google.com/maps/search/?api=1&query=${encodedLoc}`, '_blank');
};

init();
