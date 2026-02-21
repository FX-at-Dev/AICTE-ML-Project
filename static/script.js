// Wait for the DOM to be fully loaded before attaching events
document.addEventListener('DOMContentLoaded', () => {
    // Grab all the DOM elements we'll be interacting with
    const searchInput = document.getElementById('searchInput');
    const searchBtn = document.getElementById('searchBtn');
    const loading = document.getElementById('loading');
    const resultContainer = document.getElementById('resultContainer');
    const hintBtns = document.querySelectorAll('.hint-btn');
    const exploreSection = document.getElementById('exploreSection');
    const randomGrid = document.getElementById('randomGrid');
    const refreshBtn = document.getElementById('refreshBtn');

    // Populate the explore section right away
    loadRandomMedicines();

    // Allow users to just press Enter to search
    searchInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            performSearch();
        }
    });

    searchBtn.addEventListener('click', performSearch);
    
    // Spin the refresh button while loading new random medicines
    refreshBtn.addEventListener('click', () => {
        refreshBtn.classList.add('spinning');
        loadRandomMedicines().then(() => {
            // Give it a tiny delay so the spin animation looks smooth
            setTimeout(() => refreshBtn.classList.remove('spinning'), 500);
        });
    });

    // Quick search buttons below the search bar
    hintBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            searchInput.value = btn.textContent;
            performSearch();
        });
    });

    async function loadRandomMedicines() {
        try {
            const response = await fetch('/api/random');
            const data = await response.json();
            
            if (response.ok && data.medicines) {
                displayRandomMedicines(data.medicines);
            }
        } catch (error) {
            console.error('Error loading random medicines:', error);
        }
    }

    function displayRandomMedicines(medicines) {
        randomGrid.innerHTML = ''; // Clear out the old ones
        
        medicines.forEach((med, index) => {
            const card = document.createElement('div');
            card.className = 'mini-card';
            // Stagger the animation so they pop in one by one
            card.style.animationDelay = `${index * 0.1}s`;
            
            card.innerHTML = `
                <div class="mini-card-header">
                    <h4>${med.brand_name}</h4>
                    <button class="try-btn" data-name="${med.brand_name}" title="Search this medicine">
                        <i class="fa-solid fa-magnifying-glass"></i>
                    </button>
                </div>
                <div class="mini-card-body">
                    <p class="mini-generic"><i class="fa-solid fa-flask"></i> ${med.generic_name}</p>
                    <p class="mini-uses"><i class="fa-solid fa-heart-pulse"></i> ${med.uses}</p>
                </div>
            `;
            
            randomGrid.appendChild(card);
        });

        // Attach click handlers to the new "Try" buttons we just created
        document.querySelectorAll('.try-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const name = e.currentTarget.getAttribute('data-name');
                searchInput.value = name;
                performSearch();
                // Scroll back up to the top so they can see the result
                window.scrollTo({ top: 0, behavior: 'smooth' });
            });
        });
    }

    async function performSearch() {
        const query = searchInput.value.trim();
        
        if (!query) {
            showError('Please enter a medicine name.');
            return;
        }

        console.log('Searching for:', query);

        // Hide everything else and show the loading spinner
        loading.classList.remove('hidden');
        resultContainer.classList.add('hidden');
        exploreSection.classList.add('hidden');
        resultContainer.innerHTML = '';

        try {
            const response = await fetch('/api/search', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ query: query })
            });

            const data = await response.json();

            // Done loading!
            loading.classList.add('hidden');

            if (response.ok && data.found) {
                showResult(data);
            } else {
                showError(data.message || data.error || 'An error occurred while searching.');
            }
        } catch (error) {
            loading.classList.add('hidden');
            showError('Failed to connect to the server. Please try again later.');
            console.error('Search Error:', error);
        }
    }

    function showResult(data) {
        let badgeHtml = '';
        
        // Show a special badge if we had to scrape Wikipedia for this
        if (data.source === 'web') {
            badgeHtml = `<span class="confidence-badge web-badge" title="This medicine was just learned from the web and added to the database!">
                <i class="fa-solid fa-globe"></i> Fetched from Web
            </span>`;
        } else {
            badgeHtml = `<span class="confidence-badge">
                <i class="fa-solid fa-robot"></i> AI Confidence: ${data.confidence}%
            </span>`;
        }

        resultContainer.innerHTML = `
            <div class="result-card">
                <div class="match-header">
                    <h2><i class="fa-solid fa-circle-check"></i> Match Found!</h2>
                    ${badgeHtml}
                </div>
                <div class="grid">
                    <div class="info-box brand-box">
                        <h3><i class="fa-solid fa-tag"></i> Brand Name</h3>
                        <p>${data.brand_name}</p>
                    </div>
                    <div class="info-box generic-box">
                        <h3><i class="fa-solid fa-flask"></i> Generic Name</h3>
                        <p>${data.generic_name}</p>
                    </div>
                    <div class="info-box uses-box">
                        <h3><i class="fa-solid fa-heart-pulse"></i> Primary Uses</h3>
                        <p>${data.uses}</p>
                    </div>
                </div>
                <div class="action-buttons">
                    <button id="clearBtn" class="secondary-btn">
                        <i class="fa-solid fa-xmark"></i> Clear Search
                    </button>
                </div>
            </div>
        `;
        resultContainer.classList.remove('hidden');
        
        // Let the user clear the search and go back to the explore grid
        document.getElementById('clearBtn').addEventListener('click', () => {
            searchInput.value = '';
            resultContainer.classList.add('hidden');
            exploreSection.classList.remove('hidden');
            searchInput.focus();
        });
    }

    function showError(message) {
        resultContainer.innerHTML = `
            <div class="error-message">
                <i class="fa-solid fa-circle-exclamation"></i>
                <h3>No Match Found</h3>
                <p>${message}</p>
                <button id="clearErrorBtn" class="secondary-btn mt-4">
                    <i class="fa-solid fa-arrow-left"></i> Go Back
                </button>
            </div>
        `;
        resultContainer.classList.remove('hidden');
        
        document.getElementById('clearErrorBtn').addEventListener('click', () => {
            searchInput.value = '';
            resultContainer.classList.add('hidden');
            exploreSection.classList.remove('hidden');
            searchInput.focus();
        });
    }
});