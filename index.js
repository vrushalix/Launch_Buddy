const API_URL = 'https://ll.thespacedevs.com/2.2.0/launch/upcoming/?limit=10';

// DOM Elements
const nextMissionName = document.getElementById('next-mission-name');
const nextVehicle = document.getElementById('next-vehicle');
const nextLocation = document.getElementById('next-location');
const nextProvider = document.getElementById('next-provider');
const launchList = document.getElementById('launch-list');
const currentDateEl = document.getElementById('current-date');
const currentTimeEl = document.getElementById('current-time');

const daysEl = document.getElementById('days');
const hoursEl = document.getElementById('hours');
const minutesEl = document.getElementById('minutes');
const secondsEl = document.getElementById('seconds');

const altitudeEl = document.getElementById('altitude');
const velocityEl = document.getElementById('velocity');

let countdownInterval;

// Initialize Dashboard
async function init() {
    updateClock();
    setInterval(updateClock, 1000);
    simulateTelemetry();
    await fetchLaunchData();
}

// Fetch Data from Launch Library 2
async function fetchLaunchData() {
    try {
        const response = await fetch(API_URL);
        const data = await response.json();
        
        if (data.results && data.results.length > 0) {
            updateNextMission(data.results[0]);
            renderLaunchList(data.results.slice(1));
        }
    } catch (error) {
        console.error('Error fetching launch data:', error);
        nextMissionName.innerText = 'OFFLINE: DATA UNAVAILABLE';
        launchList.innerHTML = '<div class="error-state">CONNECTION TIMEOUT</div>';
    }
}

// Update the Hero Section
function updateNextMission(mission) {
    nextMissionName.innerText = mission.name.toUpperCase();
    nextVehicle.innerText = mission.rocket.configuration.name;
    nextLocation.innerText = mission.pad.location.name;
    nextProvider.innerText = mission.launch_service_provider.name;

    // Start Countdown
    startCountdown(mission.net);
    
    // Update Payload Info (Simulated or from API if available)
    document.getElementById('payload-orbit').innerText = mission.orbit?.name || 'LEO';
    document.getElementById('payload-customer').innerText = mission.launch_service_provider.name.split(' ')[0];
}

// Render Upcoming List
function renderLaunchList(launches) {
    launchList.innerHTML = '';
    launches.forEach(launch => {
        const date = new Date(launch.net).toLocaleDateString();
        const item = document.createElement('div');
        item.className = 'launch-item';
        item.innerHTML = `
            <div class="launch-name">${launch.name}</div>
            <div class="launch-meta">${launch.rocket.configuration.name} | ${launch.pad.location.name}</div>
            <div class="launch-status">${date}</div>
        `;
        launchList.appendChild(item);
    });
}

// Countdown Logic
function startCountdown(netDate) {
    const target = new Date(netDate).getTime();

    if (countdownInterval) clearInterval(countdownInterval);

    countdownInterval = setInterval(() => {
        const now = new Date().getTime();
        const diff = target - now;

        if (diff <= 0) {
            clearInterval(countdownInterval);
            daysEl.innerText = '00';
            hoursEl.innerText = '00';
            minutesEl.innerText = '00';
            secondsEl.innerText = '00';
            return;
        }

        const d = Math.floor(diff / (1000 * 60 * 60 * 24));
        const h = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        const m = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
        const s = Math.floor((diff % (1000 * 60)) / 1000);

        daysEl.innerText = String(d).padStart(2, '0');
        hoursEl.innerText = String(h).padStart(2, '0');
        minutesEl.innerText = String(m).padStart(2, '0');
        secondsEl.innerText = String(s).padStart(2, '0');
    }, 1000);
}

// Clock Update
function updateClock() {
    const now = new Date();
    const options = { month: 'short', day: '2-digit', year: 'numeric' };
    currentDateEl.innerText = now.toLocaleDateString('en-US', options).toUpperCase();
    currentTimeEl.innerText = now.toLocaleTimeString('en-US', { hour12: false, timeZoneName: 'short' });
}

// Telemetry Simulation
function simulateTelemetry() {
    let alt = 0;
    let vel = 0;

    setInterval(() => {
        // Subtle drift for visual interest
        alt = (Math.random() * 0.5 + 400).toFixed(1);
        vel = (Math.random() * 0.1 + 7.6).toFixed(2);
        
        altitudeEl.innerText = alt;
        velocityEl.innerText = vel;
    }, 2000);
}

// Run on Load
init();
